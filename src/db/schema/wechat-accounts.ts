// 微信账号表
import {
  pgTable,
  uuid,
  varchar,
  integer,
  timestamp,
  pgEnum,
} from 'drizzle-orm/pg-core';
import { users } from './users';

export const wechatLoginStatusEnum = pgEnum('wechat_login_status', [
  'offline',
  'qr_ready',
  'logged_in',
  'expired',
  'blocked',
]);

export const wechatAccountStatusEnum = pgEnum('wechat_account_status', [
  'active',
  'disabled',
  'blocked',
]);

export const wechatAccounts = pgTable('wechat_accounts', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 100 }).notNull(),
  phone: varchar('phone', { length: 20 }),
  
  loginStatus: wechatLoginStatusEnum('login_status').default('offline').notNull(),
  qrCodeUrl: varchar('qr_code_url', { length: 500 }),
  loggedInAt: timestamp('logged_in_at'),
  expiredAt: timestamp('expired_at'),
  
  totalAdded: integer('total_added').default(0).notNull(),
  todayAdded: integer('today_added').default(0).notNull(),
  lastUsedAt: timestamp('last_used_at'),
  
  dailyLimit: integer('daily_limit').default(50).notNull(),
  intervalMin: integer('interval_min').default(30).notNull(),
  
  status: wechatAccountStatusEnum('status').default('active').notNull(),
  
  createdBy: uuid('created_by').references(() => users.id),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export type WechatAccount = typeof wechatAccounts.$inferSelect;
export type NewWechatAccount = typeof wechatAccounts.$inferInsert;