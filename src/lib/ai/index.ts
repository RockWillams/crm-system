// 豆包 AI 服务（简化版）
export interface IntentionAnalysis {
  intentionLevel: 'high' | 'medium' | 'low' | 'none';
  intentionScore: number;
  intentionTags: string[];
  intentionSummary: string;
  keyInfo: {
    name?: string;
    company?: string;
    need?: string;
    budget?: string;
    timeline?: string;
  };
}

// 分析对话意向
export async function analyzeIntention(
  transcript: string,
  intentionRules: {
    high: string[];
    medium: string[];
    low: string[];
  }
): Promise<IntentionAnalysis> {
  // 简化版：基于关键词匹配
  const lowerTranscript = transcript.toLowerCase();
  
  const highKeywords = intentionRules.high || [];
  const mediumKeywords = intentionRules.medium || [];
  const lowKeywords = intentionRules.low || [];
  
  let score = 0;
  let level: 'high' | 'medium' | 'low' | 'none' = 'none';
  
  // 检查高意向关键词
  for (const keyword of highKeywords) {
    if (lowerTranscript.includes(keyword.toLowerCase())) {
      score += 30;
      level = 'high';
    }
  }
  
  // 检查中意向关键词
  for (const keyword of mediumKeywords) {
    if (lowerTranscript.includes(keyword.toLowerCase())) {
      score += 20;
      if (level === 'none') level = 'medium';
    }
  }
  
  // 检查低意向关键词
  for (const keyword of lowKeywords) {
    if (lowerTranscript.includes(keyword.toLowerCase())) {
      score -= 20;
      level = 'low';
    }
  }
  
  return {
    intentionLevel: level,
    intentionScore: Math.max(0, Math.min(100, score)),
    intentionTags: [],
    intentionSummary: `客户意向度：${level === 'high' ? '高' : level === 'medium' ? '中' : level === 'low' ? '低' : '未评估'}`,
    keyInfo: {},
  };
}

// 生成对话响应
export async function generateResponse(
  userInput: string,
  context: {
    greeting?: string;
    questions?: any[];
    productInfo?: any;
  }
): Promise<string> {
  // 简化版：返回固定响应
  return '好的，请问还有什么需要了解的吗？';
}