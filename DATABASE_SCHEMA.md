# 智能CRM客户管理系统 - 数据库 Schema (Drizzle ORM)

> 版本：v3.0
> 更新时间：2026-03-06
> 数据库：Supabase (PostgreSQL)
> ORM：Drizzle ORM 0.45.1

---

## 一、Schema 文件结构

```
/src/db/schema
├── users.ts              # 用户表
├── roles.ts              # 角色表
├── permissions.ts        # 权限表
├── customers.ts          # 客户表
├── customer-tags.ts      # 客户标签表
├── call-records.ts       # 通话记录表
├── call-tasks.ts         # 外呼任务表
├── conversation-scripts.ts # 对话脚本表
├── rpa-tasks.ts          # RPA任务表
├── wechat-accounts.ts    # 微信账号表
├── follow-ups.ts         # 跟进记录表
├── operation-logs.ts     # 操作日志表
├── system-configs.ts     # 系统配置表
└── index.ts              # 导出所有 schema
```

---

## 二、用户权限 Schema

### /src/db/schema/users.ts

```typescript
import {
  pgTable,
  uuid,
  varchar,
  timestamp,
  smallint,
  boolean,
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { roles } from './roles';

export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  username: varchar('username', { length: 50 }).notNull().unique(),
  password: varchar('password', { length: 255 }).notNull(),
  realName: varchar('real_name', { length: 50 }),
  phone: varchar('phone', { length: 20 }),
  email: varchar('email', { length: 100 }),
  avatar: varchar('avatar', { length: 500 }),
  status: smallint('status').default(1).notNull(), // 1:启用 0:禁用
  lastLoginAt: timestamp('last_login_at'),
  lastLoginIp: varchar('last_login_ip', { length: 50 }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  deletedAt: timestamp('deleted_at'),
});

export const usersRelations = relations(users, ({ many }) => ({
  userRoles: many(userRoles),
}));

// 用户角色关联表
export const userRoles = pgTable('user_roles', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  roleId: uuid('role_id').notNull().references(() => roles.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const userRolesRelations = relations(userRoles, ({ one }) => ({
  user: one(users, {
    fields: [userRoles.userId],
    references: [users.id],
  }),
  role: one(roles, {
    fields: [userRoles.roleId],
    references: [roles.id],
  }),
}));

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
```

### /src/db/schema/roles.ts

```typescript
import {
  pgTable,
  uuid,
  varchar,
  integer,
  smallint,
  timestamp,
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { permissions } from './permissions';

export const roles = pgTable('roles', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 50 }).notNull().unique(),
  displayName: varchar('display_name', { length: 100 }).notNull(),
  description: varchar('description', { length: 500 }),
  sortOrder: integer('sort_order').default(0),
  status: smallint('status').default(1).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const rolesRelations = relations(roles, ({ many }) => ({
  userRoles: many(userRoles),
  rolePermissions: many(rolePermissions),
}));

// 角色权限关联表
export const rolePermissions = pgTable('role_permissions', {
  id: uuid('id').defaultRandom().primaryKey(),
  roleId: uuid('role_id').notNull().references(() => roles.id, { onDelete: 'cascade' }),
  permissionId: uuid('permission_id').notNull().references(() => permissions.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const rolePermissionsRelations = relations(rolePermissions, ({ one }) => ({
  role: one(roles, {
    fields: [rolePermissions.roleId],
    references: [roles.id],
  }),
  permission: one(permissions, {
    fields: [rolePermissions.permissionId],
    references: [permissions.id],
  }),
}));

export type Role = typeof roles.$inferSelect;
export type NewRole = typeof roles.$inferInsert;
```

### /src/db/schema/permissions.ts

```typescript
import {
  pgTable,
  uuid,
  varchar,
  integer,
  smallint,
  timestamp,
} from 'drizzle-orm/pg-core';

export const permissions = pgTable('permissions', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 100 }).notNull().unique(),
  displayName: varchar('display_name', { length: 100 }).notNull(),
  module: varchar('module', { length: 50 }),
  type: varchar('type', { length: 20 }), // menu/button/api
  parentId: uuid('parent_id'),
  path: varchar('path', { length: 200 }),
  icon: varchar('icon', { length: 50 }),
  sortOrder: integer('sort_order').default(0),
  status: smallint('status').default(1).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export type Permission = typeof permissions.$inferSelect;
export type NewPermission = typeof permissions.$inferInsert;
```

