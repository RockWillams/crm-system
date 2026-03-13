# 智能CRM客户管理系统 - 技术方案 v2.0

> 更新时间：2026-03-06
> 版本说明：基于最新需求调整，移除手机端功能

---

## 一、系统概述

### 1.1 核心价值
打造一个**自动语音外呼找客户的闭环系统**，实现从潜在客户触达、意向筛选、微信添加到持续跟进的全流程自动化。

### 1.2 功能模块总览

```
┌─────────────────────────────────────────────────────────────────┐
│                    CRM客户管理系统（Web端）                       │
├─────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │  客户管理     │  │  通话记录     │  │  跟进管理     │          │
│  │  ·导入导出    │  │  ·语音+文字   │  │  ·意向标记    │          │
│  │  ·分类筛选    │  │  ·通话详情    │  │  ·跟进计划    │          │
│  │  ·客户详情    │  │  ·录音回放    │  │  ·回访提醒    │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│                          ↓ 意向数据流 ↓                         │
├─────────────────────────────────────────────────────────────────┤
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              智能语音外呼系统                               │  │
│  │  ·电话网关接入 → 豆包机器人语音对话 → 意向判断              │  │
│  │  ·产品介绍 ·需求询问 ·意向记录                            │  │
│  └──────────────────────────────────────────────────────────┘  │
│                          ↓ 高意向客户 ↓                         │
├─────────────────────────────────────────────────────────────────┤
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              RPA自动化工具（Web端）                        │  │
│  │  ·意向识别 ·自动加微信 ·添加结果同步                       │  │
│  └──────────────────────────────────────────────────────────┘  │
│                          ↓ 微信好友 ↓                           │
├─────────────────────────────────────────────────────────────────┤
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              回访管理系统                                  │  │
│  │  ·根据接通情况/意向/近期想法选择性回访                      │  │
│  │  ·持续跟进闭环                                            │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 二、功能模块详细设计

### 2.1 CRM客户管理系统（Web端）

#### 核心功能

| 功能模块 | 功能点 | 说明 |
|---------|--------|------|
| **客户管理** | 导入导出 | 支持Excel/CSV批量导入导出 |
| | 分类筛选 | 按意向度、来源、状态等维度筛选 |
| | 客户详情 | 查看客户完整档案和交互历史 |
| **通话记录** | 语音记录 | 存储通话录音文件 |
| | 文字记录 | ASR转录的对话文字 |
| | 通话详情 | 时长、意向标签、摘要 |
| **跟进管理** | 意向标记 | 高/中/低意向分类 |
| | 跟进计划 | 设置回访时间和策略 |
| | 数据看板 | 统计转化率、接通率等 |

#### 数据结构

```javascript
// 客户表
Customer {
  id: String,
  name: String,
  phone: String,
  source: String,           // 来源：导入/外呼/微信
  intention_level: Enum,     // 意向度：high/medium/low/none
  status: Enum,             // 状态：new/calling/interested/wechat_added/closed
  tags: [String],           // 标签
  created_at: Date,
  updated_at: Date
}

// 通话记录表
CallRecord {
  id: String,
  customer_id: String,
  call_type: Enum,          // outgoing/incoming
  duration: Number,
  status: Enum,             // connected/no_answer/busy/rejected
  recording_url: String,    // 录音文件地址
  transcript: String,       // ASR转录文字
  intention_summary: String, // AI生成意向摘要
  intention_tags: [String], // 意向标签
  created_at: Date
}

// 跟进记录表
FollowUp {
  id: String,
  customer_id: String,
  type: Enum,               // call/wechat/note
  content: String,
  next_action: String,
  next_time: Date,
  created_at: Date
}
```

---

### 2.2 智能语音外呼系统

#### 架构设计

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│   CRM系统    │───→│  电话网关    │───→│  客户电话    │
│  (触发外呼)  │    │  (VoIP/SIP) │    │             │
└─────────────┘    └─────────────┘    └─────────────┘
                          │
                          ↓ 双向语音流
                   ┌─────────────┐
                   │  豆包机器人  │
                   │  (语音对话)  │
                   └─────────────┘
                          │
                          ↓ 意向数据
                   ┌─────────────┐
                   │   CRM系统    │
                   │ (存储记录)   │
                   └─────────────┘
```

#### 通话流程

