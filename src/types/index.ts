// 类型定义
export interface User {
  id: string;
  username: string;
  realName: string | null;
  phone: string | null;
  email: string | null;
  avatar: string | null;
  status: number;
  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Customer {
  id: string;
  name: string | null;
  phone: string;
  company: string | null;
  source: 'import' | 'call' | 'wechat' | 'manual';
  intentionLevel: 'high' | 'medium' | 'low' | 'none' | null;
  status: 'new' | 'calling' | 'interested' | 'wechat_added' | 'closed';
  wechatId: string | null;
  wechatAdded: boolean;
  wechatAddedAt: Date | null;
  province: string | null;
  city: string | null;
  address: string | null;
  industry: string | null;
  notes: string | null;
  lastCallAt: Date | null;
  lastCallStatus: string | null;
  callCount: number;
  followUpAt: Date | null;
  ownerId: string | null;
  createdBy: string | null;
  createdAt: Date;
  updatedAt: Date;
  tags?: CustomerTag[];
}

export interface CustomerTag {
  id: string;
  name: string;
  color: string;
  description: string | null;
  sortOrder: number;
  usageCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CallRecord {
  id: string;
  customerId: string | null;
  customerPhone: string;
  callType: 'outgoing' | 'incoming';
  callTaskId: string | null;
  callerNumber: string | null;
  calleeNumber: string | null;
  startTime: Date | null;
  endTime: Date | null;
  duration: number;
  status: 'connected' | 'no_answer' | 'busy' | 'rejected' | 'failed';
  recordingUrl: string | null;
  recordingDuration: number | null;
  transcript: string | null;
  transcriptStatus: 'pending' | 'processing' | 'completed' | 'failed' | null;
  intentionLevel: 'high' | 'medium' | 'low' | 'none' | null;
  intentionScore: number | null;
  intentionTags: string[] | null;
  intentionSummary: string | null;
  keyInfo: Record<string, unknown> | null;
  aiAnalysis: Record<string, unknown> | null;
  isRobotCall: boolean;
  robotScriptId: string | null;
  conversationTurns: number;
  manualIntention: 'high' | 'medium' | 'low' | 'none' | null;
  manualTags: string[] | null;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CallTask {
  id: string;
  name: string;
  description: string | null;
  scriptId: string | null;
  callerNumbers: string[];
  maxConcurrent: number;
  retryTimes: number;
  retryInterval: number;
  allowedTimes: Array<{ start: string; end: string }> | null;
  scheduledStart: Date | null;
  scheduledEnd: Date | null;
  actualStart: Date | null;
  actualEnd: Date | null;
  status: 'pending' | 'running' | 'paused' | 'completed' | 'cancelled';
  progress: number;
  totalCount: number;
  connectedCount: number;
  noAnswerCount: number;
  busyCount: number;
  failedCount: number;
  highIntentionCount: number;
  createdBy: string | null;
  createdAt: Date;
  updatedAt: Date;
  items?: CallTaskItem[];
  script?: ConversationScript;
}

export interface CallTaskItem {
  id: string;
  taskId: string;
  customerId: string | null;
  customerPhone: string;
  customerName: string | null;
  status: 'pending' | 'running' | 'paused' | 'completed' | 'cancelled';
  callRecordId: string | null;
  retryCount: number;
  lastCallAt: Date | null;
  lastCallStatus: string | null;
  nextCallAt: Date | null;
  intentionLevel: 'high' | 'medium' | 'low' | 'none' | null;
  resultNote: string | null;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ConversationScript {
  id: string;
  name: string;
  description: string | null;
  greeting: string | null;
  questions: Array<{
    id: string;
    text: string;
    type: 'single' | 'multiple' | 'open';
    options?: string[];
    nextQuestionId?: string;
  }> | null;
  productInfo: {
    name: string;
    features: string[];
    advantages: string[];
  } | null;
  responses: Record<string, string> | null;
  closing: {
    interested: string;
    notInterested: string;
  } | null;
  intentionRules: {
    high: string[];
    medium: string[];
    low: string[];
  } | null;
  status: 'draft' | 'published' | 'archived';
  isDefault: boolean;
  createdBy: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface RpaTask {
  id: string;
  name: string;
  taskType: 'add_wechat';
  filterRules: {
    intentionLevel?: string[];
    status?: string[];
    callStatus?: string[];
    minCallDate?: string;
    maxCallDate?: string;
  } | null;
  customerIds: string[] | null;
  wechatAccountId: string | null;
  greetingTemplate: string | null;
  greetingTemplates: string[] | null;
  maxRetry: number;
  intervalSeconds: number;
  isScheduled: boolean;
  scheduledTime: Date | null;
  cronExpression: string | null;
  status: 'pending' | 'running' | 'paused' | 'completed' | 'cancelled';
  progress: number;
  totalCount: number;
  successCount: number;
  failCount: number;
  skipCount: number;
  startedAt: Date | null;
  completedAt: Date | null;
  createdBy: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface FollowUp {
  id: string;
  customerId: string;
  type: 'call' | 'wechat' | 'note';
  callRecordId: string | null;
  content: string | null;
  nextAction: string | null;
  nextTime: Date | null;
  status: 'pending' | 'completed' | 'cancelled';
  completedAt: Date | null;
  result: string | null;
  resultNote: string | null;
  createdBy: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface WechatAccount {
  id: string;
  name: string;
  phone: string | null;
  loginStatus: 'offline' | 'qr_ready' | 'logged_in' | 'expired' | 'blocked';
  qrCodeUrl: string | null;
  loggedInAt: Date | null;
  expiredAt: Date | null;
  totalAdded: number;
  todayAdded: number;
  lastUsedAt: Date | null;
  dailyLimit: number;
  intervalMin: number;
  status: 'active' | 'disabled' | 'blocked';
  createdBy: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface SystemConfig {
  id: string;
  category: string;
  key: string;
  value: string | null;
  valueType: 'string' | 'number' | 'boolean' | 'json';
  description: string | null;
  isPublic: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

// API 响应类型
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// 分页参数
export interface PaginationParams {
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

// 分页响应
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}