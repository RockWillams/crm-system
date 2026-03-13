import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { callRecords, conversationScripts, customers } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { analyzeIntention as aiAnalyzeIntention } from '@/lib/ai';

/**
 * ASR 转录回调
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { call_id, transcript, confidence } = body;

    // 更新通话记录的转录文字
    await db.update(callRecords)
      .set({
        transcript,
        transcriptStatus: 'completed',
        updatedAt: new Date(),
      })
      .where(eq(callRecords.id, call_id));

    // 获取通话记录
    const record = await db.query.callRecords.findFirst({
      where: eq(callRecords.id, call_id),
    });

    // 如果有脚本，进行意向分析
    if (record?.robotScriptId && transcript) {
      await processIntention(call_id, transcript, record.robotScriptId);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[ASR Webhook Error]', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

async function processIntention(callId: string, transcript: string, scriptId: string): Promise<void> {
  try {
    const script = await db.query.conversationScripts.findFirst({
      where: eq(conversationScripts.id, scriptId),
    });

    if (!script?.intentionRules) return;

    const result = await aiAnalyzeIntention(transcript, script.intentionRules as any);
    
    await db.update(callRecords)
      .set({
        intentionLevel: result.intentionLevel,
        intentionScore: result.intentionScore,
        intentionTags: result.intentionTags,
        intentionSummary: result.intentionSummary,
        keyInfo: result.keyInfo,
        updatedAt: new Date(),
      })
      .where(eq(callRecords.id, callId));

    if (result.intentionLevel === 'high') {
      const record = await db.query.callRecords.findFirst({
        where: eq(callRecords.id, callId),
      });

      if (record?.customerId) {
        await db.update(customers)
          .set({ intentionLevel: 'high', status: 'interested', updatedAt: new Date() })
          .where(eq(customers.id, record.customerId));
      }
    }
  } catch (error) {
    console.error('[AI Analysis Error]', error);
  }
}