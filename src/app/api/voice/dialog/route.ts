/**
 * 实时语音对话 API
 * 
 * POST - 发送消息并获取响应
 * 用于轮询模式的实时对话
 */

import { NextRequest, NextResponse } from 'next/server';
import { voiceConfigStore } from '@/lib/voice/config';
import { getDialogManager, initDialogManager } from '@/lib/voice';
import type { VoiceClientMessage, VoiceServerMessage, ScriptContext } from '@/lib/voice';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as VoiceClientMessage & {
      provider?: 'volcano' | 'aliyun';
      script?: ScriptContext;
    };
    
    const { type, sessionId, audio, text, callId, scriptId, script, provider } = body;
    
    // 获取或创建对话管理器
    let dialogManager: ReturnType<typeof getDialogManager>;
    try {
      dialogManager = getDialogManager();
    } catch {
      // 初始化对话管理器
      const activeProvider = provider || voiceConfigStore.getActive();
      const config = voiceConfigStore.get(activeProvider);
      
      if (!config) {
        return NextResponse.json(
          { success: false, error: '语音服务商未配置' },
          { status: 400 }
        );
      }
      
      dialogManager = initDialogManager({
        defaultProvider: activeProvider,
        volcanoConfig: activeProvider === 'volcano' ? config.config as any : undefined,
        aliyunConfig: activeProvider === 'aliyun' ? config.config as any : undefined,
      });
    }
    
    switch (type) {
      case 'start': {
        // 创建新会话
        if (!callId) {
          return NextResponse.json(
            { success: false, error: '缺少 callId' },
            { status: 400 }
          );
        }
        
        const session = await dialogManager.createSession({
          callId,
          provider: provider || voiceConfigStore.getActive(),
          script: script || {
            scriptId: scriptId || 'default',
            variables: {},
            products: [],
          },
        });
        
        // 开始对话
        const responses = await dialogManager.handleMessage(session.id, { type: 'start' });
        
        return NextResponse.json({
          success: true,
          data: {
            sessionId: session.id,
            responses,
          },
        });
      }
      
      case 'text': {
        // 处理文本消息
        if (!sessionId || !text) {
          return NextResponse.json(
            { success: false, error: '缺少 sessionId 或 text' },
            { status: 400 }
          );
        }
        
        const responses = await dialogManager.handleMessage(sessionId, { type: 'text', text });
        
        return NextResponse.json({
          success: true,
          data: { responses },
        });
      }
      
      case 'audio': {
        // 处理音频消息 (需要先进行 ASR)
        if (!sessionId || !audio) {
          return NextResponse.json(
            { success: false, error: '缺少 sessionId 或 audio' },
            { status: 400 }
          );
        }
        
        // 注意：实际的 ASR 处理需要语音引擎支持
        // 这里简化处理，假设客户端已经转录好了
        return NextResponse.json({
          success: false,
          error: '音频处理需要配置 ASR 服务',
        }, { status: 501 });
      }
      
      case 'stop': {
        // 结束会话
        if (!sessionId) {
          return NextResponse.json(
            { success: false, error: '缺少 sessionId' },
            { status: 400 }
          );
        }
        
        const responses = await dialogManager.handleMessage(sessionId, { type: 'stop' });
        
        return NextResponse.json({
          success: true,
          data: { responses },
        });
      }
      
      default:
        return NextResponse.json(
          { success: false, error: '未知的消息类型' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('处理对话消息失败:', error);
    return NextResponse.json(
      { success: false, error: '处理失败' },
      { status: 500 }
    );
  }
}

/** 获取会话状态 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get('sessionId');
    
    const dialogManager = getDialogManager();
    
    if (sessionId) {
      const session = dialogManager.getSession(sessionId);
      if (!session) {
        return NextResponse.json(
          { success: false, error: '会话不存在' },
          { status: 404 }
        );
      }
      return NextResponse.json({ success: true, data: session });
    }
    
    // 返回所有活跃会话
    const sessions = dialogManager.getActiveSessions();
    return NextResponse.json({ success: true, data: sessions });
  } catch (error) {
    console.error('获取会话状态失败:', error);
    return NextResponse.json(
      { success: false, error: '获取失败' },
      { status: 500 }
    );
  }
}