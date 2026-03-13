// RPA 相关 Server Actions
'use server';

import { db } from '@/db';
import { rpaTasks, rpaTaskItems, wechatAccounts, customers } from '@/db/schema';
import { eq, and, inArray, sql } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

// 获取 RPA 任务列表
export async function getRpaTasks(params: {
  page?: number;
  pageSize?: number;
  status?: string[];
}) {
  const { page = 1, pageSize = 20, status } = params;

  const conditions = [];
  if (status && status.length > 0) {
    conditions.push(inArray(rpaTasks.status, status as any));
  }

  const [{ total }] = await db
    .select({ total: sql`count(*)` })
    .from(rpaTasks)
    .where(conditions.length > 0 ? and(...conditions) : undefined);

  const list = await db.query.rpaTasks.findMany({
    where: conditions.length > 0 ? and(...conditions) : undefined,
    limit: pageSize,
    offset: (page - 1) * pageSize,
    orderBy: [sql`${rpaTasks.createdAt} DESC`],
  });

  return { data: list, total: Number(total), page, pageSize };
}

// 创建 RPA 任务
export async function createRpaTask(data: {
  name: string;
  filterRules?: any;
  customerIds?: string[];
  wechatAccountId: string;
  greetingTemplate?: string;
  maxRetry?: number;
  intervalSeconds?: number;
}) {
  // 获取符合条件的客户
  let customerList: any[] = [];
  if (data.customerIds && data.customerIds.length > 0) {
    customerList = await db.query.customers.findMany({
      where: inArray(customers.id, data.customerIds),
    });
  } else if (data.filterRules) {
    // 根据筛选条件查询
    const conditions = [sql`${customers.deletedAt} IS NULL`];
    if (data.filterRules.intentionLevel) {
      conditions.push(inArray(customers.intentionLevel, data.filterRules.intentionLevel));
    }
    if (data.filterRules.status) {
      conditions.push(inArray(customers.status, data.filterRules.status));
    }
    customerList = await db.query.customers.findMany({
      where: and(...conditions),
    });
  }

  // 创建任务
  const [task] = await db.insert(rpaTasks).values({
    name: data.name,
    taskType: 'add_wechat',
    filterRules: data.filterRules,
    customerIds: data.customerIds,
    wechatAccountId: data.wechatAccountId,
    greetingTemplate: data.greetingTemplate,
    maxRetry: data.maxRetry ?? 3,
    intervalSeconds: data.intervalSeconds ?? 30,
    totalCount: customerList.length,
    status: 'pending',
  }).returning();

  // 创建任务明细
  if (customerList.length > 0) {
    const items = customerList.map((c) => ({
      taskId: task.id,
      customerId: c.id,
      customerPhone: c.phone,
      customerName: c.name,
      status: 'pending' as const,
    }));
    await db.insert(rpaTaskItems).values(items);
  }

  revalidatePath('/rpa');
  return task;
}

// 启动 RPA 任务
export async function startRpaTask(id: string) {
  const [task] = await db
    .update(rpaTasks)
    .set({ status: 'running', startedAt: new Date() })
    .where(eq(rpaTasks.id, id))
    .returning();

  revalidatePath('/rpa');
  return task;
}

// 暂停 RPA 任务
export async function pauseRpaTask(id: string) {
  const [task] = await db
    .update(rpaTasks)
    .set({ status: 'paused' })
    .where(eq(rpaTasks.id, id))
    .returning();

  revalidatePath('/rpa');
  return task;
}

// 取消 RPA 任务
export async function cancelRpaTask(id: string) {
  const [task] = await db
    .update(rpaTasks)
    .set({ status: 'cancelled', completedAt: new Date() })
    .where(eq(rpaTasks.id, id))
    .returning();

  await db
    .update(rpaTaskItems)
    .set({ status: 'cancelled' })
    .where(and(eq(rpaTaskItems.taskId, id), eq(rpaTaskItems.status, 'pending')));

  revalidatePath('/rpa');
  return task;
}

// 获取微信账号列表
export async function getWechatAccounts() {
  return db.query.wechatAccounts.findMany();
}

// 创建微信账号
export async function createWechatAccount(data: {
  name: string;
  phone?: string;
  dailyLimit?: number;
  intervalMin?: number;
}) {
  const [account] = await db.insert(wechatAccounts).values({
    name: data.name,
    phone: data.phone,
    dailyLimit: data.dailyLimit ?? 50,
    intervalMin: data.intervalMin ?? 30,
    loginStatus: 'offline',
    status: 'active',
  }).returning();

  revalidatePath('/rpa');
  return account;
}

// 更新微信账号登录状态
export async function updateWechatLoginStatus(
  accountId: string,
  status: 'offline' | 'qr_ready' | 'logged_in' | 'expired' | 'blocked',
  qrCodeUrl?: string
) {
  const updates: any = { loginStatus: status };
  if (qrCodeUrl) updates.qrCodeUrl = qrCodeUrl;
  if (status === 'logged_in') updates.loggedInAt = new Date();

  await db
    .update(wechatAccounts)
    .set(updates)
    .where(eq(wechatAccounts.id, accountId));

  revalidatePath('/rpa');
}