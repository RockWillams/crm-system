# 实时 AI 语音客服系统 - 技术方案

> 版本：v1.0
> 日期：2026-03-13
> 作者：贾维斯

## 一、系统架构

```
┌─────────────────────────────────────────────────────────────┐
│                      CRM 系统前端                            │
├─────────────────────────────────────────────────────────────┤
│  外呼任务管理 │ 语音服务商配置 │ 对话监控 │ 话术管理         │
└─────────────────────────────────────────────────────────────┘
                            ↓ API
┌─────────────────────────────────────────────────────────────┐
│                   Next.js API Routes                         │
├─────────────────────────────────────────────────────────────┤
│  /api/voice/config       - 语音服务商配置管理                │
│  /api/voice/task         - 外呼任务管理                      │
│  /api/voice/dialog       - 实时语音对话 (WebSocket)          │
│  /api/webhooks/voice     - 语音服务回调                      │
│  /api/voice/test         - 测试语音服务连接                  │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                   语音服务商适配层                           │
├─────────────────────────────────────────────────────────────┤
│  🌋 火山引擎适配器          │  ☁️ 阿里云适配器               │
│  - ASR WebSocket 流式识别   │  - ASR WebSocket 流式识别      │
│  - TTS WebSocket 流式合成   │  - TTS WebSocket 流式合成      │
│  - 豆包 LLM API 对话生成    │  - 通义千问 API 对话生成       │
│  - 云通信外呼 API           │  - 云呼叫中心外呼 API          │
└─────────────────────────────────────────────────────────────┘
```

## 二、核心功能

### 2.1 语音服务商配置

| 配置项 | 火山引擎 | 阿里云 |
|--------|---------|--------|
| **ASR** | AppID, Cluster, AccessKey | AppKey, AccessKeyID |
| **TTS** | AppID, Cluster, Voice | AppKey, Voice |
| **LLM** | Endpoint, Model (豆包) | Endpoint, Model (通义千问) |
| **外呼** | CallAppID, CallNumber | InstanceID, CallNumber |

### 2.2 实时语音对话流程

```
┌─────────┐     ┌─────────┐     ┌─────────┐     ┌─────────┐
│  外呼   │ ──→ │  ASR   │ ──→ │  LLM   │ ──→ │  TTS   │
│  接通   │     │  识别   │     │  对话   │     │  合成   │
└─────────┘     └─────────┘     └─────────┘     └─────────┘
     ↑                                              │
     └──────────────── 循环对话 ────────────────────┘
```

### 2.3 对话管理

```typescript
interface VoiceDialogSession {
  sessionId: string;          // 会话ID
  callId: string;             // 通话ID
  provider: 'volcano' | 'aliyun';  // 服务商
  status: 'idle' | 'listening' | 'thinking' | 'speaking';
  history: DialogMessage[];   // 对话历史
  script: ScriptContext;      // 话术上下文
  customer: CustomerInfo;     // 客户信息
  intention: IntentionLevel;  // 意向度
  createdAt: Date;
  updatedAt: Date;
}
```

## 三、API 接口设计

### 3.1 语音服务商配置

```typescript
// GET /api/voice/config
// 获取当前配置

// POST /api/voice/config
// 更新配置
{
  provider: 'volcano' | 'aliyun';
  config: {
    // 火山引擎或阿里云的配置
  };
}

// POST /api/voice/test
// 测试连接
{
  provider: 'volcano' | 'aliyun';
  testType: 'asr' | 'tts' | 'llm' | 'call';
}
```

### 3.2 外呼任务

```typescript
// POST /api/voice/task
// 创建外呼任务
{
  name: string;
  customers: string[];      // 客户ID列表
  scriptId: string;         // 话术ID
  callerNumber: string;     // 外呼号码
  provider: 'volcano' | 'aliyun';
  maxConcurrent: number;
}

// GET /api/voice/task/:id
// 获取任务状态

// POST /api/voice/task/:id/start
// 启动任务

// POST /api/voice/task/:id/stop
// 停止任务
```

### 3.3 实时语音对话 (WebSocket)

```typescript
// WebSocket /api/voice/dialog

// 客户端 → 服务端
{
  type: 'start' | 'audio' | 'text' | 'stop';
  sessionId?: string;
  audio?: string;          // Base64 音频
  text?: string;           // 文本输入
}

// 服务端 → 客户端
{
  type: 'session' | 'asr' | 'chat' | 'tts' | 'error' | 'end';
  sessionId?: string;
  text?: string;           // ASR/Chat 文本
  audio?: string;          // TTS 音频 (Base64)
  intention?: string;      // 意向度
}
```

## 四、数据库设计

### 4.1 语音服务商配置表

```sql
CREATE TABLE voice_providers (
  id UUID PRIMARY KEY,
  name VARCHAR(50) NOT NULL,           -- volcano | aliyun
  display_name VARCHAR(100),
  config JSONB NOT NULL,               -- 配置详情
  is_active BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### 4.2 语音对话会话表

```sql
CREATE TABLE voice_dialog_sessions (
  id UUID PRIMARY KEY,
  call_id UUID REFERENCES call_records(id),
  provider VARCHAR(50) NOT NULL,
  status VARCHAR(20) NOT NULL,
  history JSONB DEFAULT '[]',
  intention VARCHAR(20),
  intention_score DECIMAL(3,2),
  key_info JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  ended_at TIMESTAMP
);
```

## 五、前端界面

### 5.1 设置页面 - 语音服务商配置

- 卡片式选择服务商（火山引擎 / 阿里云）
- 配置表单（ASR/TTS/LLM/外呼）
- 测试连接按钮
- 状态指示器

### 5.2 外呼任务创建

- 新增"语音服务商"选择
- 显示服务商状态和可用性

### 5.3 对话监控页面

- 实时对话状态
- 对话文本展示
- 意向度实时分析
- 手动干预（转人工）

## 六、依赖安装

```bash
# WebSocket 支持
pnpm add ws @types/ws

# 加密相关
pnpm add crypto-js

# 无需额外依赖 - 使用原生 fetch 和 WebSocket
```

## 七、文件结构

```
src/
├── lib/
│   └── voice/
│       ├── index.ts              # 导出入口
│       ├── types.ts              # 类型定义
│       ├── engine.ts             # 语音引擎接口
│       ├── volcano-engine.ts     # 火山引擎实现
│       ├── aliyun-engine.ts      # 阿里云实现
│       ├── dialog-manager.ts     # 对话管理
│       └── config.ts             # 配置管理
├── app/
│   └── api/
│       └── voice/
│           ├── config/route.ts   # 配置管理 API
│           ├── task/route.ts     # 任务管理 API
│           ├── dialog/route.ts   # 对话 WebSocket
│           └── test/route.ts     # 测试连接 API
└── app/(dashboard)/
    └── settings/
        └── voice/page.tsx        # 语音配置页面
```

## 八、实施计划

| 阶段 | 内容 | 预计时间 |
|------|------|----------|
| Phase 1 | 类型定义和接口设计 | 0.5d |
| Phase 2 | 火山引擎适配器实现 | 1d |
| Phase 3 | 阿里云适配器实现 | 1d |
| Phase 4 | API Routes 实现 | 1d |
| Phase 5 | 前端配置页面 | 1d |
| Phase 6 | 外呼任务集成 | 1d |
| Phase 7 | 测试和调试 | 1d |
| **合计** | | **6.5d** |

---

*文档版本：v1.0*
*最后更新：2026-03-13*