---

## 三、客户管理 Schema

### /src/db/schema/customers.ts

```typescript
import {
  pgTable,
  uuid,
  varchar,
  boolean,
  integer,
  text,
  timestamp,
  pgEnum,
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { users } from './users';

// 枚举定义
export const customerSourceEnum = pgEnum('customer_source', [
  'import',
  'call',
  'wechat',
  'manual',
]);

export const intentionLevelEnum = pgEnum('intention_level', [
  'high',
  'medium',
  'low',
  'none',
]);

export const customerStatusEnum = pgEnum('customer_status', [
  'new',
  'calling',
  'interested',
  'wechat_added',
  'closed',
]);

export const customers = pgTable('customers', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 100 }),
  phone: varchar('phone', { length: 20 }).notNull(),
  company: varchar('company', { length: 200 }),
  source: customerSourceEnum('source').default('import').notNull(),
  intentionLevel: intentionLevelEnum('intention_level'),
  status: customerStatusEnum('status').default('new').notNull(),
  
  // 微信信息
  wechatId: varchar('wechat_id', { length: 100 }),
  wechatAdded: boolean('wechat_added').default(false).notNull(),
  wechatAddedAt: timestamp('wechat_added_at'),
  
  // 地区信息
  province: varchar('province', { length: 50 }),
  city: varchar('city', { length: 50 }),
  address: varchar('address', { length: 500 }),
  industry: varchar('industry', { length: 100 }),
  
  notes: text('notes'),
  
  // 通话统计
  lastCallAt: timestamp('last_call_at'),
  lastCallStatus: varchar('last_call_status', { length: 20 }),
  callCount: integer('call_count').default(0).notNull(),
  
  // 跟进信息
  followUpAt: timestamp('follow_up_at'),
  
  // 归属
  ownerId: uuid('owner_id').references(() => users.id),
  createdBy: uuid('created_by').references(() => users.id),
  
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  deletedAt: timestamp('deleted_at'),
});

export const customersRelations = relations(customers, ({ many, one }) => ({
  tags: many(customerTagRelations),
  callRecords: many(callRecords),
  followUps: many(followUps),
  owner: one(users, {
    fields: [customers.ownerId],
    references: [users.id],
  }),
}));

export type Customer = typeof customers.$inferSelect;
export type NewCustomer = typeof customers.$inferInsert;
```

### /src/db/schema/customer-tags.ts

```typescript
import {
  pgTable,
  uuid,
  varchar,
  integer,
  timestamp,
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { customers } from './customers';
import { users } from './users';

export const customerTags = pgTable('customer_tags', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 50 }).notNull(),
  color: varchar('color', { length: 20 }).default('#1890ff').notNull(),
  description: varchar('description', { length: 200 }),
  sortOrder: integer('sort_order').default(0),
  usageCount: integer('usage_count').default(0).notNull(),
  createdBy: uuid('created_by').references(() => users.id),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const customerTagRelations = pgTable('customer_tag_relations', {
  id: uuid('id').defaultRandom().primaryKey(),
  customerId: uuid('customer_id').notNull().references(() => customers.id, { onDelete: 'cascade' }),
  tagId: uuid('tag_id').notNull().references(() => customerTags.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const customerTagsRelations = relations(customerTags, ({ many }) => ({
  customers: many(customerTagRelations),
}));

export const customerTagRelationsRelations = relations(customerTagRelations, ({ one }) => ({
  customer: one(customers, {
    fields: [customerTagRelations.customerId],
    references: [customers.id],
  }),
  tag: one(customerTags, {
    fields: [customerTagRelations.tagId],
    references: [customerTags.id],
  }),
}));

export type CustomerTag = typeof customerTags.$inferSelect;
export type NewCustomerTag = typeof customerTags.$inferInsert;
```

---

## 四、通话管理 Schema

### /src/db/schema/call-records.ts

