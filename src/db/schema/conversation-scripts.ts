// 对话脚本表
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

export const scriptStatusEnum = pgEnum('script_status', [
  'draft',
  'published',
  'archived',
]);

export const conversationScripts = pgTable('conversation_scripts', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 200 }).notNull(),
  description: text('description'),
  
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
  
  intentionRules: jsonb('intention_rules').$type<{
    high: string[];
    medium: string[];
    low: string[];
  }>(),
  
  status: scriptStatusEnum('status').default('draft').notNull(),
  isDefault: boolean('is_default').default(false).notNull(),
  
  createdBy: uuid('created_by').references(() => users.id),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export type ConversationScript = typeof conversationScripts.$inferSelect;
export type NewConversationScript = typeof conversationScripts.$inferInsert;