/**
 * 对话管理器 - 管理实时语音对话会话
 */

import { randomUUID } from 'crypto';
import type {
  VoiceProvider,
  VoiceDialogSession,
  DialogStatus,
  DialogMessage,
  ScriptContext,
  CustomerInfo,
  IntentionAnalysis,
  VoiceClientMessage,
  VoiceServerMessage,
  VoiceEngine,
  ChatResponse,
} from './types';
import { VolcanoEngine } from './volcano-engine';
import { AliyunEngine } from './aliyun-engine';
import type { VolcanoConfig } from './types';
import type { AliyunConfig } from './types';

/** 对话管理器配置 */
export interface DialogManagerConfig {
  defaultProvider: VoiceProvider;
  volcanoConfig?: VolcanoConfig;
  aliyunConfig?: AliyunConfig;
}

/** 对话管理器 */
export class DialogManager {
  private engines: Map<VoiceProvider, VoiceEngine> = new Map();
  private sessions: Map<string, VoiceDialogSession> = new Map();
  private defaultProvider: VoiceProvider;
  
  constructor(config: DialogManagerConfig) {
    this.defaultProvider = config.defaultProvider;
    
    // 初始化引擎
    if (config.volcanoConfig) {
      this.engines.set('volcano', new VolcanoEngine(config.volcanoConfig));
    }
    if (config.aliyunConfig) {
      this.engines.set('aliyun', new AliyunEngine(config.aliyunConfig));
    }
  }
  
  /** 获取引擎 */
  getEngine(provider?: VoiceProvider): VoiceEngine {
    const p = provider || this.defaultProvider;
    const engine = this.engines.get(p);
    if (!engine) {
      throw new Error(`引擎未配置: ${p}`);
    }
    return engine;
  }
  
  /** 创建会话 */
  async createSession(params: {
    callId: string;
    provider?: VoiceProvider;
    script: ScriptContext;
    customer?: CustomerInfo;
  }): Promise<VoiceDialogSession> {
    const session: VoiceDialogSession = {
      id: randomUUID(),
      callId: params.callId,
      provider: params.provider || this.defaultProvider,
      status: 'idle',
      history: [],
      script: params.script,
      customer: params.customer,
      intention: {
        level: 'none',
        score: 0,
        tags: [],
        summary: '等待对话开始',
        keyInfo: {},
      },
      startTime: new Date(),
    };
    
    this.sessions.set(session.id, session);
    return session;
  }
  
  /** 获取会话 */
  getSession(sessionId: string): VoiceDialogSession | undefined {
    return this.sessions.get(sessionId);
  }
  
  /** 获取通话对应的会话 */
  getSessionByCallId(callId: string): VoiceDialogSession | undefined {
    for (const session of this.sessions.values()) {
      if (session.callId === callId) {
        return session;
      }
    }
    return undefined;
  }
  
