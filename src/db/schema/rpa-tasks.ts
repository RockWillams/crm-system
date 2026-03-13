// RPA任务表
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
import { taskStatusEnum } from './call-tasks';

export const rpaTaskTypeEnum = pgEnum('rpa_task_type', ['add_wechat']);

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
  
  filterRules: jsonb('filter_rules').$type<{
    intentionLevel?: string[];
    status?: string[];
    callStatus?: string[];
    minCallDate?: string;
    maxCallDate?: string;
  }>(),
  customerIds: uuid('customer_ids').array(),
  
  wechatAccountId: uuid('wechat_account_id').references(() => wechatAccounts.id),
  greetingTemplate: varchar('greeting_template', { length: 500 }),
  greetingTemplates: text('greeting_templates').array(),
  maxRetry: integer('max_retry').default(3).notNull(),
  intervalSeconds: integer('interval_seconds').default(30).notNull(),
  
  isScheduled: boolean('is_scheduled').default(false).notNull(),
  scheduledTime: timestamp('scheduled_time'),
  cronExpression: varchar('cron_expression', { length: 100 }),
  
  status: taskStatusEnum('status').default('pending').notNull(),
  progress: integer('progress').default(0).notNull(),
  totalCount: integer('total_count').default(0).notNull(),
  
  successCount: integer('success_count').default(0).notNull(),
  failCount: integer('fail_count').default(0).notNull(),
  skipCount: integer('skip_count').default(0).notNull(),
  
  startedAt: timestamp('started_at'),
  completedAt: timestamp('completed_at'),
  
  createdBy: uuid('created_by').references(() => users.id),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const rpaTaskItems = pgTable('rpa_task_items', {
  id: uuid('id').defaultRandom().primaryKey(),
  taskId: uuid('task_id').notNull().references(() => rpaTasks.id, { onDelete: 'cascade' }),
  customerId: uuid('customer_id').references(() => customers.id),
  customerPhone: varchar('customer_phone', { length: 20 }).notNull(),
  customerName: varchar('customer_name', { length: 100 }),
  
  status: taskStatusEnum('status').default('pending').notNull(),
  wechatAccountId: uuid('wechat_account_id').references(() => wechatAccounts.id),
  
  startedAt: timestamp('started_at'),
  completedAt: timestamp('completed_at'),
  retryCount: integer('retry_count').default(0).notNull(),
  
  resultCode: rpaResultCodeEnum('result_code'),
  resultMessage: text('result_message'),
  wechatId: varchar('wechat_id', { length: 100 }),
  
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