```
1. CRM选择客户 → 发起外呼
2. 电话网关接通客户
3. 豆包机器人接管对话
   - 自我介绍（可选：询问是否方便）
   - 询问需求/产品意向
   - 介绍产品基本情况
   - 收集关键信息
   - 判断意向程度
4. 通话结束 → 生成记录
   - 录音文件存储
   - ASR转录文字
   - AI提取意向标签
   - 自动分类客户
```

#### 豆包机器人对话设计

```javascript
// 对话脚本示例
const conversationFlow = {
  greeting: "您好，我是XX公司的智能客服，打扰您几分钟可以吗？",
  
  probes: [
    "请问您目前有XX方面的需求吗？",
    "您对XX产品了解吗？",
    "方便了解一下我们的产品优势吗？"
  ],
  
  product_intro: "我们的产品主要有以下优势...",
  
  information_collection: {
    "请问您的预算范围大概是多少？",
    "您希望什么时候开始使用？",
    "方便加个微信详细沟通吗？"
  },
  
  intention_signals: {
    high: ["很感兴趣", "想了解更多", "可以加微信"],
    medium: ["先看看", "有需要联系", "发资料看看"],
    low: ["不需要", "没兴趣", "已经有供应商"]
  },
  
  closing: {
    interested: "感谢您的耐心，我们会尽快安排专人与您联系，再见！",
    not_interested: "好的，打扰了，祝您生活愉快，再见！"
  }
}
```

#### 电话网关技术选型

| 方案 | 优点 | 缺点 | 适用场景 |
|------|------|------|----------|
| **云通讯平台** | 快速接入、稳定性高、按量计费 | 成本较高 | 快速上线 |
| （容联云/阿里云） | | | |
| **自建网关** | 成本可控、可定制 | 技术门槛高、运维成本 | 大规模使用 |
| **SIP中继** | 灵活、可对接传统电话 | 需要硬件投入 | 企业已有设备 |

**推荐方案：云通讯平台（快速启动）→ 自建网关（规模后）**

---

### 2.3 RPA自动化工具（Web端）

#### 功能设计

```
┌────────────────────────────────────────────────────────┐
│                   RPA自动化工具                          │
├────────────────────────────────────────────────────────┤
│  输入：高意向客户列表                                    │
│  ├── 已接通电话                                         │
│  ├── 意向标签：高/中                                    │
│  └── 未添加微信                                         │
├────────────────────────────────────────────────────────┤
│  执行：                                                 │
│  ├── 自动打开微信网页版                                  │
│  ├── 搜索客户手机号                                     │
│  ├── 发送好友申请（可配置话术）                          │
│  └── 记录添加结果                                       │
├────────────────────────────────────────────────────────┤
│  输出：                                                 │
│  ├── 添加成功 → 同步到CRM                               │
│  ├── 添加失败 → 标记原因                                │
│  └── 执行日志 → 存档                                    │
└────────────────────────────────────────────────────────┘
```

#### 技术实现

**方案一：浏览器自动化（推荐）**
```javascript
// 使用 Puppeteer/Playwright
const { chromium } = require('playwright');

async function addWechatContact(phone, greeting) {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  
  // 1. 登录微信网页版（需扫码）
  await page.goto('https://wx.qq.com');
  await waitForLogin(page);
  
  // 2. 搜索联系人
  await page.click('[data-testid="search-input"]');
  await page.fill('[data-testid="search-input"]', phone);
  
  // 3. 发送好友申请
  if (await page.isVisible('[data-testid="add-friend"]')) {
    await page.click('[data-testid="add-friend"]');
    await page.fill('[data-testid="greeting"]', greeting);
    await page.click('[data-testid="confirm"]');
    return { success: true };
  }
  
  return { success: false, reason: 'User not found' };
}
```

**方案二：企业微信API**
- 适用场景：企业微信用户
- 优势：官方API，稳定可靠
- 限制：需要企业认证，客户需为企业微信用户

**方案三：第三方工具集成**
- 集成现成的微信自动化工具
- 如：WeChatBot、WeChaty等开源方案
- 需评估稳定性和合规风险

#### RPA工作流配置

