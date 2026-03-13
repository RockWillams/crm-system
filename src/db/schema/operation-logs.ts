// 操作日志表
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
  
  module: varchar('module', { length: 50 }),
  action: varchar('action', { length: 50 }),
  resourceType: varchar('resource_type', { length: 50 }),
  resourceId: uuid('resource_id'),
  description: text('description'),
  
  method: varchar('method', { length: 10 }),
  path: varchar('path', { length: 500 }),
  params: jsonb('params').$type<Record<string, unknown>>(),
  body: jsonb('body').$type<Record<string, unknown>>(),
  
  statusCode: integer('status_code'),
  result: jsonb('result').$type<Record<string, unknown>>(),
  
  ip: varchar('ip', { length: 50 }),
  userAgent: varchar('user_agent', { length: 500 }),
  
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export type OperationLog = typeof operationLogs.$inferSelect;
export type NewOperationLog = typeof operationLogs.$inferInsert;