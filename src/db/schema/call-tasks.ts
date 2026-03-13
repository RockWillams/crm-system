// 外呼任务表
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
import { customers } from './customers';
import { callRecords } from './call-records';
import { conversationScripts } from './conversation-scripts';
import { intentionLevelEnum } from './customers';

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
  
  scriptId: uuid('script_id').references(() => conversationScripts.id),
  callerNumbers: text('caller_numbers').array().notNull(),
  maxConcurrent: integer('max_concurrent').default(5).notNull(),
  retryTimes: integer('retry_times').default(3).notNull(),
  retryInterval: integer('retry_interval').default(30).notNull(),
  
  allowedTimes: jsonb('allowed_times').$type<Array<{ start: string; end: string }>>(),
  scheduledStart: timestamp('scheduled_start'),
  scheduledEnd: timestamp('scheduled_end'),
  actualStart: timestamp('actual_start'),
  actualEnd: timestamp('actual_end'),
  
  status: taskStatusEnum('status').default('pending').notNull(),
  progress: integer('progress').default(0).notNull(),
  totalCount: integer('total_count').default(0).notNull(),
  
  connectedCount: integer('connected_count').default(0).notNull(),
  noAnswerCount: integer('no_answer_count').default(0).notNull(),
  busyCount: integer('busy_count').default(0).notNull(),
  failedCount: integer('failed_count').default(0).notNull(),
  highIntentionCount: integer('high_intention_count').default(0).notNull(),
  
  createdBy: uuid('created_by').references(() => users.id),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const callTaskItems = pgTable('call_task_items', {
  id: uuid('id').defaultRandom().primaryKey(),
  taskId: uuid('task_id').notNull().references(() => callTasks.id, { onDelete: 'cascade' }),
  customerId: uuid('customer_id').references(() => customers.id),
  customerPhone: varchar('customer_phone', { length: 20 }).notNull(),
  customerName: varchar('customer_name', { length: 100 }),
  
  status: taskStatusEnum('status').default('pending').notNull(),
  callRecordId: uuid('call_record_id').references(() => callRecords.id),
  
  retryCount: integer('retry_count').default(0).notNull(),
  lastCallAt: timestamp('last_call_at'),
  lastCallStatus: varchar('last_call_status', { length: 20 }),
  nextCallAt: timestamp('next_call_at'),
  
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