```typescript
import {
  pgTable,
  uuid,
  varchar,
  integer,
  text,
  timestamp,
  pgEnum,
  jsonb,
  boolean,
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { customers } from './customers';
import { callTasks } from './call-tasks';
import { conversationScripts } from './conversation-scripts';

// 通话类型枚举
export const callTypeEnum = pgEnum('call_type', ['outgoing', 'incoming']);

// 通话状态枚举
export const callStatusEnum = pgEnum('call_status', [
  'connected',
  'no_answer',
  'busy',
  'rejected',
  'failed',
]);

// 转录状态枚举
export const transcriptStatusEnum = pgEnum('transcript_status', [
  'pending',
  'processing',
  'completed',
  'failed',
]);

export const callRecords = pgTable('call_records', {
  id: uuid('id').defaultRandom().primaryKey(),
  customerId: uuid('customer_id').references(() => customers.id),
  customerPhone: varchar('customer_phone', { length: 20 }).notNull(),
  callType: callTypeEnum('call_type').notNull(),
  callTaskId: uuid('call_task_id').references(() => callTasks.id),
  callTaskItemId: uuid('call_task_item_id'),
  
  // 通话基本信息
  callerNumber: varchar('caller_number', { length: 20 }),
  calleeNumber: varchar('callee_number', { length: 20 }),
  startTime: timestamp('start_time'),
  endTime: timestamp('end_time'),
  duration: integer('duration').default(0).notNull(),
  ringDuration: integer('ring_duration').default(0).notNull(),
  status: callStatusEnum('status').notNull(),
  hangupCause: varchar('hangup_cause', { length: 50 }),
  
  // 录音信息
  recordingUrl: varchar('recording_url', { length: 500 }),
  recordingDuration: integer('recording_duration'),
  
  // ASR转录
  transcript: text('transcript'),
  transcriptStatus: transcriptStatusEnum('transcript_status'),
  
  // AI分析
  intentionLevel: intentionLevelEnum('intention_level'),
  intentionScore: integer('intention_score'), // 0-100
  intentionTags: text('intention_tags').array(),
  intentionSummary: text('intention_summary'),
  keyInfo: jsonb('key_info').$type<Record<string, unknown>>(),
  aiAnalysis: jsonb('ai_analysis').$type<Record<string, unknown>>(),
  
  // 机器人对话
  isRobotCall: boolean('is_robot_call').default(true).notNull(),
  robotScriptId: uuid('robot_script_id').references(() => conversationScripts.id),
  conversationTurns: integer('conversation_turns').default(0).notNull(),
  
  // 人工标注
  manualIntention: intentionLevelEnum('manual_intention'),
  manualTags: text('manual_tags').array(),
  notes: text('notes'),
  
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const callRecordsRelations = relations(callRecords, ({ one }) => ({
  customer: one(customers, {
    fields: [callRecords.customerId],
    references: [customers.id],
  }),
  callTask: one(callTasks, {
    fields: [callRecords.callTaskId],
    references: [callTasks.id],
  }),
  script: one(conversationScripts, {
    fields: [callRecords.robotScriptId],
    references: [conversationScripts.id],
  }),
}));

export type CallRecord = typeof callRecords.$inferSelect;
export type NewCallRecord = typeof callRecords.$inferInsert;
```

### /src/db/schema/call-tasks.ts

