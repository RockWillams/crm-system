# 智能CRM客户管理系统 - 数据库设计文档

> 版本：v3.0
> 更新时间：2026-03-06
> 数据库：Supabase (PostgreSQL 15+)
> ORM：Drizzle ORM 0.45.1

---

## 一、数据库概览

### 1.1 表清单

| 序号 | 表名 | 中文名 | 说明 |
|------|------|--------|------|
| 1 | users | 用户表 | 系统用户 |
| 2 | roles | 角色表 | 角色定义 |
| 3 | permissions | 权限表 | 权限定义 |
| 4 | role_permissions | 角色权限关联表 | 角色-权限多对多 |
| 5 | user_roles | 用户角色关联表 | 用户-角色多对多 |
| 6 | customers | 客户表 | 客户主表 |
| 7 | customer_tags | 客户标签表 | 标签定义 |
| 8 | customer_tag_relations | 客户标签关联表 | 客户-标签多对多 |
| 9 | call_records | 通话记录表 | 外呼/呼入记录 |
| 10 | call_tasks | 外呼任务表 | 批量外呼任务 |
| 11 | call_task_items | 外呼任务明细表 | 任务中的客户项 |
| 12 | conversation_scripts | 对话脚本表 | 豆包机器人脚本 |
| 13 | follow_ups | 跟进记录表 | 客户跟进历史 |
| 14 | rpa_tasks | RPA任务表 | RPA任务主表 |
| 15 | rpa_task_items | RPA任务明细表 | RPA执行明细 |
| 16 | wechat_accounts | 微信账号表 | RPA使用的微信账号 |
| 17 | operation_logs | 操作日志表 | 用户操作审计 |
| 18 | system_configs | 系统配置表 | 全局配置参数 |

### 1.2 ER图

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              用户权限体系                                     │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│   ┌─────────┐     ┌─────────────┐     ┌─────────────┐                      │
│   │  users  │────→│ user_roles  │←────│   roles     │                      │
│   └─────────┘     └─────────────┘     └─────────────┘                      │
│                                             │                                │
│                                             ↓                                │
│                                    ┌─────────────────┐                      │
│                                    │role_permissions │                      │
│                                    └─────────────────┘                      │
│                                             │                                │
│                                             ↓                                │
│                                    ┌─────────────┐                          │
│                                    │permissions  │                          │
│                                    └─────────────┘                          │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│                              客户管理体系                                     │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│   ┌───────────┐     ┌────────────────────┐     ┌──────────────┐            │
│   │ customers │────→│customer_tag_relations│←────│customer_tags│            │
│   └───────────┘     └────────────────────┘     └──────────────┘            │
│         │                                                                    │
│         │                                                                    │
│         ↓                                                                    │
│   ┌───────────┐     ┌─────────────┐                                        │
│   │follow_ups │     │call_records │                                        │
│   └───────────┘     └─────────────┘                                        │
│                           │                                                  │
│                           ↓                                                  │
│                    ┌─────────────┐     ┌──────────────┐                     │
│                    │call_task_items│←────│ call_tasks  │                     │
│                    └─────────────┘     └──────────────┘                     │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│                              RPA自动化体系                                    │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│   ┌──────────────┐     ┌────────────────┐     ┌──────────────┐             │
│   │wechat_accounts│     │   rpa_tasks    │     │rpa_task_items│             │
│   └──────────────┘     └────────────────┘     └──────────────┘             │
│                              │                     │                         │
│                              └─────────────────────┘                         │
│                                      │                                        │
│                                      ↓                                        │
│                              ┌───────────────┐                               │
│                              │   customers   │                               │
│                              └───────────────┘                               │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 二、表结构详细设计

### 2.1 用户权限表

#### users（用户表）

```sql
CREATE TABLE users (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username        VARCHAR(50) NOT NULL UNIQUE,
  password        VARCHAR(255) NOT NULL,  -- bcrypt加密
  real_name       VARCHAR(50),
  phone           VARCHAR(20),
  email           VARCHAR(100),
  avatar          VARCHAR(500),
  status          SMALLINT DEFAULT 1,      -- 1:启用 0:禁用
  last_login_at   TIMESTAMP,
  last_login_ip   VARCHAR(50),
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deleted_at      TIMESTAMP               -- 软删除
);

COMMENT ON TABLE users IS '用户表';
COMMENT ON COLUMN users.id IS '用户ID';
COMMENT ON COLUMN users.username IS '用户名';
COMMENT ON COLUMN users.password IS '密码(bcrypt加密)';
COMMENT ON COLUMN users.real_name IS '真实姓名';
COMMENT ON COLUMN users.status IS '状态:1启用,0禁用';

-- 索引
CREATE INDEX idx_users_username ON users(username) WHERE deleted_at IS NULL;
CREATE INDEX idx_users_status ON users(status) WHERE deleted_at IS NULL;
```

