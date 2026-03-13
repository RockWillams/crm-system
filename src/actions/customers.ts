// 客户相关 Server Actions
'use server';

import { db } from '@/db';
import { customers, customerTags, customerTagRelations } from '@/db/schema';
import { eq, and, or, like, inArray, desc, asc, sql, count } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { customerSchema, type CustomerInput } from '@/lib/validations';

// 获取客户列表
export async function getCustomers(params: {
  page?: number;
  pageSize?: number;
  search?: string;
  intentionLevel?: string[];
  status?: string[];
  source?: string[];
  tagId?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}) {
  const {
    page = 1,
    pageSize = 20,
    search,
    intentionLevel,
    status,
    source,
    tagId,
    sortBy = 'createdAt',
    sortOrder = 'desc',
  } = params;

  const conditions = [sql`${customers.deletedAt} IS NULL`];
  
  if (search) {
    conditions.push(
      or(
        like(customers.name, `%${search}%`),
        like(customers.phone, `%${search}%`),
        like(customers.company, `%${search}%`)
      )!
    );
  }
  
  if (intentionLevel && intentionLevel.length > 0) {
    conditions.push(inArray(customers.intentionLevel, intentionLevel as any));
  }
  
  if (status && status.length > 0) {
    conditions.push(inArray(customers.status, status as any));
  }
  
  if (source && source.length > 0) {
    conditions.push(inArray(customers.source, source as any));
  }

  // 查询总数
  const [{ total }] = await db
    .select({ total: count() })
    .from(customers)
    .where(and(...conditions));

  // 查询列表
  const offset = (page - 1) * pageSize;
  const list = await db.query.customers.findMany({
    where: and(...conditions),
    limit: pageSize,
    offset,
    orderBy: sortOrder === 'desc' 
      ? [desc(customers[sortBy as keyof typeof customers] as any)]
      : [asc(customers[sortBy as keyof typeof customers] as any)],
    with: {
      tags: {
        with: {
          tag: true,
        },
      },
    },
  });

  // 如果有标签筛选
  let filteredList = list;
  if (tagId) {
    filteredList = list.filter((customer: any) =>
      customer.tags?.some((t: any) => t.tagId === tagId)
    );
  }

  return {
    data: filteredList,
    total: tagId ? filteredList.length : total,
    page,
    pageSize,
    totalPages: Math.ceil((tagId ? filteredList.length : total) / pageSize),
  };
}

// 获取客户详情
export async function getCustomer(id: string) {
  const customer = await db.query.customers.findFirst({
    where: and(eq(customers.id, id), sql`${customers.deletedAt} IS NULL`),
    with: {
      tags: {
        with: {
          tag: true,
        },
      },
    },
  });
  
  return customer;
}

// 创建客户
export async function createCustomer(data: CustomerInput) {
  const validated = customerSchema.parse(data);
  
  // 检查手机号是否已存在
  const existing = await db.query.customers.findFirst({
    where: eq(customers.phone, validated.phone),
  });
  
  if (existing) {
    throw new Error('该手机号已存在');
  }
  
  const [customer] = await db.insert(customers).values({
    ...validated,
    source: validated.source || 'manual',
    status: validated.status || 'new',
  }).returning();
  
  revalidatePath('/customers');
  return customer;
}

// 批量创建客户
export async function batchCreateCustomers(dataList: CustomerInput[]) {
  const results = {
    success: 0,
    failed: 0,
    duplicates: 0,
    errors: [] as string[],
  };
  
  for (const data of dataList) {
    try {
      const validated = customerSchema.parse(data);
      
      // 检查重复
      const existing = await db.query.customers.findFirst({
        where: eq(customers.phone, validated.phone),
      });
      
      if (existing) {
        results.duplicates++;
        continue;
      }
      
      await db.insert(customers).values({
        ...validated,
        source: 'import',
        status: 'new',
      });
      
      results.success++;
    } catch (error) {
      results.failed++;
      results.errors.push(`${data.name || data.phone}: ${error instanceof Error ? error.message : '未知错误'}`);
    }
  }
  
  revalidatePath('/customers');
  return results;
}

// 更新客户
export async function updateCustomer(id: string, data: Partial<CustomerInput>) {
  const [customer] = await db
    .update(customers)
    .set({
      ...data,
      updatedAt: new Date(),
    })
    .where(eq(customers.id, id))
    .returning();
  
  revalidatePath('/customers');
  revalidatePath(`/customers/${id}`);
  return customer;
}

