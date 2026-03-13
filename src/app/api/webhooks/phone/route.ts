import { NextRequest, NextResponse } from 'next/server';
import { outboundCallService } from '@/lib/phone';

/**
 * 电话网关回调接口
 * 
 * POST /api/webhooks/phone
 * 
 * 接收 DAG1000-16 网关的通话事件回调
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // 验证请求来源（可选）
    const signature = request.headers.get('X-Gateway-Signature');
    // TODO: 验证签名

    const {
      call_id,
      event,
      timestamp,
      duration,
      hangup_cause,
      recording_url,
      caller,
      callee,
      dtmf,
    } = body;

    console.log('[Phone Webhook]', {
      callId: call_id,
      event,
      timestamp,
    });

    // 处理回调事件
    await outboundCallService.handleCallback({
      callId: call_id,
      event,
      timestamp,
      duration,
      hangupCause: hangup_cause,
      recordingUrl: recording_url,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[Phone Webhook Error]', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}