#### roles（角色表）

```sql
CREATE TABLE roles (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        VARCHAR(50) NOT NULL UNIQUE,   -- 角色标识:admin,manager,operator
  display_name VARCHAR(100) NOT NULL,         -- 显示名称:管理员,经理,操作员
  description VARCHAR(500),
  sort_order  INT DEFAULT 0,
  status      SMALLINT DEFAULT 1,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE roles IS '角色表';

-- 初始数据
INSERT INTO roles (name, display_name, description, sort_order) VALUES
('admin', '系统管理员', '拥有所有权限', 1),
('manager', '客户经理', '管理客户和查看报表', 2),
('operator', '操作员', '执行外呼和管理客户', 3);
```

#### permissions（权限表）

```sql
CREATE TABLE permissions (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        VARCHAR(100) NOT NULL UNIQUE,  -- 权限标识
  display_name VARCHAR(100) NOT NULL,
  module      VARCHAR(50),                    -- 所属模块
  type        VARCHAR(20),                    -- menu:菜单 button:按钮 api:接口
  parent_id   UUID,
  path        VARCHAR(200),                   -- 路由路径
  icon        VARCHAR(50),
  sort_order  INT DEFAULT 0,
  status      SMALLINT DEFAULT 1,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE permissions IS '权限表';

-- 初始权限数据
INSERT INTO permissions (name, display_name, module, type, sort_order) VALUES
-- 客户管理模块
('customer:view', '查看客户', 'customer', 'api', 1),
('customer:create', '新增客户', 'customer', 'api', 2),
('customer:edit', '编辑客户', 'customer', 'api', 3),
('customer:delete', '删除客户', 'customer', 'api', 4),
('customer:import', '导入客户', 'customer', 'api', 5),
('customer:export', '导出客户', 'customer', 'api', 6),
-- 通话管理模块
('call:view', '查看通话', 'call', 'api', 10),
('call:outbound', '发起外呼', 'call', 'api', 11),
('call:recording', '录音播放', 'call', 'api', 12),
-- RPA模块
('rpa:view', '查看RPA任务', 'rpa', 'api', 20),
('rpa:create', '创建RPA任务', 'rpa', 'api', 21),
('rpa:execute', '执行RPA任务', 'rpa', 'api', 22),
-- 统计模块
('stats:view', '查看统计', 'stats', 'api', 30),
-- 系统管理模块
('system:user', '用户管理', 'system', 'api', 40),
('system:role', '角色管理', 'system', 'api', 41),
('system:config', '系统配置', 'system', 'api', 42);
```

#### role_permissions（角色权限关联表）

```sql
CREATE TABLE role_permissions (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  role_id       UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  permission_id UUID NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(role_id, permission_id)
);

COMMENT ON TABLE role_permissions IS '角色权限关联表';

-- 管理员拥有所有权限
INSERT INTO role_permissions (role_id, permission_id)
SELECT '管理员角色ID', id FROM permissions;
```

#### user_roles（用户角色关联表）

```sql
CREATE TABLE user_roles (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role_id     UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, role_id)
);

COMMENT ON TABLE user_roles IS '用户角色关联表';
```

---

### 2.2 客户管理表

#### customers（客户表）