```typescript
import {
  pgTable,
  uuid,
  varchar,
  integer,
  text,
  timestamp,
  pgEnum,
  jsonb,
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { users } from './users';
import { conversationScripts } from './conversation-scripts';

// 任务状态枚举
export const taskStatusEnum = pgEnum('task_status', [
  'pending',
  'running',
  'paused',
  'completed',
  'cancelled',
]);

export const callTasks = pgTable('call_tasks', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 200 }).notNull(),
  description: text('description'),
  
  // 任务配置
  scriptId: uuid('script_id').references(() => conversationScripts.id),
  callerNumbers: text('caller_numbers').array().notNull(),
  maxConcurrent: integer('max_concurrent').default(5).notNull(),
  retryTimes: integer('retry_times').default(3).notNull(),
  retryInterval: integer('retry_interval').default(30).notNull(), // 分钟
  
  // 时间配置
  allowedTimes: jsonb('allowed_times').$type<Array<{ start: string; end: string }>>(),
  scheduledStart: timestamp('scheduled_start'),
  scheduledEnd: timestamp('scheduled_end'),
  actualStart: timestamp('actual_start'),
  actualEnd: timestamp('actual_end'),
  
  // 任务状态
  status: taskStatusEnum('status').default('pending').notNull(),
  progress: integer('progress').default(0).notNull(),
  totalCount: integer('total_count').default(0).notNull(),
  
  // 统计数据
  connectedCount: integer('connected_count').default(0).notNull(),
  noAnswerCount: integer('no_answer_count').default(0).notNull(),
  busyCount: integer('busy_count').default(0).notNull(),
  failedCount: integer('failed_count').default(0).notNull(),
  highIntentionCount: integer('high_intention_count').default(0).notNull(),
  
  createdBy: uuid('created_by').references(() => users.id),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 外呼任务明细表
export const callTaskItems = pgTable('call_task_items', {
  id: uuid('id').defaultRandom().primaryKey(),
  taskId: uuid('task_id').notNull().references(() => callTasks.id, { onDelete: 'cascade' }),
  customerId: uuid('customer_id').references(() => customers.id),
  customerPhone: varchar('customer_phone', { length: 20 }).notNull(),
  customerName: varchar('customer_name', { length: 100 }),
  
  // 执行状态
  status: taskStatusEnum('status').default('pending').notNull(),
  callRecordId: uuid('call_record_id').references(() => callRecords.id),
  
  // 重试信息
  retryCount: integer('retry_count').default(0).notNull(),
  lastCallAt: timestamp('last_call_at'),
  lastCallStatus: varchar('last_call_status', { length: 20 }),
  nextCallAt: timestamp('next_call_at'),
  
  // 结果
  intentionLevel: intentionLevelEnum('intention_level'),
  resultNote: text('result_note'),
  
  sortOrder: integer('sort_order').default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const callTasksRelations = relations(callTasks, ({ many, one }) => ({
  items: many(callTaskItems),
  script: one(conversationScripts, {
    fields: [callTasks.scriptId],
    references: [conversationScripts.id],
  }),
  creator: one(users, {
    fields: [callTasks.createdBy],
    references: [users.id],
  }),
}));

export const callTaskItemsRelations = relations(callTaskItems, ({ one }) => ({
  task: one(callTasks, {
    fields: [callTaskItems.taskId],
    references: [callTasks.id],
  }),
  customer: one(customers, {
    fields: [callTaskItems.customerId],
    references: [customers.id],
  }),
  callRecord: one(callRecords, {
    fields: [callTaskItems.callRecordId],
    references: [callRecords.id],
  }),
}));

export type CallTask = typeof callTasks.$inferSelect;
export type NewCallTask = typeof callTasks.$inferInsert;
```

### /src/db/schema/conversation-scripts.ts

```typescript
import {
  pgTable,
  uuid,
  varchar,
  text,
  timestamp,
  pgEnum,
  jsonb,
  boolean,
} from 'drizzle-orm/pg-core';
import { users } from './users';

// 脚本状态枚举
export const scriptStatusEnum = pgEnum('script_status', [
  'draft',
  'published',
  'archived',
]);

export const conversationScripts = pgTable('conversation_scripts', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 200 }).notNull(),
  description: text('description'),
  
  // 脚本配置
  greeting: text('greeting'),
  questions: jsonb('questions').$type<Array<{
    id: string;
    text: string;
    type: 'single' | 'multiple' | 'open';
    options?: string[];
    nextQuestionId?: string;
  }>>(),
  productInfo: jsonb('product_info').$type<{
    name: string;
    features: string[];
    advantages: string[];
  }>(),
  responses: jsonb('responses').$type<Record<string, string>>(),
  closing: jsonb('closing').$type<{
    interested: string;
    notInterested: string;
  }>(),
  
  // 意向判断规则
  intentionRules: jsonb('intention_rules').$type<{
    high: string[];
    medium: string[];
    low: string[];
  }>(),
  
  // 状态
  status: scriptStatusEnum('status').default('draft').notNull(),
  isDefault: boolean('is_default').default(false).notNull(),
  
  createdBy: uuid('created_by').references(() => users.id),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export type ConversationScript = typeof conversationScripts.$inferSelect;
export type NewConversationScript = typeof conversationScripts.$inferInsert;
```

---

## 五、RPA自动化 Schema

### /src/db/schema/rpa-tasks.ts

