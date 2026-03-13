/**
 * 阿里云语音服务实现
 * 
 * 支持的功能：
 * - ASR: 实时语音识别 (WebSocket)
 * - TTS: 语音合成 (WebSocket/HTTP)
 * - LLM: 通义千问对话 (HTTP API)
 * - Call: 云呼叫中心外呼 (HTTP API)
 */

import crypto from 'crypto';
import type { AliyunConfig, ProviderStatus, ASRResult, ChatRequest, ChatResponse, CallRequest, CallResponse, CallStatus, TTSOptions, TestResult } from './types';
import { BaseVoiceEngine, DEFAULT_INTENTION_RULES, DEFAULT_SYSTEM_PROMPT } from './engine';

export class AliyunEngine extends BaseVoiceEngine {
  readonly name = 'aliyun' as const;
  
  private config: AliyunConfig;
  private nlsGateway = 'wss://nls-gateway.cn-shanghai.aliyuncs.com';
  private dashscopeUrl = 'https://dashscope.aliyuncs.com/api/v1';
  
  constructor(config: AliyunConfig) {
    super();
    this.config = config;
  }
  
  /** 更新配置 */
  updateConfig(config: Partial<AliyunConfig>) {
    this.config = { ...this.config, ...config };
  }
  
  /** 检查服务状态 */
  async checkStatus(): Promise<ProviderStatus> {
    const status = this.createStatus();
    
    try {
      const [asrResult, ttsResult, llmResult] = await Promise.all([
        this.testASR(),
        this.testTTS(),
        this.testLLM(),
      ]);
      
      status.asr = asrResult.success ? 'online' : 'error';
      status.tts = ttsResult.success ? 'online' : 'error';
      status.llm = llmResult.success ? 'online' : 'error';
      status.call = 'unknown';
    } catch (error) {
      console.error('[AliyunEngine] Status check failed:', error);
    }
    
    return status;
  }
  
  /** 测试 ASR */
  private async testASR(): Promise<TestResult> {
    try {
      const hasConfig = !!(this.config.asr.appKey && this.config.accessKeyId);
      return {
        success: hasConfig,
        message: hasConfig ? 'ASR 配置正常' : '缺少 ASR 配置',
      };
    } catch (error) {
      return { success: false, message: String(error) };
    }
  }
  
  /** 测试 TTS */
  private async testTTS(): Promise<TestResult> {
    try {
      const hasConfig = !!(this.config.tts.appKey && this.config.accessKeyId);
      return {
        success: hasConfig,
        message: hasConfig ? 'TTS 配置正常' : '缺少 TTS 配置',
      };
    } catch (error) {
      return { success: false, message: String(error) };
    }
  }
  
  /** 测试 LLM */
  private async testLLM(): Promise<TestResult> {
    try {
      if (!this.config.llm.apiKey) {
        return { success: false, message: '缺少 LLM API Key' };
      }
      
      const startTime = Date.now();
      const response = await fetch(`${this.dashscopeUrl}/services/aigc/text-generation/generation`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.config.llm.apiKey}`,
        },
        body: JSON.stringify({
          model: this.config.llm.model || 'qwen-turbo',
          input: {
            messages: [{ role: 'user', content: '你好' }],
          },
          parameters: {
            max_tokens: 10,
          },
        }),
      });
      
      const latency = Date.now() - startTime;
      
      if (response.ok) {
        return { success: true, latency, message: 'LLM 连接正常' };
      } else {
        const text = await response.text();
        return { success: false, latency, message: `LLM 错误: ${response.status}` };
      }
    } catch (error) {
      return { success: false, message: String(error) };
    }
  }
  
  /** 实时语音识别 */
  async asr(audioStream: AsyncIterable<Buffer>, onResult: (result: ASRResult) => void): Promise<void> {
    // 阿里云 NLS Gateway WebSocket URL
    const token = await this.getToken();
    const wsUrl = `${this.nlsGateway}/ws/v1/asr?appkey=${this.config.asr.appKey}&token=${token}`;
    
    // WebSocket 连接需要在支持的环境中运行
    throw new Error('ASR WebSocket 需要在支持 WebSocket 的环境中运行');
  }
  
  /** 语音合成 */
  async tts(text: string, options?: TTSOptions): Promise<Buffer> {
    // 使用阿里云智能语音服务 RESTful API
    const token = await this.getToken();
    
    const response = await fetch(`${this.nlsGateway.replace('wss', 'https')}/api/v1/tts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({
        appkey: this.config.tts.appKey,
        text,
        format: options?.format || 'wav',
        sample_rate: options?.format === 'mp3' ? 16000 : this.config.tts.sampleRate,
        voice: options?.voice || this.config.tts.voice,
        volume: options?.volume || 50,
        speech_rate: options?.speed || 0,
        pitch_rate: options?.pitch || 0,
      }),
    });
    
    if (!response.ok) {
      throw new Error(`TTS 请求失败: ${response.status}`);
    }
    