```sql
CREATE TABLE customers (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name              VARCHAR(100),
  phone             VARCHAR(20) NOT NULL,
  company           VARCHAR(200),
  source            VARCHAR(50) DEFAULT 'import',  -- import/call/wechat/manual
  intention_level   VARCHAR(20),                    -- high/medium/low/none
  status            VARCHAR(50) DEFAULT 'new',      -- new/calling/interested/wechat_added/closed
  wechat_id         VARCHAR(100),
  wechat_added      BOOLEAN DEFAULT FALSE,
  wechat_added_at   TIMESTAMP,
  province          VARCHAR(50),
  city              VARCHAR(50),
  address           VARCHAR(500),
  industry          VARCHAR(100),
  notes             TEXT,
  last_call_at      TIMESTAMP,
  last_call_status  VARCHAR(20),
  call_count        INT DEFAULT 0,
  follow_up_at      TIMESTAMP,
  owner_id          UUID REFERENCES users(id),      -- 负责人
  created_by        UUID REFERENCES users(id),
  created_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deleted_at        TIMESTAMP
);

COMMENT ON TABLE customers IS '客户表';
COMMENT ON COLUMN customers.source IS '来源:import导入,call外呼,wechat微信,manual手动';
COMMENT ON COLUMN customers.intention_level IS '意向度:high高,medium中,low低,none无';
COMMENT ON COLUMN customers.status IS '状态:new新建,calling通话中,interested有意向,wechat_added已加微信,closed已关闭';

-- 索引
CREATE INDEX idx_customers_phone ON customers(phone) WHERE deleted_at IS NULL;
CREATE INDEX idx_customers_intention ON customers(intention_level) WHERE deleted_at IS NULL;
CREATE INDEX idx_customers_status ON customers(status) WHERE deleted_at IS NULL;
CREATE INDEX idx_customers_owner ON customers(owner_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_customers_created ON customers(created_at DESC);
CREATE INDEX idx_customers_source ON customers(source) WHERE deleted_at IS NULL;

-- 全文搜索索引
CREATE INDEX idx_customers_name_search ON customers USING gin(to_tsvector('simple', name));
```

#### customer_tags（客户标签表）

```sql
CREATE TABLE customer_tags (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        VARCHAR(50) NOT NULL,
  color       VARCHAR(20) DEFAULT '#1890ff',   -- 标签颜色
  description VARCHAR(200),
  sort_order  INT DEFAULT 0,
  usage_count INT DEFAULT 0,                    -- 使用次数
  created_by  UUID REFERENCES users(id),
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE customer_tags IS '客户标签表';

-- 初始标签
INSERT INTO customer_tags (name, color, description, sort_order) VALUES
('VIP客户', '#gold', '高价值客户', 1),
('重点跟进', '#f5222d', '需要重点跟进', 2),
('意向强烈', '#52c41a', '购买意向强', 3),
('价格敏感', '#faad14', '对价格比较敏感', 4),
('决策者', '#722ed1', '是决策层', 5);
```

#### customer_tag_relations（客户标签关联表）

```sql
CREATE TABLE customer_tag_relations (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  tag_id      UUID NOT NULL REFERENCES customer_tags(id) ON DELETE CASCADE,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(customer_id, tag_id)
);

COMMENT ON TABLE customer_tag_relations IS '客户标签关联表';

-- 索引
CREATE INDEX idx_ctr_customer ON customer_tag_relations(customer_id);
CREATE INDEX idx_ctr_tag ON customer_tag_relations(tag_id);
```

---

### 2.3 通话管理表

#### call_records（通话记录表）