```typescript
import {
  pgTable,
  uuid,
  varchar,
  integer,
  text,
  timestamp,
  pgEnum,
  jsonb,
  boolean,
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { users } from './users';
import { customers } from './customers';
import { wechatAccounts } from './wechat-accounts';

// RPA任务类型枚举
export const rpaTaskTypeEnum = pgEnum('rpa_task_type', [
  'add_wechat',
]);

// RPA执行结果码枚举
export const rpaResultCodeEnum = pgEnum('rpa_result_code', [
  'success',
  'user_not_found',
  'already_exists',
  'rate_limit',
  'account_blocked',
  'qr_expired',
  'network_error',
]);

export const rpaTasks = pgTable('rpa_tasks', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 200 }).notNull(),
  taskType: rpaTaskTypeEnum('task_type').default('add_wechat').notNull(),
  
  // 筛选条件
  filterRules: jsonb('filter_rules').$type<{
    intentionLevel?: string[];
    status?: string[];
    callStatus?: string[];
    minCallDate?: string;
    maxCallDate?: string;
  }>(),
  customerIds: uuid('customer_ids').array(),
  
  // 执行配置
  wechatAccountId: uuid('wechat_account_id').references(() => wechatAccounts.id),
  greetingTemplate: varchar('greeting_template', { length: 500 }),
  greetingTemplates: text('greeting_templates').array(),
  maxRetry: integer('max_retry').default(3).notNull(),
  intervalSeconds: integer('interval_seconds').default(30).notNull(),
  
  // 定时配置
  isScheduled: boolean('is_scheduled').default(false).notNull(),
  scheduledTime: timestamp('scheduled_time'),
  cronExpression: varchar('cron_expression', { length: 100 }),
  
  // 状态
  status: taskStatusEnum('status').default('pending').notNull(),
  progress: integer('progress').default(0).notNull(),
  totalCount: integer('total_count').default(0).notNull(),
  
  // 统计
  successCount: integer('success_count').default(0).notNull(),
  failCount: integer('fail_count').default(0).notNull(),
  skipCount: integer('skip_count').default(0).notNull(),
  
  // 执行时间
  startedAt: timestamp('started_at'),
  completedAt: timestamp('completed_at'),
  
  createdBy: uuid('created_by').references(() => users.id),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// RPA任务明细表
export const rpaTaskItems = pgTable('rpa_task_items', {
  id: uuid('id').defaultRandom().primaryKey(),
  taskId: uuid('task_id').notNull().references(() => rpaTasks.id, { onDelete: 'cascade' }),
  customerId: uuid('customer_id').references(() => customers.id),
  customerPhone: varchar('customer_phone', { length: 20 }).notNull(),
  customerName: varchar('customer_name', { length: 100 }),
  
  // 执行状态
  status: taskStatusEnum('status').default('pending').notNull(),
  wechatAccountId: uuid('wechat_account_id').references(() => wechatAccounts.id),
  
  // 执行信息
  startedAt: timestamp('started_at'),
  completedAt: timestamp('completed_at'),
  retryCount: integer('retry_count').default(0).notNull(),
  
  // 结果
  resultCode: rpaResultCodeEnum('result_code'),
  resultMessage: text('result_message'),
  wechatId: varchar('wechat_id', { length: 100 }),
  
  // 日志
  executionLog: text('execution_log'),
  
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const rpaTasksRelations = relations(rpaTasks, ({ many, one }) => ({
  items: many(rpaTaskItems),
  wechatAccount: one(wechatAccounts, {
    fields: [rpaTasks.wechatAccountId],
    references: [wechatAccounts.id],
  }),
  creator: one(users, {
    fields: [rpaTasks.createdBy],
    references: [users.id],
  }),
}));

export const rpaTaskItemsRelations = relations(rpaTaskItems, ({ one }) => ({
  task: one(rpaTasks, {
    fields: [rpaTaskItems.taskId],
    references: [rpaTasks.id],
  }),
  customer: one(customers, {
    fields: [rpaTaskItems.customerId],
    references: [customers.id],
  }),
  wechatAccount: one(wechatAccounts, {
    fields: [rpaTaskItems.wechatAccountId],
    references: [wechatAccounts.id],
  }),
}));

export type RpaTask = typeof rpaTasks.$inferSelect;
export type NewRpaTask = typeof rpaTasks.$inferInsert;
```

