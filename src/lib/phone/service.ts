// 外呼服务 (整合网关和豆包AI)

import { phoneGateway } from './client';
import { db } from '@/db';
import { callRecords, callTasks, callTaskItems, customers } from '@/db/schema';
import { eq, and, sql } from 'drizzle-orm';
import { randomUUID } from 'crypto';

export interface CallOptions {
  taskId?: string;
  customerId: string;
  customerPhone: string;
  customerName?: string;
  callerNumber: string;
  scriptId?: string;
  record?: boolean;
}

export interface CallResult {
  callId: string;
  success: boolean;
  status: string;
  message?: string;
}

/**
 * 外呼服务类
 */
export class OutboundCallService {
  /**
   * 发起单次外呼
   */
  async makeCall(options: CallOptions): Promise<CallResult> {
    const callId = randomUUID();

    // 创建通话记录
    const [record] = await db.insert(callRecords).values({
      id: callId,
      customerId: options.customerId,
      customerPhone: options.customerPhone,
      callType: 'outgoing',
      callTaskId: options.taskId,
      callerNumber: options.callerNumber,
      calleeNumber: options.customerPhone,
      status: 'no_answer',
      isRobotCall: true,
      robotScriptId: options.scriptId,
      transcriptStatus: 'pending',
    }).returning();

    // 发起外呼
    const result = await phoneGateway.makeCall({
      callerNumber: options.callerNumber,
      calleeNumber: options.customerPhone,
      callId,
      record: options.record ?? true,
    });

    if (!result.success) {
      await db.update(callRecords)
        .set({ status: 'failed', notes: result.message })
        .where(eq(callRecords.id, callId));
    }

    return {
      callId,
      success: result.success,
      status: result.status,
      message: result.message,
    };
  }

  /**
   * 执行外呼任务
   */
  async executeTask(taskId: string): Promise<void> {
    const task = await db.query.callTasks.findFirst({
      where: eq(callTasks.id, taskId),
    });

    if (!task) {
      throw new Error('Task not found');
    }

    await db.update(callTasks)
      .set({ status: 'running', actualStart: new Date() })
      .where(eq(callTasks.id, taskId));

    const pendingItems = await db.query.callTaskItems.findMany({
      where: and(
        eq(callTaskItems.taskId, taskId),
        eq(callTaskItems.status, 'pending')
      ),
      limit: task.maxConcurrent,
      with: {
        customer: true,
      },
    });

    const callerNumber = task.callerNumbers[0];

    for (const item of pendingItems) {
      await db.update(callTaskItems)
        .set({ status: 'running' })
        .where(eq(callTaskItems.id, item.id));

      const result = await this.makeCall({
        taskId,
        customerId: item.customerId!,
        customerPhone: item.customerPhone,
        customerName: item.customerName || undefined,
        callerNumber,
        scriptId: task.scriptId || undefined,
      });

      if (result.success) {
        await db.update(callTaskItems)
          .set({ callRecordId: result.callId })
          .where(eq(callTaskItems.id, item.id));
      } else {
        await db.update(callTaskItems)
          .set({ 
            status: 'completed',
            resultNote: result.message 
          })
          .where(eq(callTaskItems.id, item.id));
      }
    }
  }

  /**
   * 处理通话回调
   */
  async handleCallback(event: {
    callId: string;
    event: string;
    timestamp: string;
    duration?: number;
    hangupCause?: string;
    recordingUrl?: string;
  }): Promise<void> {
    const record = await db.query.callRecords.findFirst({
      where: eq(callRecords.id, event.callId),
    });

    if (!record) {
      console.error('Call record not found:', event.callId);
      return;
    }

    const updates: Record<string, any> = {
      updatedAt: new Date(),
    };

    switch (event.event) {
      case 'answer':
        updates.status = 'connected';
        updates.startTime = new Date(event.timestamp);
        break;

      case 'hangup':
        updates.endTime = new Date(event.timestamp);
        updates.duration = event.duration || 0;
        updates.recordingUrl = event.recordingUrl;
        
        if (event.hangupCause === 'normal_clearing') {
          updates.status = 'connected';
        } else if (event.hangupCause === 'no_answer') {
          updates.status = 'no_answer';
        } else if (event.hangupCause === 'user_busy') {
          updates.status = 'busy';
        } else if (event.hangupCause === 'call_rejected') {
          updates.status = 'rejected';
        } else {
          updates.status = 'failed';
          updates.hangupCause = event.hangupCause;
        }
        break;
    }

    await db.update(callRecords)
      .set(updates)
      .where(eq(callRecords.id, event.callId));

    if (record.callTaskId && event.event === 'hangup') {
      const taskItem = await db.query.callTaskItems.findFirst({
        where: and(
          eq(callTaskItems.taskId, record.callTaskId),
          eq(callTaskItems.callRecordId, event.callId)
        ),
      });

      if (taskItem) {
        await db.update(callTaskItems)
          .set({
            status: 'completed',
            lastCallAt: new Date(),
            lastCallStatus: updates.status,
          })
          .where(eq(callTaskItems.id, taskItem.id));
      }

      await this.updateTaskStats(record.callTaskId);
    }

    if (record.customerId && event.event === 'hangup') {
      await db.update(customers)
        .set({
          lastCallAt: new Date(),
          lastCallStatus: updates.status,
          callCount: sql`${customers.callCount} + 1`,
        })
        .where(eq(customers.id, record.customerId));
    }
  }

  /**
   * 更新任务统计
   */
  private async updateTaskStats(taskId: string): Promise<void> {
    const items = await db.query.callTaskItems.findMany({
      where: eq(callTaskItems.taskId, taskId),
    });

    const completed = items.filter((i) => i.status === 'completed').length;

    const allCompleted = items.every((i) => 
      i.status === 'completed' || i.status === 'cancelled'
    );

    await db.update(callTasks)
      .set({
        progress: completed,
        status: allCompleted ? 'completed' : 'running',
        actualEnd: allCompleted ? new Date() : undefined,
      })
      .where(eq(callTasks.id, taskId));
  }
}

export const outboundCallService = new OutboundCallService();