```sql
CREATE TABLE call_records (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id       UUID REFERENCES customers(id),
  customer_phone    VARCHAR(20) NOT NULL,
  call_type         VARCHAR(20) NOT NULL,        -- outgoing/incoming
  call_task_id      UUID,                         -- 关联外呼任务
  call_task_item_id UUID,                         -- 关联任务明细
  
  -- 通话基本信息
  caller_number     VARCHAR(20),                  -- 主叫号码
  callee_number     VARCHAR(20),                  -- 被叫号码
  start_time        TIMESTAMP,                    -- 开始时间
  end_time          TIMESTAMP,                    -- 结束时间
  duration          INT DEFAULT 0,                -- 时长(秒)
  ring_duration     INT DEFAULT 0,                -- 振铃时长(秒)
  status            VARCHAR(20),                  -- connected/no_answer/busy/rejected/failed
  hangup_cause      VARCHAR(50),                  -- 挂断原因
  
  -- 录音信息
  recording_url     VARCHAR(500),                 -- 录音文件URL
  recording_duration INT,                         -- 录音时长
  
  -- ASR转录
  transcript        TEXT,                         -- 转录文字
  transcript_status VARCHAR(20),                  -- pending/processing/completed/failed
  
  -- AI分析
  intention_level   VARCHAR(20),                  -- AI判断意向度
  intention_score   DECIMAL(5,2),                 -- 意向分数 0-100
  intention_tags    TEXT[],                       -- 意向标签
  intention_summary TEXT,                         -- 意向摘要
  key_info          JSONB,                        -- 提取的关键信息
  ai_analysis       JSONB,                        -- 完整AI分析结果
  
  -- 机器人对话
  is_robot_call     BOOLEAN DEFAULT TRUE,         -- 是否机器人通话
  robot_script_id   UUID,                         -- 使用的对话脚本
  conversation_turns INT DEFAULT 0,               -- 对话轮次
  
  -- 人工标注
  manual_intention  VARCHAR(20),                  -- 人工标注意向
  manual_tags       TEXT[],                       -- 人工标注标签
  notes             TEXT,                         -- 备注
  
  created_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE call_records IS '通话记录表';
COMMENT ON COLUMN call_records.call_type IS '通话类型:outgoing外呼,incoming呼入';
COMMENT ON COLUMN call_records.status IS '状态:connected已接通,no_answer未接,busy占线,rejected拒接,failed失败';

-- 索引
CREATE INDEX idx_call_records_customer ON call_records(customer_id);
CREATE INDEX idx_call_records_phone ON call_records(customer_phone);
CREATE INDEX idx_call_records_time ON call_records(start_time DESC);
CREATE INDEX idx_call_records_status ON call_records(status);
CREATE INDEX idx_call_records_intention ON call_records(intention_level);
CREATE INDEX idx_call_records_task ON call_records(call_task_id);
```

#### call_tasks（外呼任务表）

```sql
CREATE TABLE call_tasks (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name            VARCHAR(200) NOT NULL,
  description     TEXT,
  
  -- 任务配置
  script_id       UUID REFERENCES conversation_scripts(id),  -- 对话脚本
  caller_numbers  TEXT[],           -- 外呼号码池
  max_concurrent  INT DEFAULT 5,    -- 最大并发数
  retry_times     INT DEFAULT 3,    -- 重试次数
  retry_interval  INT DEFAULT 30,   -- 重试间隔(分钟)
  
  -- 时间配置
  allowed_times   JSONB,            -- 允许外呼时段 [{"start":"09:00","end":"12:00"},...]
  scheduled_start TIMESTAMP,        -- 计划开始时间
  scheduled_end   TIMESTAMP,        -- 计划结束时间
  actual_start    TIMESTAMP,        -- 实际开始时间
  actual_end      TIMESTAMP,        -- 实际结束时间
  
  -- 任务状态
  status          VARCHAR(20) DEFAULT 'pending',  -- pending/running/paused/completed/cancelled
  progress        INT DEFAULT 0,                  -- 当前进度
  total_count     INT DEFAULT 0,                  -- 总数量
  
  -- 统计数据
  connected_count INT DEFAULT 0,      -- 接通数
  no_answer_count INT DEFAULT 0,      -- 未接数
  busy_count      INT DEFAULT 0,      -- 占线数
  failed_count    INT DEFAULT 0,      -- 失败数
  high_intention_count INT DEFAULT 0, -- 高意向数
  
  created_by      UUID REFERENCES users(id),
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE call_tasks IS '外呼任务表';
COMMENT ON COLUMN call_tasks.status IS '状态:pending待执行,running执行中,paused已暂停,completed已完成,cancelled已取消';

-- 索引
CREATE INDEX idx_call_tasks_status ON call_tasks(status);
CREATE INDEX idx_call_tasks_created ON call_tasks(created_at DESC);
```

#### call_task_items（外呼任务明细表）

```sql
CREATE TABLE call_task_items (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id         UUID NOT NULL REFERENCES call_tasks(id) ON DELETE CASCADE,
  customer_id     UUID REFERENCES customers(id),
  customer_phone  VARCHAR(20) NOT NULL,
  customer_name   VARCHAR(100),
  
  -- 执行状态
  status          VARCHAR(20) DEFAULT 'pending',  -- pending/calling/connected/failed/completed
  call_record_id  UUID REFERENCES call_records(id),
  
  -- 重试信息
  retry_count     INT DEFAULT 0,
  last_call_at    TIMESTAMP,
  last_call_status VARCHAR(20),
  next_call_at    TIMESTAMP,
  
  -- 结果
  intention_level VARCHAR(20),
  result_note     TEXT,
  
  sort_order      INT DEFAULT 0,       -- 执行顺序
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE call_task_items IS '外呼任务明细表';

-- 索引
CREATE INDEX idx_cti_task ON call_task_items(task_id);
CREATE INDEX idx_cti_status ON call_task_items(status);
CREATE INDEX idx_cti_customer ON call_task_items(customer_id);
```