### /src/db/schema/wechat-accounts.ts

```typescript
import {
  pgTable,
  uuid,
  varchar,
  integer,
  timestamp,
  pgEnum,
} from 'drizzle-orm/pg-core';
import { users } from './users';

// 微信登录状态枚举
export const wechatLoginStatusEnum = pgEnum('wechat_login_status', [
  'offline',
  'qr_ready',
  'logged_in',
  'expired',
  'blocked',
]);

// 微信账号状态枚举
export const wechatAccountStatusEnum = pgEnum('wechat_account_status', [
  'active',
  'disabled',
  'blocked',
]);

export const wechatAccounts = pgTable('wechat_accounts', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 100 }).notNull(),
  phone: varchar('phone', { length: 20 }),
  
  // 登录状态
  loginStatus: wechatLoginStatusEnum('login_status').default('offline').notNull(),
  qrCodeUrl: varchar('qr_code_url', { length: 500 }),
  loggedInAt: timestamp('logged_in_at'),
  expiredAt: timestamp('expired_at'),
  
  // 使用统计
  totalAdded: integer('total_added').default(0).notNull(),
  todayAdded: integer('today_added').default(0).notNull(),
  lastUsedAt: timestamp('last_used_at'),
  
  // 频率控制
  dailyLimit: integer('daily_limit').default(50).notNull(),
  intervalMin: integer('interval_min').default(30).notNull(), // 秒
  
  // 状态
  status: wechatAccountStatusEnum('status').default('active').notNull(),
  
  createdBy: uuid('created_by').references(() => users.id),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export type WechatAccount = typeof wechatAccounts.$inferSelect;
export type NewWechatAccount = typeof wechatAccounts.$inferInsert;
```

---

## 六、跟进管理 Schema

### /src/db/schema/follow-ups.ts

```typescript
import {
  pgTable,
  uuid,
  varchar,
  text,
  timestamp,
  pgEnum,
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { customers } from './customers';
import { users } from './users';
import { callRecords } from './call-records';

// 跟进类型枚举
export const followUpTypeEnum = pgEnum('follow_up_type', [
  'call',
  'wechat',
  'note',
]);

// 跟进状态枚举
export const followUpStatusEnum = pgEnum('follow_up_status', [
  'pending',
  'completed',
  'cancelled',
]);

export const followUps = pgTable('follow_ups', {
  id: uuid('id').defaultRandom().primaryKey(),
  customerId: uuid('customer_id').notNull().references(() => customers.id, { onDelete: 'cascade' }),
  
  // 跟进类型
  type: followUpTypeEnum('type').notNull(),
  callRecordId: uuid('call_record_id').references(() => callRecords.id),
  
  // 内容
  content: text('content'),
  nextAction: varchar('next_action', { length: 200 }),
  nextTime: timestamp('next_time'),
  
  // 状态
  status: followUpStatusEnum('status').default('pending').notNull(),
  completedAt: timestamp('completed_at'),
  
  // 结果
  result: varchar('result', { length: 50 }),
  resultNote: text('result_note'),
  
  createdBy: uuid('created_by').references(() => users.id),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const followUpsRelations = relations(followUps, ({ one }) => ({
  customer: one(customers, {
    fields: [followUps.customerId],
    references: [customers.id],
  }),
  callRecord: one(callRecords, {
    fields: [followUps.callRecordId],
    references: [callRecords.id],
  }),
  creator: one(users, {
    fields: [followUps.createdBy],
    references: [users.id],
  }),
}));

export type FollowUp = typeof followUps.$inferSelect;
export type NewFollowUp = typeof followUps.$inferInsert;
```

---

## 七、系统管理 Schema

### /src/db/schema/operation-logs.ts