```yaml
# rpa-config.yaml
workflow:
  name: "自动加微信"
  trigger:
    type: "scheduled"  # 定时触发
    cron: "0 9,14,19 * * *"  # 每天9点、14点、19点
    # 或 type: "webhook"  # CRM触发
  
  filter:
    intention_level: ["high", "medium"]
    status: "interested"
    wechat_status: "not_added"
    call_status: "connected"
  
  action:
    type: "add_wechat"
    greeting: "您好，我是XX公司的{客服名}，之前跟您通过电话，加个微信方便沟通~"
    max_retry: 3
  
  callback:
    success: "crm://update-status?wechat_added=true"
    fail: "crm://log-error"
```

---

### 2.4 回访管理系统

#### 回访策略

```javascript
// 回访规则引擎
const followUpRules = [
  {
    name: "高意向未添加微信",
    condition: {
      intention_level: "high",
      wechat_status: "not_added",
      last_call_days: { ">=": 3 }
    },
    action: {
      type: "call",
      priority: 1
    }
  },
  {
    name: "中等意向首次回访",
    condition: {
      intention_level: "medium",
      call_count: 1,
      last_call_days: { ">=": 7 }
    },
    action: {
      type: "call",
      priority: 2
    }
  },
  {
    name: "未接通重试",
    condition: {
      call_status: "no_answer",
      call_count: { "<": 3 },
      last_call_days: { ">=": 2 }
    },
    action: {
      type: "call",
      priority: 3
    }
  }
];
```

#### 回访流程

```
每日自动任务：
┌─────────────────────────────────────────────┐
│ 1. 扫描符合条件的客户                         │
│    ↓                                        │
│ 2. 按优先级排序生成回访列表                   │
│    ↓                                        │
│ 3. 批量发起外呼（可配置并发数）               │
│    ↓                                        │
│ 4. 豆包机器人对话 → 更新客户状态              │
│    ↓                                        │
│ 5. 生成回访报告                              │
└─────────────────────────────────────────────┘
```

---

## 三、技术架构

### 3.1 整体架构图

```
┌─────────────────────────────────────────────────────────────────────┐
│                          客户端（Web）                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐              │
│  │  CRM界面     │  │  RPA控制台   │  │  数据看板    │              │
│  │  (React)    │  │  (React)     │  │  (ECharts)   │              │
│  └──────────────┘  └──────────────┘  └──────────────┘              │
└────────────────────────────┬────────────────────────────────────────┘
                             │ HTTPS/WebSocket
┌────────────────────────────┴────────────────────────────────────────┐
│                        后端服务层                                    │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐              │
│  │  API服务     │  │  WebSocket   │  │  定时任务     │              │
│  │  (NestJS)   │  │  (实时通信)   │  │  (Bull/MQ)  │              │
│  └──────────────┘  └──────────────┘  └──────────────┘              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐              │
│  │  通话服务    │  │  RPA服务     │  │  AI服务      │              │
│  │  (外呼管理)  │  │  (自动化)    │  │  (意向分析)  │              │
│  └──────────────┘  └──────────────┘  └──────────────┘              │
└────────────────────────────┬────────────────────────────────────────┘
                             │
┌────────────────────────────┴────────────────────────────────────────┐
│                        数据存储层                                    │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐              │
│  │  PostgreSQL  │  │  Redis       │  │  对象存储    │              │
│  │  (业务数据)  │  │  (缓存/队列)  │  │  (录音文件)  │              │
│  └──────────────┘  └──────────────┘  └──────────────┘              │
└─────────────────────────────────────────────────────────────────────┘
                             │
┌────────────────────────────┴────────────────────────────────────────┐
│                        外部服务                                      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐              │
│  │  电话网关    │  │  豆包AI      │  │  微信        │              │
│  │  (云通讯)    │  │  (语音对话)  │  │  (网页版)    │              │
│  └──────────────┘  └──────────────┘  └──────────────┘              │
└─────────────────────────────────────────────────────────────────────┘
```

### 3.2 技术栈选型

| 层级 | 技术 | 说明 |
|------|------|------|
| **前端** | React 18 + TypeScript | 现代化前端框架 |
| | Ant Design Pro | 企业级UI组件库 |
| | React Query | 数据请求管理 |
| | ECharts | 数据可视化 |
| **后端** | NestJS | 企业级Node.js框架 |
| | TypeORM | 数据库ORM |
| | Bull + Redis | 任务队列 |
| | Socket.io | 实时通信 |
| **数据库** | PostgreSQL | 主数据库 |
| | Redis | 缓存/队列/会话 |
| | MinIO/OSS | 录音文件存储 |
| **AI服务** | 豆包API | 语音对话机器人 |
| | 阿里云ASR | 语音转文字 |
| **电话** | 容联云/阿里云 | 电话网关 |
| **RPA** | Playwright | 浏览器自动化 |

