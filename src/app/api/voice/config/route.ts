/**
 * 语音服务商配置 API
 * 
 * GET  - 获取所有配置
 * POST - 更新配置
 * PUT  - 设置活跃服务商
 */

import { NextRequest, NextResponse } from 'next/server';
import { voiceConfigStore } from '@/lib/voice/config';
import type { VoiceProvider, VolcanoConfig, AliyunConfig } from '@/lib/voice';

export async function GET() {
  try {
    const configs = voiceConfigStore.getAll();
    
    return NextResponse.json({
      success: true,
      data: configs.map(cfg => ({
        ...cfg,
        // 敏感信息脱敏
        config: maskSensitiveInfo(cfg.config),
      })),
      activeProvider: voiceConfigStore.getActive(),
    });
  } catch (error) {
    console.error('获取语音配置失败:', error);
    return NextResponse.json(
      { success: false, error: '获取配置失败' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { provider, config } = body as {
      provider: VoiceProvider;
      config: Partial<VolcanoConfig | AliyunConfig>;
    };
    
    if (!provider || !['volcano', 'aliyun'].includes(provider)) {
      return NextResponse.json(
        { success: false, error: '无效的服务商' },
        { status: 400 }
      );
    }
    
    const updated = voiceConfigStore.update(provider, config);
    
    return NextResponse.json({
      success: true,
      data: {
        ...updated,
        config: maskSensitiveInfo(updated.config),
      },
    });
  } catch (error) {
    console.error('更新语音配置失败:', error);
    return NextResponse.json(
      { success: false, error: '更新配置失败' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { provider } = body as { provider: VoiceProvider };
    
    if (!provider || !['volcano', 'aliyun'].includes(provider)) {
      return NextResponse.json(
        { success: false, error: '无效的服务商' },
        { status: 400 }
      );
    }
    
    voiceConfigStore.setActive(provider);
    
    return NextResponse.json({
      success: true,
      activeProvider: provider,
    });
  } catch (error) {
    console.error('设置活跃服务商失败:', error);
    return NextResponse.json(
      { success: false, error: '设置失败' },
      { status: 500 }
    );
  }
}

/** 敏感信息脱敏 */
function maskSensitiveInfo(config: any): any {
  const masked = { ...config };
  
  // 脱敏密钥
  if (masked.accessKey) {
    masked.accessKey = masked.accessKey.slice(0, 4) + '****';
  }
  if (masked.secretKey) {
    masked.secretKey = '****';
  }
  if (masked.accessKeyId) {
    masked.accessKeyId = masked.accessKeyId.slice(0, 4) + '****';
  }
  if (masked.accessKeySecret) {
    masked.accessKeySecret = '****';
  }
  if (masked.llm?.apiKey) {
    masked.llm.apiKey = masked.llm.apiKey.slice(0, 8) + '****';
  }
  
  return masked;
}