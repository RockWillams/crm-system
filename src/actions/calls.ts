// 通话相关 Server Actions
'use server';

import { db } from '@/db';
import { callRecords, callTasks, callTaskItems, conversationScripts, customers } from '@/db/schema';
import { eq, and, or, like, inArray, desc, asc, sql, count, gte, lte } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { callTaskSchema, type CallTaskInput } from '@/lib/validations';

// 获取通话记录列表
export async function getCallRecords(params: {
  page?: number;
  pageSize?: number;
  customerId?: string;
  status?: string[];
  intentionLevel?: string[];
  callType?: string;
  startDate?: string;
  endDate?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}) {
  const {
    page = 1,
    pageSize = 20,
    customerId,
    status,
    intentionLevel,
    callType,
    startDate,
    endDate,
    sortBy = 'createdAt',
    sortOrder = 'desc',
  } = params;

  const conditions = [];
  
  if (customerId) {
    conditions.push(eq(callRecords.customerId, customerId));
  }
  
  if (status && status.length > 0) {
    conditions.push(inArray(callRecords.status, status as any));
  }
  
  if (intentionLevel && intentionLevel.length > 0) {
    conditions.push(inArray(callRecords.intentionLevel, intentionLevel as any));
  }
  
  if (callType) {
    conditions.push(eq(callRecords.callType, callType as any));
  }
  
  if (startDate) {
    conditions.push(gte(callRecords.startTime, new Date(startDate)));
  }
  
  if (endDate) {
    conditions.push(lte(callRecords.startTime, new Date(endDate)));
  }

  // 查询总数
  const [{ total }] = await db
    .select({ total: count() })
    .from(callRecords)
    .where(conditions.length > 0 ? and(...conditions) : undefined);

  // 查询列表
  const offset = (page - 1) * pageSize;
  const list = await db.query.callRecords.findMany({
    where: conditions.length > 0 ? and(...conditions) : undefined,
    limit: pageSize,
    offset,
    orderBy: sortOrder === 'desc'
      ? [desc(callRecords[sortBy as keyof typeof callRecords] as any)]
      : [asc(callRecords[sortBy as keyof typeof callRecords] as any)],
  });

  return {
    data: list,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

// 获取通话记录详情
export async function getCallRecord(id: string) {
  const record = await db.query.callRecords.findFirst({
    where: eq(callRecords.id, id),
    with: {
      customer: true,
    },
  });
  
  return record;
}

// 创建通话记录（内部使用，由外呼系统调用）
export async function createCallRecord(data: {
  customerId?: string;
  customerPhone: string;
  callType: 'outgoing' | 'incoming';
  callTaskId?: string;
  callTaskItemId?: string;
  callerNumber?: string;
  calleeNumber?: string;
  startTime?: Date;
  endTime?: Date;
  duration?: number;
  status: 'connected' | 'no_answer' | 'busy' | 'rejected' | 'failed';
  recordingUrl?: string;
  isRobotCall?: boolean;
  robotScriptId?: string;
}) {
  const [record] = await db.insert(callRecords).values({
    ...data,
    isRobotCall: data.isRobotCall ?? true,
    transcriptStatus: 'pending',
  }).returning();
  
  // 更新客户统计
  if (data.customerId) {
    await updateCustomerStatsAfterCall(data.customerId, data.status);
  }
  
  return record;
}

// 更新通话记录
export async function updateCallRecord(id: string, data: Partial<{
  endTime: Date;
  duration: number;
  status: 'connected' | 'no_answer' | 'busy' | 'rejected' | 'failed';
  recordingUrl: string;
  recordingDuration: number;
  transcript: string;
  transcriptStatus: 'pending' | 'processing' | 'completed' | 'failed';
  intentionLevel: 'high' | 'medium' | 'low' | 'none';
  intentionScore: number;
  intentionTags: string[];
  intentionSummary: string;
  keyInfo: Record<string, unknown>;
  aiAnalysis: Record<string, unknown>;
  conversationTurns: number;
  manualIntention: 'high' | 'medium' | 'low' | 'none';
  manualTags: string[];
  notes: string;
}>) {
  const [record] = await db
    .update(callRecords)
    .set({
      ...data,
      updatedAt: new Date(),
    })
    .where(eq(callRecords.id, id))
    .returning();
  
  return record;
}

// 更新客户统计（内部函数）
async function updateCustomerStatsAfterCall(customerId: string, callStatus: string) {
  const updates: Record<string, any> = {
    lastCallAt: new Date(),
    lastCallStatus: callStatus,
    callCount: sql`${customers.callCount} + 1`,
    updatedAt: new Date(),
  };
  
  await db
    .update(customers)
    .set(updates)
    .where(eq(customers.id, customerId));
}

// 获取外呼任务列表
export async function getCallTasks(params: {
  page?: number;
  pageSize?: number;
  status?: string[];
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}) {
  const {
    page = 1,
    pageSize = 20,
    status,
    sortBy = 'createdAt',
    sortOrder = 'desc',
  } = params;

  const conditions = [];
  
  if (status && status.length > 0) {
    conditions.push(inArray(callTasks.status, status as any));
  }

  // 查询总数
  const [{ total }] = await db
    .select({ total: count() })
    .from(callTasks)
    .where(conditions.length > 0 ? and(...conditions) : undefined);

  // 查询列表
  const offset = (page - 1) * pageSize;
  const list = await db.query.callTasks.findMany({
    where: conditions.length > 0 ? and(...conditions) : undefined,
    limit: pageSize,
    offset,
    orderBy: sortOrder === 'desc'
      ? [desc(callTasks[sortBy as keyof typeof callTasks] as any)]
      : [asc(callTasks[sortBy as keyof typeof callTasks] as any)],
    with: {
      script: true,
    },
  });

  return {
    data: list,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

// 获取外呼任务详情
export async function getCallTask(id: string) {
  const task = await db.query.callTasks.findFirst({
    where: eq(callTasks.id, id),
    with: {
      script: true,
      items: {
        limit: 100,
        with: {
          customer: true,
        },
      },
    },
  });
  
  return task;
}

// 创建外呼任务
export async function createCallTask(data: CallTaskInput & { customerIds: string[] }) {
  const validated = callTaskSchema.parse(data);
  
  // 创建任务
  const [task] = await db.insert(callTasks).values({
    name: validated.name,
    description: validated.description,
    scriptId: validated.scriptId,
    callerNumbers: validated.callerNumbers,
    maxConcurrent: validated.maxConcurrent,
    retryTimes: validated.retryTimes,
    retryInterval: validated.retryInterval,
    allowedTimes: validated.allowedTimes,
    scheduledStart: validated.scheduledStart,
    scheduledEnd: validated.scheduledEnd,
    totalCount: data.customerIds.length,
    status: 'pending',
  }).returning();
  
  // 创建任务明细
  const customerList = await db.query.customers.findMany({
    where: inArray(customers.id, data.customerIds),
  });
  
  const items = customerList.map((customer, index) => ({
    taskId: task.id,
    customerId: customer.id,
    customerPhone: customer.phone,
    customerName: customer.name,
    status: 'pending' as const,
    sortOrder: index,
  }));
  
  if (items.length > 0) {
    await db.insert(callTaskItems).values(items);
  }
  
  revalidatePath('/calls/tasks');
  return task;
}

// 启动外呼任务
export async function startCallTask(id: string) {
  const [task] = await db
    .update(callTasks)
    .set({
      status: 'running',
      actualStart: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(callTasks.id, id))
    .returning();
  
  revalidatePath('/calls/tasks');
  revalidatePath(`/calls/tasks/${id}`);
  return task;
}

// 暂停外呼任务
export async function pauseCallTask(id: string) {
  const [task] = await db
    .update(callTasks)
    .set({
      status: 'paused',
      updatedAt: new Date(),
    })
    .where(eq(callTasks.id, id))
    .returning();
  
  revalidatePath('/calls/tasks');
  revalidatePath(`/calls/tasks/${id}`);
  return task;
}

// 取消外呼任务
export async function cancelCallTask(id: string) {
  const [task] = await db
    .update(callTasks)
    .set({
      status: 'cancelled',
      actualEnd: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(callTasks.id, id))
    .returning();
  
  // 更新所有待执行的明细为已取消
  await db
    .update(callTaskItems)
    .set({ status: 'cancelled' })
    .where(
      and(
        eq(callTaskItems.taskId, id),
        eq(callTaskItems.status, 'pending')
      )
    );
  
  revalidatePath('/calls/tasks');
  revalidatePath(`/calls/tasks/${id}`);
  return task;
}

// 获取待外呼的客户
export async function getPendingCallItems(taskId: string, limit: number = 10) {
  const items = await db.query.callTaskItems.findMany({
    where: and(
      eq(callTaskItems.taskId, taskId),
      eq(callTaskItems.status, 'pending')
    ),
    limit,
    orderBy: [asc(callTaskItems.sortOrder)],
    with: {
      customer: true,
    },
  });
  
  return items;
}

// 更新任务明细状态
export async function updateCallTaskItemStatus(
  itemId: string,
  data: {
    status: 'pending' | 'running' | 'paused' | 'completed' | 'cancelled';
    callRecordId?: string;
    intentionLevel?: 'high' | 'medium' | 'low' | 'none';
    resultNote?: string;
  }
) {
  const [item] = await db
    .update(callTaskItems)
    .set({
      ...data,
      updatedAt: new Date(),
    })
    .where(eq(callTaskItems.id, itemId))
    .returning();
  
  return item;
}

// 更新任务统计
export async function updateCallTaskStats(taskId: string) {
  // 统计各项数量
  const items = await db.query.callTaskItems.findMany({
    where: eq(callTaskItems.taskId, taskId),
  });
  
  const stats = {
    progress: items.filter((i) => i.status !== 'pending').length,
    connectedCount: 0,
    noAnswerCount: 0,
    busyCount: 0,
    failedCount: 0,
    highIntentionCount: 0,
  };
  
  // 获取通话记录统计
  const records = await db.query.callRecords.findMany({
    where: eq(callRecords.callTaskId, taskId),
  });
  
  for (const record of records) {
    switch (record.status) {
      case 'connected':
        stats.connectedCount++;
        break;
      case 'no_answer':
        stats.noAnswerCount++;
        break;
      case 'busy':
        stats.busyCount++;
        break;
      case 'failed':
      case 'rejected':
        stats.failedCount++;
        break;
    }
    
    if (record.intentionLevel === 'high') {
      stats.highIntentionCount++;
    }
  }
  
  // 检查是否全部完成
  const allCompleted = items.every((i) => i.status === 'completed' || i.status === 'cancelled');
  
  await db
    .update(callTasks)
    .set({
      ...stats,
      status: allCompleted ? 'completed' : 'running',
      actualEnd: allCompleted ? new Date() : undefined,
      updatedAt: new Date(),
    })
    .where(eq(callTasks.id, taskId));
}

// 获取对话脚本列表
export async function getConversationScripts() {
  const scripts = await db.query.conversationScripts.findMany({
    where: eq(conversationScripts.status, 'published'),
    orderBy: [desc(conversationScripts.isDefault), asc(conversationScripts.createdAt)],
  });
  
  return scripts;
}

// 获取对话脚本详情
export async function getConversationScript(id: string) {
  const script = await db.query.conversationScripts.findFirst({
    where: eq(conversationScripts.id, id),
  });
  
  return script;
}

// 创建对话脚本
export async function createConversationScript(data: {
  name: string;
  description?: string;
  greeting: string;
  questions?: any[];
  productInfo?: any;
  intentionRules: {
    high: string[];
    medium: string[];
    low: string[];
  };
  closing?: {
    interested: string;
    notInterested: string;
  };
}) {
  const [script] = await db.insert(conversationScripts).values({
    ...data,
    status: 'draft',
    isDefault: false,
  }).returning();
  
  revalidatePath('/calls/scripts');
  return script;
}

// 更新对话脚本
export async function updateConversationScript(id: string, data: Partial<{
  name: string;
  description: string;
  greeting: string;
  questions: any[];
  productInfo: any;
  intentionRules: any;
  closing: any;
  status: 'draft' | 'published' | 'archived';
  isDefault: boolean;
}>) {
  const [script] = await db
    .update(conversationScripts)
    .set({
      ...data,
      updatedAt: new Date(),
    })
    .where(eq(conversationScripts.id, id))
    .returning();
  
  revalidatePath('/calls/scripts');
  return script;
}

// 发布对话脚本
export async function publishConversationScript(id: string) {
  const [script] = await db
    .update(conversationScripts)
    .set({
      status: 'published',
      updatedAt: new Date(),
    })
    .where(eq(conversationScripts.id, id))
    .returning();
  
  revalidatePath('/calls/scripts');
  return script;
}

// 设置默认脚本
export async function setDefaultScript(id: string) {
  // 先取消其他默认
  await db
    .update(conversationScripts)
    .set({ isDefault: false })
    .where(eq(conversationScripts.isDefault, true));
  
  // 设置当前为默认
  const [script] = await db
    .update(conversationScripts)
    .set({
      isDefault: true,
      status: 'published',
      updatedAt: new Date(),
    })
    .where(eq(conversationScripts.id, id))
    .returning();
  
  revalidatePath('/calls/scripts');
  return script;
}