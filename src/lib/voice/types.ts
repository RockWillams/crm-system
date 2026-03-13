/**
 * 实时语音对话 - 类型定义
 */

// ==================== 服务商配置 ====================

export type VoiceProvider = 'volcano' | 'aliyun';

/** 火山引擎配置 */
export interface VolcanoConfig {
  accessKey: string;
  secretKey: string;
  region: string;
  
  // ASR 配置
  asr: {
    appId: string;
    cluster: string;
    sampleRate: number;
  };
  
  // TTS 配置
  tts: {
    appId: string;
    cluster: string;
    voice: string;
    sampleRate: number;
  };
  
  // LLM 配置 (豆包)
  llm: {
    endpoint: string;
    model: string;
    apiKey: string;
  };
  
  // 外呼配置
  call: {
    appId: string;
    number: string;
  };
}

/** 阿里云配置 */
export interface AliyunConfig {
  accessKeyId: string;
  accessKeySecret: string;
  region: string;
  
  // ASR 配置
  asr: {
    appKey: string;
    sampleRate: number;
  };
  
  // TTS 配置
  tts: {
    appKey: string;
    voice: string;
    sampleRate: number;
  };
  
  // LLM 配置 (通义千问)
  llm: {
    endpoint: string;
    model: string;
    apiKey: string;
  };
  
  // 外呼配置
  call: {
    instanceId: string;
    number: string;
  };
}

/** 语音服务商配置 */
export interface VoiceProviderConfig {
  id: string;
  name: VoiceProvider;
  displayName: string;
  config: VolcanoConfig | AliyunConfig;
  isActive: boolean;
  status: ProviderStatus;
  lastTestAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProviderStatus {
  asr: 'unknown' | 'online' | 'offline' | 'error';
  tts: 'unknown' | 'online' | 'offline' | 'error';
  llm: 'unknown' | 'online' | 'offline' | 'error';
  call: 'unknown' | 'online' | 'offline' | 'error';
}

// ==================== 语音引擎接口 ====================

/** ASR 识别结果 */
export interface ASRResult {
  text: string;
  isFinal: boolean;
  confidence: number;
  startTime?: number;
  endTime?: number;
}

/** TTS 合成选项 */
export interface TTSOptions {
  voice?: string;
  speed?: number;
  pitch?: number;
  volume?: number;
  format?: 'pcm' | 'wav' | 'mp3';
}

/** 对话消息 */
export interface DialogMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
  timestamp: Date;
  audioUrl?: string;
}

/** 对话请求 */
export interface ChatRequest {
  sessionId: string;
  message: string;
  history: DialogMessage[];
  systemPrompt?: string;
  scriptContext?: ScriptContext;
}

/** 对话响应 */
export interface ChatResponse {
  message: string;
  action?: 'continue' | 'transfer' | 'hangup';
  confidence: number;
  intention?: IntentionLevel;
  finished: boolean;
}

/** 话术上下文 */
export interface ScriptContext {
  scriptId: string;
  currentNode?: string;
  variables: Record<string, string>;
  products: Product[];
}

export interface Product {
  name: string;
  description: string;
  price: string;
  features: string[];
}

/** 意向度 */
export type IntentionLevel = 'high' | 'medium' | 'low' | 'none';

/** 意向分析结果 */
export interface IntentionAnalysis {
  level: IntentionLevel;
  score: number;
  tags: string[];
  summary: string;
  keyInfo: {
    name?: string;
    company?: string;
    need?: string;
    budget?: string;
    timeline?: string;
    objection?: string;
  };
}

// ==================== 外呼相关 ====================

/** 外呼请求 */
export interface CallRequest {
  callId?: string;
  phone: string;
  callerId: string;
  scriptId: string;
  customerId?: string;
  variables?: Record<string, string>;
  callbackUrl?: string;
}