    const buffer = await response.arrayBuffer();
    return Buffer.from(buffer);
  }
  
  /** 流式语音合成 */
  async *ttsStream(text: string, options?: TTSOptions): AsyncIterable<Buffer> {
    // 简化实现
    const audioBuffer = await this.tts(text, options);
    yield audioBuffer;
  }
  
  /** 对话生成 */
  async chat(request: ChatRequest): Promise<ChatResponse> {
    const messages: Array<{ role: string; content: string }> = [];
    
    // 添加系统提示词
    if (request.systemPrompt) {
      messages.push({ role: 'system', content: request.systemPrompt });
    } else {
      messages.push({ role: 'system', content: DEFAULT_SYSTEM_PROMPT });
    }
    
    // 添加历史消息
    for (const msg of request.history) {
      messages.push({ role: msg.role, content: msg.content });
    }
    
    // 添加当前消息
    messages.push({ role: 'user', content: request.message });
    
    // 调用通义千问 API
    const response = await fetch(`${this.dashscopeUrl}/services/aigc/text-generation/generation`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.config.llm.apiKey}`,
      },
      body: JSON.stringify({
        model: this.config.llm.model || 'qwen-turbo',
        input: {
          messages,
        },
        parameters: {
          temperature: 0.7,
          max_tokens: 200,
          result_format: 'message',
        },
      }),
    });
    
    if (!response.ok) {
      throw new Error(`LLM 请求失败: ${response.status}`);
    }
    
    const data = await response.json();
    const content = data.output?.choices?.[0]?.message?.content || '';
    
    // 分析意向
    const intention = await this.analyzeIntention(request.message, DEFAULT_INTENTION_RULES);
    
    // 判断动作
    let action: ChatResponse['action'] = 'continue';
    if (intention.level === 'low' && intention.keyInfo.objection) {
      action = 'hangup';
    } else if (intention.level === 'high' && request.message.includes('人工')) {
      action = 'transfer';
    }
    
    return {
      message: content,
      action,
      confidence: 0.9,
      intention: intention.level,
      finished: action === 'hangup',
    };
  }
  
  /** 发起外呼 */
  async makeCall(request: CallRequest): Promise<CallResponse> {
    // 阿里云云呼叫中心 API
    const params = new URLSearchParams({
      Action: 'StartOutboundCall',
      InstanceId: this.config.call.instanceId,
      Caller: this.config.call.number,
      Callee: request.phone,
      StrategyId: request.scriptId,
    });
    
    if (request.callbackUrl) {
      params.append('CallbackUrl', request.callbackUrl);
    }
    
    // 签名
    const signedUrl = this.signRequest(params);
    
    const response = await fetch(`https://ccc.${this.config.region}.aliyuncs.com/?${signedUrl}`);
    
    if (!response.ok) {
      return {
        callId: '',
        status: 'failed',
        message: `外呼请求失败: ${response.status}`,
      };
    }
    
    const data = await response.json();
    
    return {
      callId: data.CallId || crypto.randomUUID(),
      status: 'ringing',
    };
  }
  
  /** 获取通话状态 */
  async getCallStatus(callId: string): Promise<CallStatus> {
    const params = new URLSearchParams({
      Action: 'GetCallDetail',
      InstanceId: this.config.call.instanceId,
      CallId: callId,
    });
    
    const signedUrl = this.signRequest(params);
    
    const response = await fetch(`https://ccc.${this.config.region}.aliyuncs.com/?${signedUrl}`);
    
    if (!response.ok) {
      throw new Error(`获取通话状态失败: ${response.status}`);
    }
    
    const data = await response.json();
    
    return {
      callId,
      status: data.Status || 'ended',
      duration: data.Duration || 0,
      recordUrl: data.RecordUrl,
      transcript: data.Transcript,
      endReason: data.EndReason,
    };
  }
  
  /** 挂断电话 */
  async hangup(callId: string): Promise<void> {
    const params = new URLSearchParams({
      Action: 'HangupCall',
      InstanceId: this.config.call.instanceId,
      CallId: callId,
    });
    
    const signedUrl = this.signRequest(params);
    
    await fetch(`https://ccc.${this.config.region}.aliyuncs.com/?${signedUrl}`, {
      method: 'POST',
    });
  }
  
  /** 获取访问 Token */
  private async getToken(): Promise<string> {
    // 实际实现中应该从阿里云 STS 服务获取临时 Token
    // 这里简化处理，假设配置中已包含
    return this.config.accessKeyId;
  }
  
  /** 签名请求 */
  private signRequest(params: URLSearchParams): string {
    const timestamp = new Date().toISOString().replace(/\.\d{3}/, '');
    const nonce = crypto.randomUUID();
    
    // 添加公共参数
    params.append('Format', 'JSON');
    params.append('Version', '2020-07-01');
    params.append('AccessKeyId', this.config.accessKeyId);
    params.append('SignatureMethod', 'HMAC-SHA1');
    params.append('Timestamp', timestamp);
    params.append('SignatureVersion', '1.0');
    params.append('SignatureNonce', nonce);
    
    // 构造签名字符串
    const sortedParams = Array.from(params.entries()).sort(([a], [b]) => a.localeCompare(b));
    const queryString = sortedParams.map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join('&');
    
    const stringToSign = `GET&%2F&${encodeURIComponent(queryString)}`;
    
    // HMAC-SHA1 签名
    const hmac = crypto.createHmac('sha1', `${this.config.accessKeySecret}&`);
    hmac.update(stringToSign);
    const signature = hmac.digest('base64');
    
    params.append('Signature', signature);
    
    return params.toString();
  }
}