### 3.3 API设计概览

```yaml
# 核心API端点
/api/v1:
  # 客户管理
  GET    /customers              # 客户列表
  POST   /customers/import       # 导入客户
  GET    /customers/{id}         # 客户详情
  PUT    /customers/{id}         # 更新客户
  DELETE /customers/{id}         # 删除客户
  GET    /customers/export       # 导出客户
  
  # 通话管理
  GET    /calls                  # 通话列表
  GET    /calls/{id}             # 通话详情
  POST   /calls/outbound         # 发起外呼
  GET    /calls/{id}/recording   # 获取录音
  GET    /calls/{id}/transcript  # 获取转录
  
  # RPA管理
  GET    /rpa/tasks              # RPA任务列表
  POST   /rpa/tasks              # 创建RPA任务
  GET    /rpa/tasks/{id}         # 任务详情
  POST   /rpa/tasks/{id}/stop    # 停止任务
  GET    /rpa/logs               # 执行日志
  
  # 回访管理
  GET    /follow-ups             # 回访列表
  POST   /follow-ups             # 创建回访计划
  GET    /follow-ups/today       # 今日待回访
  PUT    /follow-ups/{id}        # 更新回访
  
  # 数据统计
  GET    /stats/overview         # 总览数据
  GET    /stats/calls            # 通话统计
  GET    /stats/conversion       # 转化统计
  
# WebSocket事件
ws://server/calls:
  - call:started      # 通话开始
  - call:ended        # 通话结束
  - transcript:chunk  # 实时转录片段
  - intention:update  # 意向更新
```

---

## 四、数据库设计

### 4.1 ER图

```
┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│  Customer   │       │  CallRecord │       │  FollowUp   │
├─────────────┤       ├─────────────┤       ├─────────────┤
│ id          │←──┐   │ id          │   ┌──→│ id          │
│ name        │   │   │ customer_id │───┘   │ customer_id │───┐
│ phone       │   │   │ call_type   │       │ type        │   │
│ source      │   │   │ duration    │       │ content     │   │
│ intention   │   │   │ status      │       │ next_time   │   │
│ status      │   │   │ recording   │       └─────────────┘   │
│ tags        │   │   │ transcript  │                         │
│ created_at  │   │   │ intention   │       ┌─────────────┐   │
│ updated_at  │   │   │ created_at  │       │  WechatAdd  │   │
└─────────────┘   │   └─────────────┘       ├─────────────┤   │
                  │                         │ id          │   │
                  │   ┌─────────────┐       │ customer_id │───┘
                  │   │  RPATask    │       │ status      │
                  │   ├─────────────┤       │ added_at    │
                  └───│ customer_id │       │ error_msg   │
                      │ task_type   │       └─────────────┘
                      │ status      │
                      │ result      │
                      │ created_at  │
                      └─────────────┘
```

### 4.2 核心表结构

```sql
-- 客户表
CREATE TABLE customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100),
  phone VARCHAR(20) UNIQUE NOT NULL,
  company VARCHAR(200),
  source VARCHAR(50),  -- import/call/wechat
  intention_level VARCHAR(20),  -- high/medium/low/none
  status VARCHAR(50) DEFAULT 'new',  -- new/calling/interested/wechat_added/closed
  tags TEXT[],
  notes TEXT,
  last_call_at TIMESTAMP,
  call_count INT DEFAULT 0,
  wechat_added BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 通话记录表
CREATE TABLE call_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID REFERENCES customers(id),
  call_type VARCHAR(20),  -- outgoing/incoming
  phone VARCHAR(20),
  duration INT,  -- 秒
  status VARCHAR(20),  -- connected/no_answer/busy/rejected
  recording_url TEXT,
  transcript TEXT,
  intention_summary TEXT,
  intention_tags TEXT[],
  ai_analysis JSONB,  -- AI分析的详细信息
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 跟进记录表
CREATE TABLE follow_ups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID REFERENCES customers(id),
  type VARCHAR(20),  -- call/wechat/note
  content TEXT,
  next_action VARCHAR(200),
  next_time TIMESTAMP,
  completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- RPA任务表
CREATE TABLE rpa_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_type VARCHAR(50),  -- add_wechat
  customer_ids UUID[],
  config JSONB,
  status VARCHAR(20),  -- pending/running/completed/failed
  progress INT DEFAULT 0,
  total INT DEFAULT 0,
  result JSONB,
  error_message TEXT,
  started_at TIMESTAMP,
  completed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 微信添加记录表
CREATE TABLE wechat_adds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID REFERENCES customers(id),
  rpa_task_id UUID REFERENCES rpa_tasks(id),
  phone VARCHAR(20),
  status VARCHAR(20),  -- pending/success/failed/already_exists
  error_message TEXT,
  added_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 五、核心业务流程

### 5.1 完整闭环流程

```
┌─────────────────────────────────────────────────────────────────┐
│                      客户获取闭环流程                            │
└─────────────────────────────────────────────────────────────────┘