#### conversation_scripts（对话脚本表）

```sql
CREATE TABLE conversation_scripts (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        VARCHAR(200) NOT NULL,
  description TEXT,
  
  -- 脚本配置
  greeting    TEXT,              -- 开场白
  questions   JSONB,             -- 问题列表
  product_info JSONB,            -- 产品信息
  responses   JSONB,             -- 预设回复
  closing     JSONB,             -- 结束语配置
  
  -- 意向判断规则
  intention_rules JSONB,         -- 意向判断规则
  
  -- 状态
  status      VARCHAR(20) DEFAULT 'draft',  -- draft/published/archived
  is_default  BOOLEAN DEFAULT FALSE,
  
  created_by  UUID REFERENCES users(id),
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE conversation_scripts IS '对话脚本表';

-- 示例脚本
INSERT INTO conversation_scripts (name, greeting, questions, intention_rules, status, is_default) VALUES
('默认销售脚本', 
 '您好，我是XX公司的智能客服，打扰您几分钟可以吗？',
 '[{"id":"q1","text":"请问您目前有XX方面的需求吗？","options":["有","没有","不确定"]}]',
 '{"high":["很感兴趣","想了解更多","可以加微信"],"medium":["先看看","有需要联系"],"low":["不需要","没兴趣"]}',
 'published', true);
```

---

### 2.4 RPA自动化表

#### rpa_tasks（RPA任务表）

```sql
CREATE TABLE rpa_tasks (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name            VARCHAR(200) NOT NULL,
  task_type       VARCHAR(50) DEFAULT 'add_wechat',  -- add_wechat/...
  
  -- 筛选条件
  filter_rules    JSONB,            -- 筛选规则
  customer_ids    UUID[],           -- 指定客户ID列表
  
  -- 执行配置
  wechat_account_id UUID REFERENCES wechat_accounts(id),
  greeting_template VARCHAR(500),    -- 好友申请话术模板
  greeting_templates TEXT[],         -- 多个话术随机选择
  max_retry       INT DEFAULT 3,
  interval_seconds INT DEFAULT 30,  -- 每次添加间隔
  
  -- 定时配置
  is_scheduled    BOOLEAN DEFAULT FALSE,
  scheduled_time  TIMESTAMP,
  cron_expression VARCHAR(100),
  
  -- 状态
  status          VARCHAR(20) DEFAULT 'pending',  -- pending/running/paused/completed/failed/cancelled
  progress        INT DEFAULT 0,
  total_count     INT DEFAULT 0,
  
  -- 统计
  success_count   INT DEFAULT 0,
  fail_count      INT DEFAULT 0,
  skip_count      INT DEFAULT 0,
  
  -- 执行时间
  started_at      TIMESTAMP,
  completed_at    TIMESTAMP,
  
  created_by      UUID REFERENCES users(id),
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE rpa_tasks IS 'RPA任务表';
COMMENT ON COLUMN rpa_tasks.task_type IS '任务类型:add_wechat加微信';
COMMENT ON COLUMN rpa_tasks.status IS '状态:pending待执行,running执行中,paused已暂停,completed已完成,failed失败,cancelled已取消';

-- 索引
CREATE INDEX idx_rpa_tasks_status ON rpa_tasks(status);
CREATE INDEX idx_rpa_tasks_type ON rpa_tasks(task_type);
CREATE INDEX idx_rpa_tasks_created ON rpa_tasks(created_at DESC);
```

#### rpa_task_items（RPA任务明细表）

