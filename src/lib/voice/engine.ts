/**
 * 语音引擎接口 - 抽象基类
 */

import type {
  VoiceEngine,
  VoiceProvider,
  ProviderStatus,
  ASRResult,
  ChatRequest,
  ChatResponse,
  IntentionAnalysis,
  IntentionRules,
  CallRequest,
  CallResponse,
  CallStatus,
  TTSOptions,
  IntentionLevel,
} from './types';

/** 语音引擎抽象基类 */
export abstract class BaseVoiceEngine implements VoiceEngine {
  abstract readonly name: VoiceProvider;
  
  abstract checkStatus(): Promise<ProviderStatus>;
  abstract asr(audioStream: AsyncIterable<Buffer>, onResult: (result: ASRResult) => void): Promise<void>;
  abstract tts(text: string, options?: TTSOptions): Promise<Buffer>;
  abstract ttsStream(text: string, options?: TTSOptions): AsyncIterable<Buffer>;
  abstract chat(request: ChatRequest): Promise<ChatResponse>;
  abstract makeCall(request: CallRequest): Promise<CallResponse>;
  abstract getCallStatus(callId: string): Promise<CallStatus>;
  abstract hangup(callId: string): Promise<void>;
  
  /** 
   * 分析意向 - 默认实现（基于关键词）
   * 子类可以覆盖实现更复杂的分析逻辑
   */
  async analyzeIntention(text: string, rules: IntentionRules): Promise<IntentionAnalysis> {
    const lowerText = text.toLowerCase();
    
    let score = 50; // 基础分
    let level: IntentionLevel = 'medium';
    const tags: string[] = [];
    const keyInfo: IntentionAnalysis['keyInfo'] = {};
    
    // 检查高意向关键词
    for (const keyword of rules.high || []) {
      if (lowerText.includes(keyword.toLowerCase())) {
        score += 20;
        tags.push(keyword);
        level = 'high';
      }
    }
    
    // 检查中意向关键词
    for (const keyword of rules.medium || []) {
      if (lowerText.includes(keyword.toLowerCase())) {
        score += 10;
        if (level !== 'high') level = 'medium';
      }
    }
    
    // 检查低意向关键词
    for (const keyword of rules.low || []) {
      if (lowerText.includes(keyword.toLowerCase())) {
        score -= 20;
        tags.push(keyword);
        if (level === 'high') level = 'medium';
        else level = 'low';
      }
    }
    
    // 提取关键信息
    const nameMatch = text.match(/我叫([^，。！？,\s]{2,4})/);
    if (nameMatch) keyInfo.name = nameMatch[1];
    
    const companyMatch = text.match(/([^，。！？,\s]{2,10})公司/);
    if (companyMatch) keyInfo.company = companyMatch[1] + '公司';
    
    const budgetMatch = text.match(/预算[是为]?(\d+[万百千]+)/);
    if (budgetMatch) keyInfo.budget = budgetMatch[1];
    
    const timelineMatch = text.match(/(\d+[天周月年])内?/);
    if (timelineMatch) keyInfo.timeline = timelineMatch[1];
    
    // 提取异议
    const objections = ['太贵', '不需要', '没兴趣', '再考虑', '没时间'];
    for (const obj of objections) {
      if (lowerText.includes(obj)) {
        keyInfo.objection = obj;
        break;
      }
    }
    
    return {
      level: score >= 70 ? 'high' : score >= 50 ? 'medium' : score >= 30 ? 'low' : 'none',
      score: Math.max(0, Math.min(100, score)),
      tags,
      summary: this.generateIntentionSummary(level, keyInfo),
      keyInfo,
    };
  }
  
  /** 生成意向摘要 */
  protected generateIntentionSummary(level: IntentionLevel, keyInfo: IntentionAnalysis['keyInfo']): string {
    const levelText = {
      high: '高意向',
      medium: '中意向',
      low: '低意向',
      none: '无意向',
    }[level];
    
    const parts: string[] = [levelText];
    
    if (keyInfo.name) parts.push(`客户姓名：${keyInfo.name}`);
    if (keyInfo.company) parts.push(`公司：${keyInfo.company}`);
    if (keyInfo.budget) parts.push(`预算：${keyInfo.budget}`);
    if (keyInfo.need) parts.push(`需求：${keyInfo.need}`);
    if (keyInfo.objection) parts.push(`异议：${keyInfo.objection}`);
    
    return parts.join('，');
  }
  
  /** 创建 ProviderStatus 辅助方法 */
  protected createStatus(overrides?: Partial<ProviderStatus>): ProviderStatus {
    return {
      asr: 'unknown',
      tts: 'unknown',
      llm: 'unknown',
      call: 'unknown',
      ...overrides,
    };
  }
}

/** 默认意向判断规则 */
export const DEFAULT_INTENTION_RULES: IntentionRules = {
  high: [
    '很感兴趣', '想了解一下', '怎么购买', '多少钱', '能便宜吗',
    '想订购', '什么时候可以开始', '我想买', '可以签约吗',
    '有没有优惠', '性价比怎么样', '效果怎么样',
  ],
  medium: [
    '先看看', '有需要联系', '发资料给我', '加个微信',
    '再考虑一下', '和领导商量', '对比一下',
  ],
  low: [
    '不需要', '没兴趣', '不用了', '不要打扰', '已经买了',
    '没预算', '太贵了', '不需要推销', '拉黑',
  ],
};

/** 默认系统提示词 */
export const DEFAULT_SYSTEM_PROMPT = `你是一个专业的电话销售机器人。你的任务是：
1. 友好地与客户沟通，了解他们的需求
2. 介绍产品或服务的优势
3. 回答客户的问题
4. 判断客户的购买意向

注意事项：
- 保持专业、友好的语气
- 不要过于急切地推销
- 尊重客户的意愿
- 如果客户明确表示不需要，礼貌结束对话
- 控制每次回复在50字以内`;

/** 默认开场白 */
export const DEFAULT_GREETING = '您好，我是XX公司的智能客服，打扰您几分钟可以吗？';