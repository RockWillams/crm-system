// 统计相关 Server Actions
'use server';

import { db } from '@/db';
import { customers, callRecords, callTasks, rpaTasks } from '@/db/schema';
import { sql, and, gte, lte, eq } from 'drizzle-orm';

// 获取概览统计
export async function getOverviewStats() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // 总客户数
  const [{ totalCustomers }] = await db
    .select({ totalCustomers: sql`count(*)` })
    .from(customers)
    .where(sql`${customers.deletedAt} IS NULL`);

  // 今日通话数
  const [{ todayCalls }] = await db
    .select({ todayCalls: sql`count(*)` })
    .from(callRecords)
    .where(gte(callRecords.createdAt, today));

  // 高意向客户数
  const [{ highIntention }] = await db
    .select({ highIntention: sql`count(*)` })
    .from(customers)
    .where(and(
      sql`${customers.deletedAt} IS NULL`,
      eq(customers.intentionLevel, 'high')
    ));

  // 已加微信数
  const [{ wechatAdded }] = await db
    .select({ wechatAdded: sql`count(*)` })
    .from(customers)
    .where(and(
      sql`${customers.deletedAt} IS NULL`,
      eq(customers.wechatAdded, true)
    ));

  return {
    totalCustomers: Number(totalCustomers),
    todayCalls: Number(todayCalls),
    highIntention: Number(highIntention),
    wechatAdded: Number(wechatAdded),
  };
}

// 获取通话统计
export async function getCallStats(startDate?: Date, endDate?: Date) {
  const conditions = [];
  if (startDate) conditions.push(gte(callRecords.createdAt, startDate));
  if (endDate) conditions.push(lte(callRecords.createdAt, endDate));

  // 通话总量
  const [{ total }] = await db
    .select({ total: sql<number>`count(*)` })
    .from(callRecords)
    .where(conditions.length > 0 ? and(...conditions) : undefined);

  // 接通数
  const [{ connected }] = await db
    .select({ connected: sql<number>`count(*)` })
    .from(callRecords)
    .where(and(
      conditions.length > 0 ? and(...conditions) : undefined,
      eq(callRecords.status, 'connected')
    ));

  // 平均时长
  const [{ avgDuration }] = await db
    .select({ avgDuration: sql<number>`avg(${callRecords.duration})` })
    .from(callRecords)
    .where(and(
      conditions.length > 0 ? and(...conditions) : undefined,
      eq(callRecords.status, 'connected')
    ));

  return {
    total: Number(total),
    connected: Number(connected),
    connectRate: Number(total) > 0 ? Math.round((Number(connected) / Number(total)) * 100) : 0,
    avgDuration: Math.round(Number(avgDuration) || 0),
  };
}

// 获取转化漏斗
export async function getConversionFunnel() {
  const [
    [{ outbound }],      // 外呼客户数
    [{ connected }],     // 接通客户数
    [{ interested }],    // 有意向客户数
    [{ wechatAdded }],   // 加微信数
  ] = await Promise.all([
    db.select({ outbound: sql`count(distinct ${callRecords.customerId})` }).from(callRecords),
    db.select({ connected: sql`count(distinct ${callRecords.customerId})` })
      .from(callRecords).where(eq(callRecords.status, 'connected')),
    db.select({ interested: sql`count(*)` })
      .from(customers).where(and(
        sql`${customers.deletedAt} IS NULL`,
        sql`${customers.intentionLevel} IN ('high', 'medium')`
      )),
    db.select({ wechatAdded: sql`count(*)` })
      .from(customers).where(and(
        sql`${customers.deletedAt} IS NULL`,
        eq(customers.wechatAdded, true)
      )),
  ]);

  return {
    outbound: Number(outbound),
    connected: Number(connected),
    interested: Number(interested),
    wechatAdded: Number(wechatAdded),
  };
}

// 获取意向分布
export async function getIntentionDistribution() {
  const results = await db
    .select({
      intentionLevel: customers.intentionLevel,
      count: sql`count(*)`,
    })
    .from(customers)
    .where(sql`${customers.deletedAt} IS NULL`)
    .groupBy(customers.intentionLevel);

  return results.reduce((acc, r) => {
    acc[r.intentionLevel || 'none'] = Number(r.count);
    return acc;
  }, {} as Record<string, number>);
}