```sql
CREATE TABLE rpa_task_items (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id         UUID NOT NULL REFERENCES rpa_tasks(id) ON DELETE CASCADE,
  customer_id     UUID REFERENCES customers(id),
  customer_phone  VARCHAR(20) NOT NULL,
  customer_name   VARCHAR(100),
  
  -- 执行状态
  status          VARCHAR(20) DEFAULT 'pending',  -- pending/running/success/failed/skipped
  wechat_account_id UUID REFERENCES wechat_accounts(id),
  
  -- 执行信息
  started_at      TIMESTAMP,
  completed_at    TIMESTAMP,
  retry_count     INT DEFAULT 0,
  
  -- 结果
  result_code     VARCHAR(50),        -- success/user_not_found/already_exists/rate_limit/...
  result_message  TEXT,               -- 详细结果信息
  wechat_id       VARCHAR(100),       -- 添加成功后的微信ID
  
  -- 日志
  execution_log   TEXT,               -- 执行过程日志
  
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE rpa_task_items IS 'RPA任务明细表';
COMMENT ON COLUMN rpa_task_items.status IS '状态:pending待执行,running执行中,success成功,failed失败,skipped跳过';
COMMENT ON COLUMN rpa_task_items.result_code IS '结果码:success成功,user_not_found用户不存在,already_exists已是好友,rate_limit频率限制,account_blocked账号受限';

-- 索引
CREATE INDEX idx_rti_task ON rpa_task_items(task_id);
CREATE INDEX idx_rti_status ON rpa_task_items(status);
CREATE INDEX idx_rti_customer ON rpa_task_items(customer_id);
```

#### wechat_accounts（微信账号表）

```sql
CREATE TABLE wechat_accounts (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name            VARCHAR(100) NOT NULL,      -- 账号名称/备注
  phone           VARCHAR(20),                -- 绑定手机号
  
  -- 登录状态
  login_status    VARCHAR(20) DEFAULT 'offline',  -- offline/qr_ready/logged_in/expired/blocked
  qr_code_url     VARCHAR(500),               -- 登录二维码URL
  logged_in_at    TIMESTAMP,                  -- 登录时间
  expired_at      TIMESTAMP,                  -- 过期时间
  
  -- 使用统计
  total_added     INT DEFAULT 0,              -- 总添加数
  today_added     INT DEFAULT 0,              -- 今日添加数
  last_used_at    TIMESTAMP,
  
  -- 频率控制
  daily_limit     INT DEFAULT 50,             -- 每日添加上限
  interval_min    INT DEFAULT 30,             -- 最小间隔(秒)
  
  -- 状态
  status          VARCHAR(20) DEFAULT 'active',  -- active/disabled/blocked
  
  created_by      UUID REFERENCES users(id),
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE wechat_accounts IS '微信账号表';
COMMENT ON COLUMN wechat_accounts.login_status IS '登录状态:offline离线,qr_ready二维码就绪,logged_in已登录,expired已过期,blocked被封';

-- 索引
CREATE INDEX idx_wechat_accounts_status ON wechat_accounts(status);
CREATE INDEX idx_wechat_accounts_login ON wechat_accounts(login_status);
```

---

### 2.5 跟进管理表

#### follow_ups（跟进记录表）

```sql
CREATE TABLE follow_ups (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id     UUID NOT NULL REFERENCES customers(id),
  
  -- 跟进类型
  type            VARCHAR(20) NOT NULL,       -- call/wechat/note
  call_record_id  UUID REFERENCES call_records(id),
  
  -- 内容
  content         TEXT,                       -- 跟进内容
  next_action     VARCHAR(200),               -- 下一步行动
  next_time       TIMESTAMP,                  -- 下次跟进时间
  
  -- 状态
  status          VARCHAR(20) DEFAULT 'pending',  -- pending/completed/cancelled
  completed_at    TIMESTAMP,
  
  -- 结果
  result          VARCHAR(50),                -- 跟进结果
  result_note     TEXT,
  
  created_by      UUID REFERENCES users(id),
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE follow_ups IS '跟进记录表';
COMMENT ON COLUMN follow_ups.type IS '类型:call电话,wechat微信,note备注';
COMMENT ON COLUMN follow_ups.status IS '状态:pending待完成,completed已完成,cancelled已取消';

-- 索引
CREATE INDEX idx_follow_ups_customer ON follow_ups(customer_id);
CREATE INDEX idx_follow_ups_next_time ON follow_ups(next_time) WHERE status = 'pending';
CREATE INDEX idx_follow_ups_created ON follow_ups(created_at DESC);
```

---

### 2.6 系统管理表

#### operation_logs（操作日志表）