// 删除客户（软删除）
export async function deleteCustomer(id: string) {
  await db
    .update(customers)
    .set({ deletedAt: new Date() })
    .where(eq(customers.id, id));
  
  revalidatePath('/customers');
}

// 批量删除客户
export async function batchDeleteCustomers(ids: string[]) {
  await db
    .update(customers)
    .set({ deletedAt: new Date() })
    .where(inArray(customers.id, ids));
  
  revalidatePath('/customers');
}

// 添加客户标签
export async function addCustomerTag(customerId: string, tagId: string) {
  await db.insert(customerTagRelations).values({
    customerId,
    tagId,
  });
  
  // 更新标签使用次数
  await db
    .update(customerTags)
    .set({
      usageCount: sql`${customerTags.usageCount} + 1`,
    })
    .where(eq(customerTags.id, tagId));
  
  revalidatePath(`/customers/${customerId}`);
}

// 移除客户标签
export async function removeCustomerTag(customerId: string, tagId: string) {
  await db
    .delete(customerTagRelations)
    .where(
      and(
        eq(customerTagRelations.customerId, customerId),
        eq(customerTagRelations.tagId, tagId)
      )
    );
  
  // 更新标签使用次数
  await db
    .update(customerTags)
    .set({
      usageCount: sql`${customerTags.usageCount} - 1`,
    })
    .where(eq(customerTags.id, tagId));
  
  revalidatePath(`/customers/${customerId}`);
}

// 获取客户标签列表
export async function getCustomerTags() {
  const tags = await db.query.customerTags.findMany({
    orderBy: [asc(customerTags.sortOrder), desc(customerTags.usageCount)],
  });
  
  return tags;
}

export async function createCustomerTag(data: { name: string; color?: string; description?: string }) {
  const [tag] = await db.insert(customerTags).values({
    name: data.name,
    color: data.color || '#1890ff',
    description: data.description,
  }).returning();
  
  revalidatePath('/customers');
  return tag;
}

export async function updateCustomerTag(id: string, data: { name?: string; color?: string; description?: string }) {
  const [tag] = await db
    .update(customerTags)
    .set({
      ...data,
      updatedAt: new Date(),
    })
    .where(eq(customerTags.id, id))
    .returning();
  
  revalidatePath('/customers');
  return tag;
}

export async function deleteCustomerTag(id: string) {
  await db.delete(customerTags).where(eq(customerTags.id, id));
  revalidatePath('/customers');
}

// 更新客户统计信息
export async function updateCustomerStats(customerId: string, callRecord: {
  status: string;
  intentionLevel?: string | null;
}) {
  const updates: Record<string, any> = {
    lastCallAt: new Date(),
    lastCallStatus: callRecord.status,
    callCount: sql`${customers.callCount} + 1`,
    updatedAt: new Date(),
  };
  
  if (callRecord.intentionLevel) {
    updates.intentionLevel = callRecord.intentionLevel;
    
    // 如果是高意向，更新状态
    if (callRecord.intentionLevel === 'high') {
      updates.status = 'interested';
    }
  }
  
  await db
    .update(customers)
    .set(updates)
    .where(eq(customers.id, customerId));
}

// 导出客户数据
export async function exportCustomers(params: {
  intentionLevel?: string[];
  status?: string[];
  source?: string[];
}) {
  const conditions = [sql`${customers.deletedAt} IS NULL`];
  
  if (params.intentionLevel && params.intentionLevel.length > 0) {
    conditions.push(inArray(customers.intentionLevel, params.intentionLevel as any));
  }
  
  if (params.status && params.status.length > 0) {
    conditions.push(inArray(customers.status, params.status as any));
  }
  
  if (params.source && params.source.length > 0) {
    conditions.push(inArray(customers.source, params.source as any));
  }
  
  const list = await db.query.customers.findMany({
    where: and(...conditions),
    with: {
      tags: {
        with: {
          tag: true,
        },
      },
    },
  });
  
  return list.map((customer) => ({
    姓名: customer.name || '',
    手机号: customer.phone,
    公司: customer.company || '',
    意向度: customer.intentionLevel || '未评估',
    状态: customer.status,
    微信: customer.wechatAdded ? '已添加' : '未添加',
    来源: customer.source,
   省份: customer.province || '',
    城市: customer.city || '',
    行业: customer.industry || '',
    通话次数: customer.callCount,
    最后通话: customer.lastCallAt?.toISOString() || '',
    创建时间: customer.createdAt.toISOString(),
    标签: customer.tags?.map((t: any) => t.tag?.name).join(',') || '',
  }));
}