// 客户表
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
  
  wechatId: varchar('wechat_id', { length: 100 }),
  wechatAdded: boolean('wechat_added').default(false).notNull(),
  wechatAddedAt: timestamp('wechat_added_at'),
  
  province: varchar('province', { length: 50 }),
  city: varchar('city', { length: 50 }),
  address: varchar('address', { length: 500 }),
  industry: varchar('industry', { length: 100 }),
  
  notes: text('notes'),
  
  lastCallAt: timestamp('last_call_at'),
  lastCallStatus: varchar('last_call_status', { length: 20 }),
  callCount: integer('call_count').default(0).notNull(),
  
  followUpAt: timestamp('follow_up_at'),
  
  ownerId: uuid('owner_id').references(() => users.id),
  createdBy: uuid('created_by').references(() => users.id),
  
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  deletedAt: timestamp('deleted_at'),
});

// 导出意向度枚举供其他模块使用 - 已在上面定义，无需再次导出

export const customersRelations = relations(customers, ({ many, one }) => ({
  tags: many(customerTagRelations),
  owner: one(users, {
    fields: [customers.ownerId],
    references: [users.id],
  }),
}));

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

export type Customer = typeof customers.$inferSelect;
export type NewCustomer = typeof customers.$inferInsert;
export type CustomerTag = typeof customerTags.$inferSelect;
export type NewCustomerTag = typeof customerTags.$inferInsert;