/** 外呼响应 */
export interface CallResponse {
  callId: string;
  status: 'ringing' | 'answered' | 'failed' | 'busy' | 'no_answer';
  message?: string;
}

/** 通话状态 */
export interface CallStatus {
  callId: string;
  status: 'ringing' | 'answered' | 'ended';
  duration: number;
  recordUrl?: string;
  transcript?: string;
  endReason?: string;
  intention?: IntentionAnalysis;
}

// ==================== 对话会话 ====================

/** 语音对话会话 */
export interface VoiceDialogSession {
  id: string;
  callId: string;
  provider: VoiceProvider;
  status: DialogStatus;
  history: DialogMessage[];
  script: ScriptContext;
  customer?: CustomerInfo;
  intention: IntentionAnalysis;
  startTime: Date;
  endTime?: Date;
}

export type DialogStatus = 
  | 'idle'           // 空闲
  | 'greeting'       // 播放开场白
  | 'listening'      // 听用户说话
  | 'thinking'       // 思考中
  | 'speaking'       // 说话中
  | 'transferring'   // 转人工
  | 'ended';         // 已结束

export interface CustomerInfo {
  id: string;
  name?: string;
  phone: string;
  labels?: Record<string, string>;
}

// ==================== WebSocket 消息 ====================

/** 客户端 → 服务端消息 */
export interface VoiceClientMessage {
  type: 'start' | 'audio' | 'text' | 'dtmf' | 'stop';
  sessionId?: string;
  audio?: string;      // Base64 编码的音频
  text?: string;
  dtmf?: string;
  callId?: string;
  scriptId?: string;
}

/** 服务端 → 客户端消息 */
export interface VoiceServerMessage {
  type: 'session' | 'asr' | 'asr_partial' | 'chat' | 'tts' | 'intention' | 'action' | 'error' | 'end';
  sessionId?: string;
  text?: string;
  audio?: string;      // Base64 编码的音频
  intention?: IntentionAnalysis;
  action?: 'transfer' | 'hangup' | 'continue';
  status?: DialogStatus;
  error?: string;
}

// ==================== 语音引擎接口 ====================

/** 语音引擎接口 - 所有服务商必须实现 */
export interface VoiceEngine {
  /** 引擎名称 */
  readonly name: VoiceProvider;
  
  /** 检查服务状态 */
  checkStatus(): Promise<ProviderStatus>;
  
  /** 实时语音识别 */
  asr(audioStream: AsyncIterable<Buffer>, onResult: (result: ASRResult) => void): Promise<void>;
  
  /** 语音合成 */
  tts(text: string, options?: TTSOptions): Promise<Buffer>;
  
  /** 流式语音合成 */
  ttsStream(text: string, options?: TTSOptions): AsyncIterable<Buffer>;
  
  /** 对话生成 */
  chat(request: ChatRequest): Promise<ChatResponse>;
  
  /** 分析意向 */
  analyzeIntention(text: string, rules: IntentionRules): Promise<IntentionAnalysis>;
  
  /** 发起外呼 */
  makeCall(request: CallRequest): Promise<CallResponse>;
  
  /** 获取通话状态 */
  getCallStatus(callId: string): Promise<CallStatus>;
  
  /** 挂断电话 */
  hangup(callId: string): Promise<void>;
}

/** 意向判断规则 */
export interface IntentionRules {
  high: string[];    // 高意向关键词
  medium: string[];  // 中意向关键词
  low: string[];     // 低意向关键词
}

// ==================== 测试结果 ====================

export interface TestResult {
  success: boolean;
  latency?: number;
  message?: string;
  details?: Record<string, unknown>;
}

export interface VoiceTestRequest {
  provider: VoiceProvider;
  testType: 'asr' | 'tts' | 'llm' | 'call';
}

export interface VoiceTestResponse {
  provider: VoiceProvider;
  testType: string;
  success: boolean;
  latency: number;
  message: string;
  timestamp: Date;
}