```typescript
import {
  pgTable,
  uuid,
  varchar,
  integer,
  text,
  timestamp,
  jsonb,
} from 'drizzle-orm/pg-core';
import { users } from './users';

export const operationLogs = pgTable('operation_logs', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id),
  username: varchar('username', { length: 50 }),
  
  // 操作信息
  module: varchar('module', { length: 50 }),
  action: varchar('action', { length: 50 }),
  resourceType: varchar('resource_type', { length: 50 }),
  resourceId: uuid('resource_id'),
  description: text('description'),
  
  // 请求信息
  method: varchar('method', { length: 10 }),
  path: varchar('path', { length: 500 }),
  params: jsonb('params').$type<Record<string, unknown>>(),
  body: jsonb('body').$type<Record<string, unknown>>(),
  
  // 响应信息
  statusCode: integer('status_code'),
  result: jsonb('result').$type<Record<string, unknown>>(),
  
  // 环境信息
  ip: varchar('ip', { length: 50 }),
  userAgent: varchar('user_agent', { length: 500 }),
  
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export type OperationLog = typeof operationLogs.$inferSelect;
export type NewOperationLog = typeof operationLogs.$inferInsert;
```

### /src/db/schema/system-configs.ts

```typescript
import {
  pgTable,
  uuid,
  varchar,
  text,
  timestamp,
  boolean,
  integer,
} from 'drizzle-orm/pg-core';

export const systemConfigs = pgTable('system_configs', {
  id: uuid('id').defaultRandom().primaryKey(),
  category: varchar('category', { length: 50 }).notNull(),
  key: varchar('key', { length: 100 }).notNull(),
  value: text('value'),
  valueType: varchar('value_type', { length: 20 }).default('string').notNull(),
  description: varchar('description', { length: 500 }),
  isPublic: boolean('is_public').default(false).notNull(),
  sortOrder: integer('sort_order').default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export type SystemConfig = typeof systemConfigs.$inferSelect;
export type NewSystemConfig = typeof systemConfigs.$inferInsert;
```

---

## 八、Schema 导出

### /src/db/schema/index.ts

```typescript
// 用户权限
export * from './users';
export * from './roles';
export * from './permissions';

// 客户管理
export * from './customers';
export * from './customer-tags';

// 通话管理
export * from './call-records';
export * from './call-tasks';
export * from './conversation-scripts';

// RPA自动化
export * from './rpa-tasks';
export * from './wechat-accounts';

// 系统管理
export * from './follow-ups';
export * from './operation-logs';
export * from './system-configs';
```

---

## 九、数据库连接

### /src/db/index.ts

```typescript
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export const db = drizzle(pool, { schema });

export type Database = typeof db;
```

---

## 十、查询示例

### 基础查询

```typescript
import { db } from '@/db';
import { customers, callRecords } from '@/db/schema';
import { eq, and, gte, desc } from 'drizzle-orm';

// 获取客户列表
export async function getCustomers(params: {
  intentionLevel?: string;
  status?: string;
  limit?: number;
  offset?: number;
}) {
  const conditions = [];
  
  if (params.intentionLevel) {
    conditions.push(eq(customers.intentionLevel, params.intentionLevel));
  }
  if (params.status) {
    conditions.push(eq(customers.status, params.status));
  }
  
  return db.query.customers.findMany({
    where: conditions.length > 0 ? and(...conditions) : undefined,
    limit: params.limit ?? 20,
    offset: params.offset ?? 0,
    orderBy: [desc(customers.createdAt)],
    with: {
      tags: {
        with: {
          tag: true,
        },
      },
    },
  });
}

// 获取客户通话记录
export async function getCustomerCallHistory(customerId: string) {
  return db.query.callRecords.findMany({
    where: eq(callRecords.customerId, customerId),
    orderBy: [desc(callRecords.createdAt)],
    limit: 50,
  });
}

// 创建客户
export async function createCustomer(data: NewCustomer) {
  return db.insert(customers).values(data).returning();
}

// 更新客户状态
export async function updateCustomerStatus(
  customerId: string,
  status: string,
  intentionLevel?: string
) {
  return db
    .update(customers)
    .set({
      status,
      intentionLevel,
      updatedAt: new Date(),
    })
    .where(eq(customers.id, customerId))
    .returning();
}
```

---

## 十一、迁移命令

```bash
# 生成迁移文件
pnpm drizzle-kit generate

# 执行迁移
pnpm drizzle-kit migrate

# 推送 schema 到数据库 (开发环境)
pnpm drizzle-kit push

# 查看 studio
pnpm drizzle-kit studio
```

---

*文档版本：v3.0*
*最后更新：2026-03-06*
*ORM：Drizzle ORM 0.45.1*