// 跟进记录表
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

export const followUpTypeEnum = pgEnum('follow_up_type', ['call', 'wechat', 'note']);
export const followUpStatusEnum = pgEnum('follow_up_status', ['pending', 'completed', 'cancelled']);

export const followUps = pgTable('follow_ups', {
  id: uuid('id').defaultRandom().primaryKey(),
  customerId: uuid('customer_id').notNull().references(() => customers.id, { onDelete: 'cascade' }),
  
  type: followUpTypeEnum('type').notNull(),
  callRecordId: uuid('call_record_id').references(() => callRecords.id),
  
  content: text('content'),
  nextAction: varchar('next_action', { length: 200 }),
  nextTime: timestamp('next_time'),
  
  status: followUpStatusEnum('status').default('pending').notNull(),
  completedAt: timestamp('completed_at'),
  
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