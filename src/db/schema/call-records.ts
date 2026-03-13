// 通话记录表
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
import { customers, intentionLevelEnum } from './customers';
import { conversationScripts } from './conversation-scripts';

export const callTypeEnum = pgEnum('call_type', ['outgoing', 'incoming']);

export const callStatusEnum = pgEnum('call_status', [
  'connected',
  'no_answer',
  'busy',
  'rejected',
  'failed',
]);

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
  callTaskId: uuid('call_task_id'),
  callTaskItemId: uuid('call_task_item_id'),
  
  callerNumber: varchar('caller_number', { length: 20 }),
  calleeNumber: varchar('callee_number', { length: 20 }),
  startTime: timestamp('start_time'),
  endTime: timestamp('end_time'),
  duration: integer('duration').default(0).notNull(),
  ringDuration: integer('ring_duration').default(0).notNull(),
  status: callStatusEnum('status').notNull(),
  hangupCause: varchar('hangup_cause', { length: 50 }),
  
  recordingUrl: varchar('recording_url', { length: 500 }),
  recordingDuration: integer('recording_duration'),
  
  transcript: text('transcript'),
  transcriptStatus: transcriptStatusEnum('transcript_status'),
  
  intentionLevel: intentionLevelEnum('intention_level'),
  intentionScore: integer('intention_score'),
  intentionTags: text('intention_tags').array(),
  intentionSummary: text('intention_summary'),
  keyInfo: jsonb('key_info').$type<Record<string, unknown>>(),
  aiAnalysis: jsonb('ai_analysis').$type<Record<string, unknown>>(),
  
  isRobotCall: boolean('is_robot_call').default(true).notNull(),
  robotScriptId: uuid('robot_script_id').references(() => conversationScripts.id),
  conversationTurns: integer('conversation_turns').default(0).notNull(),
  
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
  script: one(conversationScripts, {
    fields: [callRecords.robotScriptId],
    references: [conversationScripts.id],
  }),
}));

export type CallRecord = typeof callRecords.$inferSelect;
export type NewCallRecord = typeof callRecords.$inferInsert;