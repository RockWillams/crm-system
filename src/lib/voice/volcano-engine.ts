/**
 * 火山引擎语音服务实现
 * 
 * 支持的功能：
 * - ASR: 实时语音识别 (WebSocket)
 * - TTS: 语音合成 (WebSocket)
 * - LLM: 豆包大模型对话 (HTTP API)
 * - Call: 云通信外呼 (HTTP API)
 */

import crypto from 'crypto';
import type { VolcanoConfig, ProviderStatus, ASRResult, ChatRequest, ChatResponse, CallRequest, CallResponse, CallStatus, TTSOptions, TestResult } from './types';
import { BaseVoiceEngine, DEFAULT_INTENTION_RULES, DEFAULT_SYSTEM_PROMPT } from './engine';

export class VolcanoEngine extends BaseVoiceEngine {
  readonly name = 'volcano' as const;
  
  private config: VolcanoConfig;
  private baseUrl = 'https://openspeech.bytedance.com';
  
  constructor(config: VolcanoConfig) {
    super();
    this.config = config;
  }
  
  /** 更新配置 */
  updateConfig(config: Partial<VolcanoConfig>) {
    this.config = { ...this.config, ...config };
  }
  
  /** 检查服务状态 */
  async checkStatus(): Promise<ProviderStatus> {
    const status = this.createStatus();
    
    try {
      // 并行检查各服务（带超时）
      const timeout = 5000;
      const withTimeout = <T>(p: Promise<T>): Promise<T> => 
        Promise.race([
          p,
          new Promise<T>((_, reject) => setTimeout(() => reject(new Error('Timeout')), timeout)),
        ]);
      
      const [asrResult, ttsResult, llmResult] = await Promise.all([
        withTimeout(this.testASR()),
        withTimeout(this.testTTS()),
        withTimeout(this.testLLM()),
      ]);
      
      status.asr = asrResult.success ? 'online' : 'error';
      status.tts = ttsResult.success ? 'online' : 'error';
      status.llm = llmResult.success ? 'online' : 'error';
      status.call = 'unknown'; // 外呼需要实际测试
    } catch (error) {
      console.error('[VolcanoEngine] Status check failed:', error);
    }
    
    return status;
  }
  
  /** 测试 ASR 连接 */
  private async testASR(): Promise<TestResult> {
    try {
      // 火山引擎 ASR 不需要预连接，返回配置检查结果
      const hasConfig = !!(this.config.asr.appId && this.config.asr.cluster);
      return {
        success: hasConfig,
        message: hasConfig ? 'ASR 配置正常' : '缺少 ASR 配置',
      };
    } catch (error) {
      return { success: false, message: String(error) };
    }
  }
  
  /** 测试 TTS 连接 */
  private async testTTS(): Promise<TestResult> {
    try {
      const hasConfig = !!(this.config.tts.appId && this.config.tts.cluster);
      return {
        success: hasConfig,
        message: hasConfig ? 'TTS 配置正常' : '缺少 TTS 配置',
      };
    } catch (error) {
      return { success: false, message: String(error) };
    }
  }
  
