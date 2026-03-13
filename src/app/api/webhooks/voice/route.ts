/**
 * 语音服务回调 API
 * 
 * 处理火山引擎/阿里云的通话状态回调
 * POST - 接收回调通知
 */

import { NextRequest, NextResponse } from 'next/server';
import { getDialogManager } from '@/lib/voice';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { callId, event, provider, ...data } = body;
    
    console.log(`[Voice Callback] ${provider} - ${event} - ${callId}`, data);
    
    // 获取对话管理器
    const dialogManager = getDialogManager();
    
    // 获取会话
    const session = dialogManager.getSessionByCallId(callId);
    
    switch (event) {
      case 'answer':
      case 'answered':
        // 客户接听
        if (session) {
          // 触发开场白
          // 实际实现中需要通过 WebSocket 推送到客户端
          console.log(`[Voice Callback] 客户接听: ${callId}`);
        }
        break;
        
      case 'hangup':
      case 'ended':
        // 通话结束
        if (session) {
          await dialogManager.endSession(session.id);
          console.log(`[Voice Callback] 通话结束: ${callId}, 时长: ${data.duration}s`);
        }
        break;
        
      case 'no_answer':
        // 未接听
        if (session) {
          await dialogManager.endSession(session.id);
          console.log(`[Voice Callback] 未接听: ${callId}`);
        }
        break;
        
      case 'busy':
        // 占线
        if (session) {
          await dialogManager.endSession(session.id);
          console.log(`[Voice Callback] 占线: ${callId}`);
        }
        break;
        
      case 'asr':
      case 'transcript':
        // ASR 识别结果
        if (session && data.text) {
          // 处理用户说话
          const responses = await dialogManager.handleMessage(session.id, {
            type: 'text',
            text: data.text,
          });
          console.log(`[Voice Callback] ASR 结果: ${data.text}`);
          // 返回 TTS 音频
          const ttsResponse = responses.find(r => r.type === 'tts');
          if (ttsResponse?.audio) {
            return NextResponse.json({
              action: 'play',
              audio: ttsResponse.audio,
            });
          }
        }
        break;
        
      case 'dtmf':
        // DTMF 按键
        if (session && data.dtmf) {
          console.log(`[Voice Callback] DTMF: ${data.dtmf}`);
          // 可以根据按键执行不同操作
          // 例如按 1 转人工，按 2 听更多信息
        }
        break;
        
      case 'error':
        // 错误
        console.error(`[Voice Callback] 错误: ${callId}`, data);
        if (session) {
          await dialogManager.endSession(session.id);
        }
        break;
        
      default:
        console.log(`[Voice Callback] 未知事件: ${event}`, data);
    }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('处理语音回调失败:', error);
    return NextResponse.json(
      { success: false, error: '处理失败' },
      { status: 500 }
    );
  }
}

/** 验证回调签名 (可选) */
function verifyCallbackSignature(request: NextRequest, body: string): boolean {
  // 实际实现中应该验证回调签名，防止伪造请求
  // 火山引擎和阿里云都有各自的签名验证方法
  return true;
}