```sql
CREATE TABLE operation_logs (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID REFERENCES users(id),
  username      VARCHAR(50),
  
  -- 操作信息
  module        VARCHAR(50),              -- 模块
  action        VARCHAR(50),              -- 操作类型
  resource_type VARCHAR(50),              -- 资源类型
  resource_id   UUID,                     -- 资源ID
  description   TEXT,                     -- 操作描述
  
  -- 请求信息
  method        VARCHAR(10),              -- HTTP方法
  path          VARCHAR(500),             -- 请求路径
  params        JSONB,                    -- 请求参数
  body          JSONB,                    -- 请求体
  
  -- 响应信息
  status_code   INT,                      -- 响应状态码
  result        JSONB,                    -- 响应结果
  
  -- 环境信息
  ip            VARCHAR(50),
  user_agent    VARCHAR(500),
  
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE operation_logs IS '操作日志表';

-- 索引
CREATE INDEX idx_operation_logs_user ON operation_logs(user_id);
CREATE INDEX idx_operation_logs_module ON operation_logs(module);
CREATE INDEX idx_operation_logs_action ON operation_logs(action);
CREATE INDEX idx_operation_logs_created ON operation_logs(created_at DESC);

-- 分区表（按月分区，便于查询和归档）
-- CREATE TABLE operation_logs_202603 PARTITION OF operation_logs
--   FOR VALUES FROM ('2026-03-01') TO ('2026-04-01');
```

#### system_configs（系统配置表）

```sql
CREATE TABLE system_configs (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category    VARCHAR(50) NOT NULL,      -- 配置分类
  key         VARCHAR(100) NOT NULL,     -- 配置键
  value       TEXT,                      -- 配置值
  value_type  VARCHAR(20) DEFAULT 'string',  -- string/number/boolean/json
  description VARCHAR(500),
  is_public   BOOLEAN DEFAULT FALSE,     -- 是否公开给前端
  sort_order  INT DEFAULT 0,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(category, key)
);

COMMENT ON TABLE system_configs IS '系统配置表';

-- 初始配置
INSERT INTO system_configs (category, key, value, value_type, description) VALUES
-- 外呼配置
('call', 'max_concurrent', '10', 'number', '最大并发外呼数'),
('call', 'allowed_time_ranges', '[{"start":"09:00","end":"12:00"},{"start":"14:00","end":"18:00"}]', 'json', '允许外呼时段'),
('call', 'retry_times', '3', 'number', '未接通重试次数'),
('call', 'retry_interval', '30', 'number', '重试间隔(分钟)'),

-- RPA配置
('rpa', 'daily_limit_per_account', '50', 'number', '每个微信账号每日添加上限'),
('rpa', 'interval_seconds', '30', 'number', '添加好友间隔(秒)'),
('rpa', 'max_retry', '3', 'number', '失败重试次数'),

-- 意向判断配置
('intention', 'high_keywords', '很感兴趣,想了解更多,可以加微信', 'string', '高意向关键词'),
('intention', 'medium_keywords', '先看看,有需要联系,发资料', 'string', '中意向关键词'),
('intention', 'low_keywords', '不需要,没兴趣,已有供应商', 'string', '低意向关键词');
```

---

## 三、数据字典

### 3.1 客户来源（source）

| 值 | 说明 |
|------|------|
| import | Excel导入 |
| call | 外呼添加 |
| wechat | 微信添加 |
| manual | 手动录入 |

### 3.2 客户意向度（intention_level）

| 值 | 说明 | 颜色 |
|------|------|------|
| high | 高意向 | 红色 |
| medium | 中意向 | 橙色 |
| low | 低意向 | 黄色 |
| none | 无意向 | 灰色 |

### 3.3 客户状态（status）

| 值 | 说明 |
|------|------|
| new | 新客户 |
| calling | 通话中 |
| interested | 有意向 |
| wechat_added | 已加微信 |
| closed | 已关闭 |

### 3.4 通话状态（call_records.status）

| 值 | 说明 |
|------|------|
| connected | 已接通 |
| no_answer | 未接听 |
| busy | 占线 |
| rejected | 拒接 |
| failed | 呼叫失败 |

### 3.5 任务状态（call_tasks.status / rpa_tasks.status）

| 值 | 说明 |
|------|------|
| pending | 待执行 |
| running | 执行中 |
| paused | 已暂停 |
| completed | 已完成 |
| failed | 失败 |
| cancelled | 已取消 |

### 3.6 RPA执行结果码（rpa_task_items.result_code）

