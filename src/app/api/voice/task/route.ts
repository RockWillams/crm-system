/**
 * 外呼任务 API
 * 
 * GET  - 获取任务列表
 * POST - 创建并启动外呼任务
 */

import { NextRequest, NextResponse } from 'next/server';
import { voiceConfigStore } from '@/lib/voice/config';
import { getVoiceEngine, initDialogManager } from '@/lib/voice';
import type { VoiceProvider, CallRequest, ScriptContext } from '@/lib/voice';

// 模拟任务存储 (实际应使用数据库)
const tasks = new Map<string, any>();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const taskId = searchParams.get('id');
    
    if (taskId) {
      const task = tasks.get(taskId);
      if (!task) {
        return NextResponse.json(
          { success: false, error: '任务不存在' },
          { status: 404 }
        );
      }
      return NextResponse.json({ success: true, data: task });
    }
    
    // 返回所有任务
    return NextResponse.json({
      success: true,
      data: Array.from(tasks.values()),
    });
  } catch (error) {
    console.error('获取任务失败:', error);
    return NextResponse.json(
      { success: false, error: '获取任务失败' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      name,
      customers,
      script,
      callerNumber,
      provider,
      maxConcurrent = 5,
    } = body as {
      name: string;
      customers: Array<{ id: string; phone: string; name?: string }>;
      script: ScriptContext;
      callerNumber: string;
      provider: VoiceProvider;
      maxConcurrent: number;
    };
    
    // 验证参数
    if (!name || !customers?.length || !callerNumber || !provider) {
      return NextResponse.json(
        { success: false, error: '缺少必要参数' },
        { status: 400 }
      );
    }
    
    // 获取配置
    const configData = voiceConfigStore.get(provider);
    if (!configData) {
      return NextResponse.json(
        { success: false, error: '语音服务商未配置' },
        { status: 400 }
      );
    }
    
    // 创建引擎
    const engine = getVoiceEngine(provider, configData.config);
    
    // 创建任务
    const taskId = `task_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const task = {
      id: taskId,
      name,
      provider,
      callerNumber,
      script,
      customers: customers.map(c => ({ ...c, status: 'pending' })),
      maxConcurrent,
      status: 'running',
      progress: 0,
      total: customers.length,
      successCount: 0,
      failCount: 0,
      createdAt: new Date(),
      startedAt: new Date(),
      error: null as string | null,
    };
    
    tasks.set(taskId, task);
    
    // 异步执行外呼
    executeTask(taskId, engine, configData.config).catch(err => {
      console.error('任务执行失败:', err);
      task.status = 'error';
      task.error = String(err);
    });
    
    return NextResponse.json({
      success: true,
      data: {
        taskId,
        status: 'running',
        total: customers.length,
      },
    });
  } catch (error) {
    console.error('创建任务失败:', error);
    return NextResponse.json(
      { success: false, error: '创建任务失败' },
      { status: 500 }
    );
  }
}

/** 异步执行外呼任务 */
async function executeTask(
  taskId: string,
  engine: ReturnType<typeof getVoiceEngine>,
  config: any
): Promise<void> {
  const task = tasks.get(taskId);
  if (!task) return;
  
  // 初始化对话管理器
  initDialogManager({
    defaultProvider: task.provider,
    volcanoConfig: task.provider === 'volcano' ? config : undefined,
    aliyunConfig: task.provider === 'aliyun' ? config : undefined,
  });
  
  // 并发控制
  const queue = [...task.customers];
  const running: Promise<void>[] = [];
  
  const processCustomer = async (customer: any) => {
    try {
      // 发起外呼
      const callRequest: CallRequest = {
        phone: customer.phone,
        callerId: task.callerNumber,
        scriptId: task.script.scriptId,
        customerId: customer.id,
        variables: task.script.variables,
        callbackUrl: `${process.env.NEXT_PUBLIC_API_URL}/api/webhooks/voice`,
      };
      
      const result = await engine.makeCall(callRequest);
      
      customer.status = result.status === 'failed' ? 'failed' : 'calling';
      customer.callId = result.callId;
      customer.callStatus = result.status;
      
      if (result.status === 'failed') {
        task.failCount++;
      }
    } catch (error) {
      console.error(`外呼失败 [${customer.phone}]:`, error);
      customer.status = 'failed';
      customer.error = String(error);
      task.failCount++;
    }
    
    task.progress++;
  };
  
  // 执行外呼
  while (queue.length > 0 || running.length > 0) {
    // 填充并发槽
    while (running.length < task.maxConcurrent && queue.length > 0) {
      const customer = queue.shift()!;
      running.push(processCustomer(customer));
    }
    
    // 等待任意一个完成
    if (running.length > 0) {
      await Promise.race(running.map(p => p.then(() => p, () => p)));
      // 移除已完成的
      for (let i = running.length - 1; i >= 0; i--) {
        const p = running[i];
        const settled = await Promise.race([
          p.then(() => true, () => true),
          Promise.resolve(false),
        ]);
        if (settled) {
          running.splice(i, 1);
        }
      }
    }
  }
  
  // 更新任务状态
  task.status = 'completed';
  task.completedAt = new Date();
  task.successCount = task.total - task.failCount;
}

/** 停止任务 */
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const taskId = searchParams.get('id');
    
    if (!taskId) {
      return NextResponse.json(
        { success: false, error: '缺少任务ID' },
        { status: 400 }
      );
    }
    
    const task = tasks.get(taskId);
    if (!task) {
      return NextResponse.json(
        { success: false, error: '任务不存在' },
        { status: 404 }
      );
    }
    
    task.status = 'stopped';
    task.stoppedAt = new Date();
    
    return NextResponse.json({
      success: true,
      data: task,
    });
  } catch (error) {
    console.error('停止任务失败:', error);
    return NextResponse.json(
      { success: false, error: '停止任务失败' },
      { status: 500 }
    );
  }
}