第1步：客户导入
┌─────────────┐
│ Excel导入   │ → 批量导入客户号码到CRM
└─────────────┘
        ↓
第2步：自动外呼
┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│ 选择客户    │ → │ 电话网关    │ → │ 豆包机器人   │
│ 批量/单个   │    │ 发起呼叫    │    │ 对话沟通    │
└─────────────┘    └─────────────┘    └─────────────┘
                                              ↓
第3步：意向判断
┌─────────────────────────────────────────────────────────────┐
│ AI分析对话内容 → 提取意向标签 → 自动分类客户                  │
│ 高意向：想了解、有需求、愿意加微信                           │
│ 中意向：先看看、有需要联系                                   │
│ 低意向：不需要、没兴趣                                       │
│ 未接通：记录状态，稍后重试                                   │
└─────────────────────────────────────────────────────────────┘
        ↓
第4步：RPA加微信（高意向客户）
┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│ 筛选高意向  │ → │ RPA自动    │ → │ 同步结果    │
│ 未加微信    │    │ 添加微信    │    │ 到CRM       │
└─────────────┘    └─────────────┘    └─────────────┘
        ↓
第5步：持续跟进
┌─────────────────────────────────────────────────────────────┐
│ 根据客户情况（接通率、意向、上次通话）制定回访计划             │
│ 定时/触发式回访 → 豆包机器人对话 → 更新状态                  │
│ 循环优化，持续触达                                           │
└─────────────────────────────────────────────────────────────┘
```

### 5.2 数据流转图

```
客户号码 ──导入──→ CRM数据库
                      │
                      ↓
               外呼任务队列
                      │
        ┌─────────────┼─────────────┐
        ↓             ↓             ↓
    电话网关      电话网关      电话网关
        │             │             │
        └─────────────┼─────────────┘
                      ↓
                  豆包AI对话
                      │
        ┌─────────────┼─────────────┐
        ↓             ↓             ↓
    录音存储      ASR转录      AI分析
        │             │             │
        └─────────────┼─────────────┘
                      ↓
               通话记录入库
                      │
        ┌─────────────┼─────────────┐
        ↓             ↓             ↓
    高意向客户    中意向客户    其他客户
        │             │
        ↓             └──→ 回访队列
    RPA加微信
        │
        ↓
    结果同步
        │
        ↓
    微信好友
```

---

## 六、部署方案

### 6.1 服务器需求

| 组件 | 配置 | 数量 | 说明 |
|------|------|------|------|
| **Web服务器** | 4C8G | 1 | 前端+API |
| **任务服务器** | 4C8G | 1 | RPA+定时任务 |
| **数据库** | 4C16G | 1 | PostgreSQL |
| **Redis** | 2C4G | 1 | 缓存+队列 |

### 6.2 部署架构

```
┌─────────────────────────────────────────────────────────────────┐
│                         Nginx (负载均衡+SSL)                     │
└────────────────────────────┬────────────────────────────────────┘
                             │
        ┌────────────────────┼────────────────────┐
        ↓                    ↓                    ↓
┌───────────────┐   ┌───────────────┐   ┌───────────────┐
│  Web前端      │   │  API服务      │   │  WebSocket    │
│  (静态资源)   │   │  (NestJS)    │   │  (Socket.io)  │
└───────────────┘   └───────────────┘   └───────────────┘
                             │
        ┌────────────────────┼────────────────────┐
        ↓                    ↓                    ↓