  /** 处理消息 */
  async handleMessage(sessionId: string, message: VoiceClientMessage): Promise<VoiceServerMessage[]> {
    const session = this.sessions.get(sessionId);
    if (!session) {
      return [{ type: 'error', error: '会话不存在' }];
    }
    
    const engine = this.getEngine(session.provider);
    const responses: VoiceServerMessage[] = [];
    
    switch (message.type) {
      case 'start':
        // 开始对话
        session.status = 'greeting';
        responses.push({ type: 'session', sessionId, status: 'greeting' });
        
        // 生成开场白
        const greeting = session.script.variables?.greeting || '您好，我是智能客服，请问有什么可以帮您？';
        const chatResponse = await engine.chat({
          sessionId,
          message: greeting,
          history: [],
          systemPrompt: this.buildSystemPrompt(session),
        });
        
        // 更新历史
        session.history.push({ role: 'assistant', content: chatResponse.message, timestamp: new Date() });
        session.status = 'speaking';
        
        responses.push({ type: 'chat', sessionId, text: chatResponse.message });
        
        // 生成 TTS
        try {
          const audioBuffer = await engine.tts(chatResponse.message);
          responses.push({ type: 'tts', sessionId, audio: audioBuffer.toString('base64') });
        } catch (error) {
          console.error('TTS 失败:', error);
        }
        
        session.status = 'listening';
        responses.push({ type: 'session', sessionId, status: 'listening' });
        break;
        
      case 'text':
        // 处理文本消息
        if (!message.text) break;
        
        session.status = 'thinking';
        responses.push({ type: 'session', sessionId, status: 'thinking' });
        
        // 添加用户消息到历史
        session.history.push({ role: 'user', content: message.text, timestamp: new Date() });
        
        // 调用 LLM
        const reply = await engine.chat({
          sessionId,
          message: message.text,
          history: session.history.slice(0, -1),
          systemPrompt: this.buildSystemPrompt(session),
        });
        
        // 更新意向分析
        if (reply.intention) {
          session.intention.level = reply.intention;
          session.intention.score = reply.confidence * 100;
        }
        
        // 添加回复到历史
        session.history.push({ role: 'assistant', content: reply.message, timestamp: new Date() });
        
        responses.push({ type: 'chat', sessionId, text: reply.message });
        responses.push({ type: 'intention', sessionId, intention: session.intention });
        
        // 生成 TTS
        session.status = 'speaking';
        try {
          const audioBuffer = await engine.tts(reply.message);
          responses.push({ type: 'tts', sessionId, audio: audioBuffer.toString('base64') });
        } catch (error) {
          console.error('TTS 失败:', error);
        }
        
        // 检查是否需要动作
        if (reply.action === 'transfer') {
          session.status = 'transferring';
          responses.push({ type: 'action', sessionId, action: 'transfer' });
        } else if (reply.action === 'hangup' || reply.finished) {
          session.status = 'ended';
          session.endTime = new Date();
          responses.push({ type: 'action', sessionId, action: 'hangup' });
          responses.push({ type: 'end', sessionId });
        } else {
          session.status = 'listening';
          responses.push({ type: 'session', sessionId, status: 'listening' });
        }
        break;
        
      case 'stop':
        // 结束对话
        session.status = 'ended';
        session.endTime = new Date();
        responses.push({ type: 'end', sessionId });
        break;
    }
    
    return responses;
  }
  
  /** 构建系统提示词 */
  private buildSystemPrompt(session: VoiceDialogSession): string {
    const parts: string[] = [
      '你是一个专业的电话销售机器人。',
    ];
    
    // 添加话术信息
    if (session.script.products?.length) {
      parts.push('\n产品信息：');
      for (const product of session.script.products) {
        parts.push(`- ${product.name}: ${product.description}, 价格: ${product.price}`);
      }
    }
    
    // 添加客户信息
    if (session.customer) {
      parts.push('\n客户信息：');
      if (session.customer.name) parts.push(`- 姓名: ${session.customer.name}`);
      if (session.customer.labels) {
        for (const [key, value] of Object.entries(session.customer.labels)) {
          parts.push(`- ${key}: ${value}`);
        }
      }
    }
    
    parts.push('\n注意事项：');
    parts.push('- 保持友好、专业的语气');
    parts.push('- 控制每次回复在50字以内');
    parts.push('- 如果客户表示不需要，礼貌结束对话');
    
    return parts.join('\n');
  }
  
  /** 结束会话 */
  async endSession(sessionId: string): Promise<void> {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.status = 'ended';
      session.endTime = new Date();
    }
  }
  
  /** 获取所有活跃会话 */
  getActiveSessions(): VoiceDialogSession[] {
    return Array.from(this.sessions.values()).filter(s => s.status !== 'ended');
  }
  
  /** 清理过期会话 */
  cleanupExpiredSessions(maxAgeMs: number = 3600000): number {
    const now = Date.now();
    let cleaned = 0;
    
    for (const [id, session] of this.sessions.entries()) {
      if (session.status === 'ended' && session.endTime) {
        if (now - session.endTime.getTime() > maxAgeMs) {
          this.sessions.delete(id);
          cleaned++;
        }
      }
    }
    
    return cleaned;
  }
}

// 单例实例
let dialogManagerInstance: DialogManager | null = null;

/** 获取对话管理器实例 */
export function getDialogManager(config?: DialogManagerConfig): DialogManager {
  if (!dialogManagerInstance && config) {
    dialogManagerInstance = new DialogManager(config);
  }
  if (!dialogManagerInstance) {
    throw new Error('对话管理器未初始化，请提供配置');
  }
  return dialogManagerInstance;
}

/** 初始化对话管理器 */
export function initDialogManager(config: DialogManagerConfig): DialogManager {
  dialogManagerInstance = new DialogManager(config);
  return dialogManagerInstance;
}