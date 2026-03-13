// 电话网关配置 (DAG1000-16)

export const phoneGatewayConfig = {
  // 网关 API 地址
  apiUrl: process.env.PHONE_GATEWAY_API_URL || 'http://192.168.1.100',
  
  // API 密钥
  apiKey: process.env.PHONE_GATEWAY_API_KEY || '',
  
  // 回调地址
  callbackUrl: process.env.PHONE_GATEWAY_CALLBACK_URL || '',
  
  // 默认外呼号码
  defaultCallerNumber: process.env.PHONE_GATEWAY_DEFAULT_CALLER || '',
  
  // 最大并发数
  maxConcurrent: 8,
  
  // 超时设置
  timeout: {
    call: 30000,      // 呼叫超时 30秒
    answer: 60000,    // 应答超时 60秒
    hangup: 5000,     // 挂断超时 5秒
  },
  
  // 重试配置
  retry: {
    maxTimes: 3,
    interval: 30,     // 分钟
  },
};

// 网关状态枚举
export enum GatewayStatus {
  ONLINE = 'online',
  OFFLINE = 'offline',
  BUSY = 'busy',
  ERROR = 'error',
}

// 通话状态枚举
export enum CallStatus {
  DIALING = 'dialing',       // 拨号中
  RINGING = 'ringing',       // 振铃中
  CONNECTED = 'connected',   // 已接通
  HANGUP = 'hangup',         // 已挂断
  NO_ANSWER = 'no_answer',   // 未接听
  BUSY = 'busy',             // 占线
  FAILED = 'failed',         // 失败
}

// SIP 账号配置
export interface SipAccount {
  id: string;
  name: string;
  number: string;          // 外呼号码
  domain: string;          // SIP 域名
  username: string;        // SIP 用户名
  password: string;        // SIP 密码
  status: 'active' | 'inactive';
  maxChannels: number;     // 最大并发
  currentChannels: number; // 当前并发
}

// 外呼请求
export interface OutboundCallRequest {
  callerNumber: string;    // 主叫号码
  calleeNumber: string;    // 被叫号码
  callId: string;          // 通话ID
  timeout?: number;        // 超时时间
  record?: boolean;        // 是否录音
  callbackUrl?: string;    // 回调地址
}

// 外呼响应
export interface OutboundCallResponse {
  success: boolean;
  callId: string;
  status: CallStatus;
  message?: string;
}

// 通话回调事件
export interface CallCallbackEvent {
  callId: string;
  event: 'ringing' | 'answer' | 'hangup' | 'dtmf' | 'error';
  timestamp: string;
  caller?: string;
  callee?: string;
  duration?: number;
  hangupCause?: string;
  recordingUrl?: string;
  dtmf?: string;
}