| 值 | 说明 |
|------|------|
| success | 添加成功 |
| user_not_found | 用户不存在 |
| already_exists | 已是好友 |
| rate_limit | 频率限制 |
| account_blocked | 账号受限 |
| qr_expired | 二维码过期 |
| network_error | 网络错误 |

---

## 四、索引策略

### 4.1 主要索引

```sql
-- 客户表核心索引
CREATE INDEX idx_customers_phone ON customers(phone) WHERE deleted_at IS NULL;
CREATE INDEX idx_customers_intention_status ON customers(intention_level, status) WHERE deleted_at IS NULL;
CREATE INDEX idx_customers_owner_status ON customers(owner_id, status) WHERE deleted_at IS NULL;

-- 通话记录表核心索引
CREATE INDEX idx_call_records_customer_time ON call_records(customer_id, start_time DESC);
CREATE INDEX idx_call_records_time_intention ON call_records(start_time DESC, intention_level);

-- 外呼任务表核心索引
CREATE INDEX idx_call_tasks_status_time ON call_tasks(status, scheduled_start);

-- RPA任务表核心索引
CREATE INDEX idx_rpa_tasks_status_time ON rpa_tasks(status, scheduled_time);

-- 跟进表核心索引
CREATE INDEX idx_follow_ups_next_time ON follow_ups(next_time) WHERE status = 'pending';
```

### 4.2 复合索引

```sql
-- 客户查询优化
CREATE INDEX idx_customers_search ON customers(intention_level, status, created_at DESC) 
  WHERE deleted_at IS NULL;

-- 通话记录查询优化
CREATE INDEX idx_call_records_search ON call_records(status, start_time DESC) 
  WHERE customer_id IS NOT NULL;
```

---

## 五、数据迁移

### 5.1 初始化脚本

```sql
-- 1. 创建扩展
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";  -- 模糊搜索

-- 2. 创建更新时间触发器函数
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 3. 为需要的表添加触发器
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_customers_updated_at BEFORE UPDATE ON customers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ... 其他表同理
```

### 5.2 种子数据

```sql
-- 1. 创建默认管理员
INSERT INTO users (username, password, real_name, status) VALUES
('admin', '$2b$10$...', '系统管理员', 1);

-- 2. 创建角色
INSERT INTO roles (name, display_name, sort_order) VALUES
('admin', '系统管理员', 1),
('manager', '客户经理', 2),
('operator', '操作员', 3);

-- 3. 分配管理员角色
INSERT INTO user_roles (user_id, role_id)
SELECT u.id, r.id FROM users u, roles r 
WHERE u.username = 'admin' AND r.name = 'admin';

-- 4. 创建默认对话脚本
INSERT INTO conversation_scripts (name, status, is_default) VALUES
('默认销售脚本', 'published', true);

-- 5. 创建系统配置
-- 见上文 system_configs 初始数据
```

---

## 六、性能优化建议

### 6.1 分表策略

| 表 | 策略 | 说明 |
|------|------|------|
| call_records | 按月分区 | 数据量大，按时间查询为主 |
| operation_logs | 按月分区 | 日志类数据，定期归档 |
| rpa_task_items | 按月分区 | 明细数据量大 |

### 6.2 缓存策略

| 数据 | 缓存位置 | TTL | 说明 |
|------|----------|-----|------|
| 用户权限 | Redis | 30min | 登录后缓存 |
| 系统配置 | Redis | 10min | 频繁读取 |
| 客户标签 | Redis | 5min | 列表缓存 |
| 统计数据 | Redis | 1h | 异步更新 |

### 6.3 归档策略

| 数据 | 保留时长 | 归档方式 |
|------|----------|----------|
| 通话录音 | 1年 | 冷存储 |
| 操作日志 | 6个月 | 归档表 |
| 已完成任务 | 3个月 | 归档表 |

---

## 七、备份恢复

### 7.1 备份策略

```bash
# 每日全量备份
pg_dump -Fc crm_db > /backup/crm_$(date +%Y%m%d).dump

# 每小时WAL归档
archive_command = 'cp %p /archive/%f'
```

### 7.2 恢复流程

```bash
# 恢复数据库
pg_restore -d crm_db /backup/crm_20260306.dump

# 时间点恢复
pg_restore -d crm_db --target-time '2026-03-06 12:00:00' /backup/crm_20260306.dump
```

---

*文档版本：v2.0*
*最后更新：2026-03-06*
*数据库版本：PostgreSQL 15+*