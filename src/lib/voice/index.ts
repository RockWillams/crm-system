/**
 * 实时语音对话服务
 * 
 * 支持火山引擎和阿里云两套语音服务商
 * 
 * @example
 * ```typescript
 * import { getVoiceEngine, initDialogManager } from '@/lib/voice';
 * 
 * // 初始化
 * initDialogManager({
 *   defaultProvider: 'volcano',
 *   volcanoConfig: { ... },
 * });
 * 
 * // 获取引擎
 * const engine = getVoiceEngine('volcano');
 * 
 * // 发起外呼
 * const result = await engine.makeCall({
 *   phone: '13800138000',
 *   callerId: '4001234567',
 *   scriptId: 'script_001',
 * });
 * ```
 */

// 类型导出
export type {
  VoiceProvider,
  VolcanoConfig,
  AliyunConfig,
  VoiceProviderConfig,
  ProviderStatus,
  ASRResult,
  TTSOptions,
  DialogMessage,
  ChatRequest,
  ChatResponse,
  ScriptContext,
  Product,
  IntentionLevel,
  IntentionAnalysis,
  CallRequest,
  CallResponse,
  CallStatus,
  VoiceDialogSession,
  DialogStatus,
  CustomerInfo,
  VoiceClientMessage,
  VoiceServerMessage,
  VoiceEngine,
  IntentionRules,
  TestResult,
  VoiceTestRequest,
  VoiceTestResponse,
} from './types';

// 引擎导出
export { BaseVoiceEngine, DEFAULT_INTENTION_RULES, DEFAULT_SYSTEM_PROMPT, DEFAULT_GREETING } from './engine';
export { VolcanoEngine } from './volcano-engine';
export { AliyunEngine } from './aliyun-engine';

// 对话管理导出
export { DialogManager, getDialogManager, initDialogManager } from './dialog-manager';
export type { DialogManagerConfig } from './dialog-manager';

// 配置导出
export { voiceConfigStore, DEFAULT_VOLCANO_CONFIG, DEFAULT_ALIYUN_CONFIG } from './config';

// 工厂函数
import type { VoiceProvider, VoiceEngine, VolcanoConfig, AliyunConfig } from './types';
import { VolcanoEngine } from './volcano-engine';
import { AliyunEngine } from './aliyun-engine';

/** 获取语音引擎实例 */
export function getVoiceEngine(
  provider: VoiceProvider,
  config: VolcanoConfig | AliyunConfig
): VoiceEngine {
  switch (provider) {
    case 'volcano':
      return new VolcanoEngine(config as VolcanoConfig);
    case 'aliyun':
      return new AliyunEngine(config as AliyunConfig);
    default:
      throw new Error(`未知的语音服务商: ${provider}`);
  }
}

/** 检查语音服务配置是否完整 */
export function checkVoiceConfig(
  provider: VoiceProvider,
  config: Partial<VolcanoConfig | AliyunConfig>
): { complete: boolean; missing: string[] } {
  const missing: string[] = [];
  
  if (provider === 'volcano') {
    const cfg = config as Partial<VolcanoConfig>;
    if (!cfg.accessKey) missing.push('accessKey');
    if (!cfg.secretKey) missing.push('secretKey');
    if (!cfg.asr?.appId) missing.push('asr.appId');
    if (!cfg.tts?.appId) missing.push('tts.appId');
    if (!cfg.llm?.apiKey) missing.push('llm.apiKey');
  } else {
    const cfg = config as Partial<AliyunConfig>;
    if (!cfg.accessKeyId) missing.push('accessKeyId');
    if (!cfg.accessKeySecret) missing.push('accessKeySecret');
    if (!cfg.asr?.appKey) missing.push('asr.appKey');
    if (!cfg.tts?.appKey) missing.push('tts.appKey');
    if (!cfg.llm?.apiKey) missing.push('llm.apiKey');
  }
  
  return {
    complete: missing.length === 0,
    missing,
  };
}