┌───────────────┐   ┌───────────────┐   ┌───────────────┐
│  PostgreSQL   │   │  Redis        │   │  对象存储      │
│  (主数据库)   │   │  (缓存/队列)  │   │  (录音文件)    │
└───────────────┘   └───────────────┘   └───────────────┘
```

### 6.3 开发阶段部署

```yaml
# docker-compose.yml (开发环境)
version: '3.8'
services:
  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    environment:
      - API_URL=http://api:3001
      
  api:
    build: ./backend
    ports:
      - "3001:3001"
    environment:
      - DATABASE_URL=postgres://user:pass@db:5432/crm
      - REDIS_URL=redis://redis:6379
    depends_on:
      - db
      - redis
      
  rpa-worker:
    build: ./rpa-worker
    environment:
      - API_URL=http://api:3001
      - REDIS_URL=redis://redis:6379
    depends_on:
      - redis
      
  db:
    image: postgres:15
    environment:
      POSTGRES_DB: crm
      POSTGRES_USER: user
      POSTGRES_PASSWORD: pass
    volumes:
      - pgdata:/var/lib/postgresql/data
      
  redis:
    image: redis:7-alpine
    volumes:
      - redisdata:/data

volumes:
  pgdata:
  redisdata:
```

---

## 七、开发计划

### 7.1 里程碑规划

```
Phase 1: 基础CRM (2周)
├── 客户管理CRUD
├── 导入导出功能
├── 分类筛选
└── 基础UI框架

Phase 2: 通话系统 (3周)
├── 电话网关集成
├── 豆包AI对接
├── 通话记录管理
├── 录音+转录
└── 意向分析

Phase 3: RPA工具 (2周)
├── RPA框架搭建
├── 微信自动化
├── 任务调度
└── 结果同步

Phase 4: 回访系统 (1周)
├── 回访规则引擎
├── 定时任务
└── 数据看板

Phase 5: 优化完善 (1周)
├── 性能优化
├── 错误处理
├── 日志监控
└── 文档完善
```

### 7.2 团队配置建议

| 角色 | 人数 | 职责 |
|------|------|------|
| 后端开发 | 1-2 | API、数据库、业务逻辑 |
| 前端开发 | 1 | Web界面 |
| AI工程师 | 1 | 豆包对接、意向分析 |
| 测试 | 1 | 功能测试、性能测试 |
| 产品经理 | 1 | 需求管理、协调 |

---

## 八、风险与对策

| 风险 | 影响 | 对策 |
|------|------|------|
| 电话网关稳定性 | 高 | 多供应商备份、自动切换 |
| 微信RPA被封 | 高 | 控制频率、模拟人工、多号轮换 |
| 豆包API限制 | 中 | 请求限流、队列缓冲 |
| 客户数据安全 | 高 | 数据加密、权限控制、审计日志 |
| 录音存储成本 | 中 | 压缩存储、定期清理、分级存储 |

---

## 九、成本估算

### 9.1 开发成本

| 项目 | 人月 | 备注 |
|------|------|------|
| 前端开发 | 1.5 | React界面 |
| 后端开发 | 3 | API+业务逻辑 |
| AI集成 | 1.5 | 豆包+意向分析 |
| RPA开发 | 1 | 微信自动化 |
| 测试 | 1 | 功能+性能 |
| **合计** | **8人月** | |

### 9.2 运营成本（月）

| 项目 | 金额 | 备注 |
|------|------|------|
| 云服务器 | ¥2000-5000 | 根据规模调整 |
| 数据库 | ¥500-1000 | 托管或自建 |
| 电话网关 | 按量计费 | 约¥0.1-0.3/分钟 |
| 豆包AI | 按量计费 | 约¥0.01-0.05/次 |
| 存储费用 | ¥200-500 | 录音文件 |
| **预估** | **¥3000-7000/月** | +通话费用 |

---

## 十、总结

本系统实现了一个**自动语音外呼找客户的完整闭环**：

1. **CRM系统**：客户数据管理、通话记录查看、跟进管理
2. **智能外呼**：电话网关+豆包机器人，自动介绍产品、判断意向
3. **RPA加微信**：自动识别高意向客户，自动添加微信
4. **持续跟进**：根据客户情况智能回访，循环触达

**核心优势**：
- 全流程自动化，减少人工干预
- AI驱动意向判断，精准筛选客户
- 闭环设计，持续优化转化
- 模块化架构，易于扩展

**下一步**：
1. 确认电话网关服务商
2. 对接豆包AI接口
3. 确认微信RPA技术方案
4. 开始Phase 1开发