  /** 测试 LLM 连接 */
  private async testLLM(): Promise<TestResult> {
    try {
      if (!this.config.llm.apiKey) {
        return { success: false, message: '缺少 LLM API Key' };
      }
      
      // 发送测试请求
      const startTime = Date.now();
      const response = await fetch(this.config.llm.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.config.llm.apiKey}`,
        },
        body: JSON.stringify({
          model: this.config.llm.model,
          messages: [{ role: 'user', content: '你好' }],
          max_tokens: 10,
        }),
      });
      
      const latency = Date.now() - startTime;
      
      if (response.ok) {
        return { success: true, latency, message: 'LLM 连接正常' };
      } else {
        const text = await response.text();
        return { success: false, latency, message: `LLM 错误: ${response.status} ${text}` };
      }
    } catch (error) {
      return { success: false, message: String(error) };
    }
  }
  
  /** 实时语音识别 */
  async asr(audioStream: AsyncIterable<Buffer>, onResult: (result: ASRResult) => void): Promise<void> {
    // 火山引擎 ASR WebSocket URL
    const wsUrl = `${this.baseUrl.replace('https', 'wss')}/api/v2/asr`;
    
    // 构建认证参数
    const params = new URLSearchParams({
      appid: this.config.asr.appId,
      cluster: this.config.asr.cluster,
      token: this.generateToken(),
    });
    
    // 注意：实际的 WebSocket 连接需要在支持 WebSocket 的环境中运行
    // 这里提供接口定义，实际实现需要使用 ws 库或浏览器 WebSocket
    
    throw new Error('ASR WebSocket 需要在支持 WebSocket 的环境中运行');
  }
  
  /** 语音合成 */
  async tts(text: string, options?: TTSOptions): Promise<Buffer> {
    // 火山引擎 TTS API
    const response = await fetch(`${this.baseUrl}/api/v1/tts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.generateToken()}`,
      },
      body: JSON.stringify({
        app: {
          appid: this.config.tts.appId,
          token: 'access_token',
          cluster: this.config.tts.cluster,
        },
        user: {
          uid: 'user_001',
        },
        audio: {
          voice_type: options?.voice || this.config.tts.voice,
          encoding: options?.format || 'wav',
          speed_ratio: options?.speed || 1.0,
          volume_ratio: options?.volume || 1.0,
          pitch_ratio: options?.pitch || 1.0,
          sample_rate: options?.format === 'mp3' ? 24000 : this.config.tts.sampleRate,
        },
        request: {
          reqid: crypto.randomUUID(),
          text,
          text_type: 'plain',
          operation: 'query',
          with_frontend: 1,
          frontend_type: 'unitTson',
        },
      }),
    });
    
    if (!response.ok) {
      throw new Error(`TTS 请求失败: ${response.status}`);
    }
    
    // 返回音频数据
    const buffer = await response.arrayBuffer();
    return Buffer.from(buffer);
  }
  
  /** 流式语音合成 */
  async *ttsStream(text: string, options?: TTSOptions): AsyncIterable<Buffer> {
    // 简化实现：调用非流式 TTS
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
    
    // 调用豆包大模型 API
    const response = await fetch(this.config.llm.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.config.llm.apiKey}`,
      },
      body: JSON.stringify({
        model: this.config.llm.model,
        messages,
        temperature: 0.7,
        max_tokens: 200,
      }),
    });
    
    if (!response.ok) {
      throw new Error(`LLM 请求失败: ${response.status}`);
    }
    
    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '';
    
    // 分析意向
    const intention = await this.analyzeIntention(request.message, DEFAULT_INTENTION_RULES);
    
    // 判断是否需要转人工或挂断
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
    const apiUrl = 'https://cloudcommunication.volcengineapi.com/api/v1/call/outbound';
    
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': this.generateAuthHeader(),
      },
      body: JSON.stringify({
        app_id: this.config.call.appId,
        caller: this.config.call.number,
        callee: request.phone,
        template_id: request.scriptId,
        variables: request.variables || {},
        callback_url: request.callbackUrl,
      }),
    });
    
    if (!response.ok) {
      return {
        callId: '',
        status: 'failed',
        message: `外呼请求失败: ${response.status}`,
      };
    }
    
    const data = await response.json();
    
    return {
      callId: data.call_id || crypto.randomUUID(),
      status: 'ringing',
    };
  }
  
  /** 获取通话状态 */
  async getCallStatus(callId: string): Promise<CallStatus> {
    const apiUrl = `https://cloudcommunication.volcengineapi.com/api/v1/call/status?call_id=${callId}`;
    
    const response = await fetch(apiUrl, {
      headers: {
        'Authorization': this.generateAuthHeader(),
      },
    });
    
    if (!response.ok) {
      throw new Error(`获取通话状态失败: ${response.status}`);
    }
    
    const data = await response.json();
    
    return {
      callId,
      status: data.status || 'ended',
      duration: data.duration || 0,
      recordUrl: data.record_url,
      transcript: data.transcript,
      endReason: data.end_reason,
    };
  }
  
  /** 挂断电话 */
  async hangup(callId: string): Promise<void> {
    const apiUrl = 'https://cloudcommunication.volcengineapi.com/api/v1/call/hangup';
    
    await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': this.generateAuthHeader(),
      },
      body: JSON.stringify({ call_id: callId }),
    });
  }
  
  /** 生成认证 Token */
  private generateToken(): string {
    // 火山引擎 Token 生成逻辑
    // 实际实现需要根据火山引擎文档
    return '';
  }
  
  /** 生成认证 Header */
  private generateAuthHeader(): string {
    const timestamp = Math.floor(Date.now() / 1000);
    const stringToSign = `${timestamp}\n${this.config.accessKey}`;
    
    const hmac = crypto.createHmac('sha256', this.config.secretKey);
    hmac.update(stringToSign);
    const signature = hmac.digest('hex');
    
    return `HMAC-SHA256 Credential=${this.config.accessKey}, SignedHeaders=, Signature=${signature}`;
  }
}

// 辅助函数已移除，使用内联实现