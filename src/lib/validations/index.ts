// 验证规则
import { z } from 'zod';

// 客户验证
export const customerSchema = z.object({
  name: z.string().min(1, '请输入客户姓名').max(100),
  phone: z.string().regex(/^1[3-9]\d{9}$/, '请输入正确的手机号'),
  company: z.string().max(200).optional(),
  source: z.enum(['import', 'call', 'wechat', 'manual']).default('manual'),
  intentionLevel: z.enum(['high', 'medium', 'low', 'none']).optional(),
  status: z.enum(['new', 'calling', 'interested', 'wechat_added', 'closed']).default('new'),
  province: z.string().max(50).optional(),
  city: z.string().max(50).optional(),
  address: z.string().max(500).optional(),
  industry: z.string().max(100).optional(),
  notes: z.string().optional(),
  ownerId: z.string().uuid().optional(),
});

export type CustomerInput = z.infer<typeof customerSchema>;

// 批量导入验证
export const importCustomerSchema = z.object({
  name: z.string().min(1, '姓名不能为空'),
  phone: z.string().regex(/^1[3-9]\d{9}$/, '手机号格式错误'),
  company: z.string().optional(),
  province: z.string().optional(),
  city: z.string().optional(),
  industry: z.string().optional(),
});

export type ImportCustomerInput = z.infer<typeof importCustomerSchema>;

// 外呼任务验证
export const callTaskSchema = z.object({
  name: z.string().min(1, '请输入任务名称').max(200),
  description: z.string().optional(),
  scriptId: z.string().uuid().optional(),
  callerNumbers: z.array(z.string()).min(1, '请选择外呼号码'),
  maxConcurrent: z.number().min(1).max(100).default(5),
  retryTimes: z.number().min(0).max(10).default(3),
  retryInterval: z.number().min(1).max(1440).default(30),
  allowedTimes: z.array(z.object({
    start: z.string().regex(/^\d{2}:\d{2}$/),
    end: z.string().regex(/^\d{2}:\d{2}$/),
  })).optional(),
  scheduledStart: z.date().optional(),
  scheduledEnd: z.date().optional(),
  customerIds: z.array(z.string().uuid()).min(1, '请选择要外呼的客户'),
});

export type CallTaskInput = z.infer<typeof callTaskSchema>;

// 对话脚本验证
export const conversationScriptSchema = z.object({
  name: z.string().min(1, '请输入脚本名称').max(200),
  description: z.string().optional(),
  greeting: z.string().min(1, '请输入开场白'),
  questions: z.array(z.object({
    id: z.string(),
    text: z.string(),
    type: z.enum(['single', 'multiple', 'open']),
    options: z.array(z.string()).optional(),
    nextQuestionId: z.string().optional(),
  })).optional(),
  productInfo: z.object({
    name: z.string(),
    features: z.array(z.string()),
    advantages: z.array(z.string()),
  }).optional(),
  intentionRules: z.object({
    high: z.array(z.string()),
    medium: z.array(z.string()),
    low: z.array(z.string()),
  }),
  closing: z.object({
    interested: z.string(),
    notInterested: z.string(),
  }).optional(),
});

export type ConversationScriptInput = z.infer<typeof conversationScriptSchema>;

// RPA任务验证
export const rpaTaskSchema = z.object({
  name: z.string().min(1, '请输入任务名称').max(200),
  taskType: z.enum(['add_wechat']).default('add_wechat'),
  filterRules: z.object({
    intentionLevel: z.array(z.string()).optional(),
    status: z.array(z.string()).optional(),
    callStatus: z.array(z.string()).optional(),
    minCallDate: z.string().optional(),
    maxCallDate: z.string().optional(),
  }).optional(),
  wechatAccountId: z.string().uuid().min(1, '请选择微信账号'),
  greetingTemplate: z.string().max(500).optional(),
  greetingTemplates: z.array(z.string()).optional(),
  maxRetry: z.number().min(0).max(10).default(3),
  intervalSeconds: z.number().min(5).max(300).default(30),
  isScheduled: z.boolean().default(false),
  scheduledTime: z.date().optional(),
});

export type RpaTaskInput = z.infer<typeof rpaTaskSchema>;

// 跟进记录验证
export const followUpSchema = z.object({
  customerId: z.string().uuid(),
  type: z.enum(['call', 'wechat', 'note']),
  content: z.string().optional(),
  nextAction: z.string().max(200).optional(),
  nextTime: z.date().optional(),
});

export type FollowUpInput = z.infer<typeof followUpSchema>;

// 用户登录验证
export const loginSchema = z.object({
  username: z.string().min(1, '请输入用户名'),
  password: z.string().min(6, '密码至少6位'),
});

export type LoginInput = z.infer<typeof loginSchema>;

// 用户创建验证
export const userSchema = z.object({
  username: z.string().min(3, '用户名至少3位').max(50),
  password: z.string().min(6, '密码至少6位'),
  realName: z.string().max(50).optional(),
  phone: z.string().regex(/^1[3-9]\d{9}$/).optional(),
  email: z.string().email().optional(),
  status: z.number().min(0).max(1).default(1),
});

export type UserInput = z.infer<typeof userSchema>;

// 微信账号验证
export const wechatAccountSchema = z.object({
  name: z.string().min(1, '请输入账号名称').max(100),
  phone: z.string().optional(),
  dailyLimit: z.number().min(1).max(200).default(50),
  intervalMin: z.number().min(10).max(120).default(30),
});

export type WechatAccountInput = z.infer<typeof wechatAccountSchema>;