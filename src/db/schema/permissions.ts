// 权限表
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
  type: varchar('type', { length: 20 }),
  parentId: uuid('parent_id'),
  path: varchar('path', { length: 200 }),
  icon: varchar('icon', { length: 50 }),
  sortOrder: integer('sort_order').default(0),
  status: smallint('status').default(1).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export type Permission = typeof permissions.$inferSelect;
export type NewPermission = typeof permissions.$inferInsert;