/**
 * 语音服务配置管理
 */

import type { VoiceProvider, VoiceProviderConfig, VolcanoConfig, AliyunConfig, ProviderStatus } from './types';

/** 默认火山引擎配置 */
export const DEFAULT_VOLCANO_CONFIG: VolcanoConfig = {
  accessKey: '',
  secretKey: '',
  region: 'cn-beijing',
  asr: {
    appId: '',
    cluster: 'volcengine_asr_common',
    sampleRate: 16000,
  },
  tts: {
    appId: '',
    cluster: 'volcengine_tts_common',
    voice: 'BV001_streaming', // 通用女声
    sampleRate: 16000,
  },
  llm: {
    endpoint: 'https://ark.cn-beijing.volces.com/api/v3/chat/completions',
    model: 'doubao-pro-32k',
    apiKey: '',
  },
  call: {
    appId: '',
    number: '',
  },
};

/** 默认阿里云配置 */
export const DEFAULT_ALIYUN_CONFIG: AliyunConfig = {
  accessKeyId: '',
  accessKeySecret: '',
  region: 'cn-shanghai',
  asr: {
    appKey: '',
    sampleRate: 16000,
  },
  tts: {
    appKey: '',
    voice: 'xiaoyun', // 女声
    sampleRate: 16000,
  },
  llm: {
    endpoint: 'https://dashscope.aliyuncs.com/api/v1/services/aigc/text-generation/generation',
    model: 'qwen-turbo',
    apiKey: '',
  },
  call: {
    instanceId: '',
    number: '',
  },
};

/** 语音配置存储 */
class VoiceConfigStore {
  private configs: Map<VoiceProvider, VoiceProviderConfig> = new Map();
  private activeProvider: VoiceProvider = 'volcano';
  
  constructor() {
    // 初始化默认配置
    this.configs.set('volcano', {
      id: 'volcano',
      name: 'volcano',
      displayName: '火山引擎',
      config: DEFAULT_VOLCANO_CONFIG,
      isActive: false,
      status: {
        asr: 'unknown',
        tts: 'unknown',
        llm: 'unknown',
        call: 'unknown',
      },
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    
    this.configs.set('aliyun', {
      id: 'aliyun',
      name: 'aliyun',
      displayName: '阿里云',
      config: DEFAULT_ALIYUN_CONFIG,
      isActive: false,
      status: {
        asr: 'unknown',
        tts: 'unknown',
        llm: 'unknown',
        call: 'unknown',
      },
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }
  
  /** 获取所有配置 */
  getAll(): VoiceProviderConfig[] {
    return Array.from(this.configs.values());
  }
  
  /** 获取指定配置 */
  get(provider: VoiceProvider): VoiceProviderConfig | undefined {
    return this.configs.get(provider);
  }
  
  /** 更新配置 */
  update(provider: VoiceProvider, config: Partial<VolcanoConfig | AliyunConfig>): VoiceProviderConfig {
    const existing = this.configs.get(provider);
    if (!existing) {
      throw new Error(`未知的语音服务商: ${provider}`);
    }
    
    // 深度合并配置
    const mergedConfig = {
      ...existing.config,
      ...config,
      asr: { ...(existing.config as any).asr, ...(config as any).asr },
      tts: { ...(existing.config as any).tts, ...(config as any).tts },
      llm: { ...(existing.config as any).llm, ...(config as any).llm },
      call: { ...(existing.config as any).call, ...(config as any).call },
    } as VolcanoConfig | AliyunConfig;
    
    const updated: VoiceProviderConfig = {
      ...existing,
      config: mergedConfig,
      updatedAt: new Date(),
    };
    
    this.configs.set(provider, updated);
    return updated;
  }
  
  /** 设置活跃服务商 */
  setActive(provider: VoiceProvider): void {
    // 先将所有设为非活跃
    for (const [key, cfg] of this.configs.entries()) {
      this.configs.set(key, { ...cfg, isActive: key === provider });
    }
    this.activeProvider = provider;
  }
  
  /** 获取活跃服务商 */
  getActive(): VoiceProvider {
    return this.activeProvider;
  }
  
  /** 更新状态 */
  updateStatus(provider: VoiceProvider, status: Partial<ProviderStatus>): void {
    const existing = this.configs.get(provider);
    if (existing) {
      this.configs.set(provider, {
        ...existing,
        status: { ...existing.status, ...status },
        lastTestAt: new Date(),
      });
    }
  }
  
  /** 检查是否已配置 */
  isConfigured(provider: VoiceProvider): boolean {
    const config = this.configs.get(provider);
    if (!config) return false;
    
    const cfg = config.config as any;
    
    // 检查必要字段
    if (provider === 'volcano') {
      return !!(cfg.accessKey && cfg.secretKey && cfg.asr?.appId && cfg.tts?.appId);
    } else {
      return !!(cfg.accessKeyId && cfg.accessKeySecret && cfg.asr?.appKey && cfg.tts?.appKey);
    }
  }
}

// 单例
export const voiceConfigStore = new VoiceConfigStore();