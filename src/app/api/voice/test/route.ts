/**
 * 语音服务测试 API
 * 
 * POST - 测试语音服务连接
 */

import { NextRequest, NextResponse } from 'next/server';
import { voiceConfigStore } from '@/lib/voice/config';
import { getVoiceEngine, checkVoiceConfig } from '@/lib/voice';
import type { VoiceProvider, VoiceTestRequest, VoiceTestResponse } from '@/lib/voice';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as VoiceTestRequest;
    const { provider, testType } = body;
    
    if (!provider || !['volcano', 'aliyun'].includes(provider)) {
      return NextResponse.json(
        { success: false, error: '无效的服务商' },
        { status: 400 }
      );
    }
    
    // 获取配置
    const configData = voiceConfigStore.get(provider);
    if (!configData) {
      return NextResponse.json(
        { success: false, error: '配置不存在' },
        { status: 404 }
      );
    }
    
    // 检查配置完整性
    const { complete, missing } = checkVoiceConfig(provider, configData.config);
    if (!complete) {
      return NextResponse.json({
        success: false,
        error: `缺少必要配置: ${missing.join(', ')}`,
      }, { status: 400 });
    }
    
    // 创建引擎实例
    const engine = getVoiceEngine(provider, configData.config);
    
    const startTime = Date.now();
    let success = false;
    let message = '';
    
    try {
      // 检查状态
      const status = await engine.checkStatus();
      
      switch (testType) {
        case 'asr':
          success = status.asr === 'online';
          message = success ? 'ASR 服务正常' : 'ASR 服务异常';
          voiceConfigStore.updateStatus(provider, { asr: status.asr });
          break;
          
        case 'tts':
          success = status.tts === 'online';
          message = success ? 'TTS 服务正常' : 'TTS 服务异常';
          voiceConfigStore.updateStatus(provider, { tts: status.tts });
          break;
          
        case 'llm':
          success = status.llm === 'online';
          message = success ? 'LLM 服务正常' : 'LLM 服务异常';
          voiceConfigStore.updateStatus(provider, { llm: status.llm });
          break;
          
        case 'call':
          success = status.call === 'online' || status.call === 'unknown';
          message = success ? '外呼服务配置正常' : '外呼服务异常';
          voiceConfigStore.updateStatus(provider, { call: status.call });
          break;
          
        default:
          // 测试所有
          const allOk = status.asr === 'online' && status.tts === 'online' && status.llm === 'online';
          success = allOk;
          message = allOk 
            ? '所有服务正常' 
            : `部分服务异常: ASR=${status.asr}, TTS=${status.tts}, LLM=${status.llm}`;
          voiceConfigStore.updateStatus(provider, status);
      }
    } catch (error) {
      message = `测试失败: ${error}`;
    }
    
    const latency = Date.now() - startTime;
    
    const response: VoiceTestResponse = {
      provider,
      testType,
      success,
      latency,
      message,
      timestamp: new Date(),
    };
    
    return NextResponse.json({
      success: true,
      data: response,
    });
  } catch (error) {
    console.error('测试语音服务失败:', error);
    return NextResponse.json(
      { success: false, error: '测试失败' },
      { status: 500 }
    );
  }
}