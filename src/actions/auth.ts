// 用户认证相关 Server Actions
'use server';

import { db } from '@/db';
import { users, userRoles, roles } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { cookies } from 'next/headers';

// 简化版登录（生产环境需要 JWT）
export async function login(username: string, password: string) {
  const user = await db.query.users.findFirst({
    where: eq(users.username, username),
  });

  if (!user) {
    throw new Error('用户名或密码错误');
  }

  // TODO: 验证密码 (使用 bcrypt)
  // const valid = await bcrypt.compare(password, user.password);
  // if (!valid) throw new Error('用户名或密码错误');

  // 获取用户角色
  const userRolesList = await db.query.userRoles.findMany({
    where: eq(userRoles.userId, user.id),
    with: { role: true },
  });

  const rolesList = userRolesList.map((ur) => ur.role?.name);

  // 设置 cookie
  const cookieStore = await cookies();
  cookieStore.set('userId', user.id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24 * 7,
    path: '/',
  });

  return { id: user.id, username: user.username, realName: user.realName, roles: rolesList };
}

// 登出
export async function logout() {
  const cookieStore = await cookies();
  cookieStore.delete('userId');
}

// 获取当前用户
export async function getCurrentUser() {
  const cookieStore = await cookies();
  const userId = cookieStore.get('userId')?.value;

  if (!userId) return null;

  const user = await db.query.users.findFirst({
    where: eq(users.id, userId),
  });

  if (!user) return null;

  const userRolesList = await db.query.userRoles.findMany({
    where: eq(userRoles.userId, user.id),
    with: { role: true },
  });

  const rolesList = userRolesList.map((ur) => ur.role?.name);

  return { userId: user.id, username: user.username, roles: rolesList };
}

// 检查权限
export async function checkPermission(permission: string): Promise<boolean> {
  const user = await getCurrentUser();
  if (!user) return false;

  // 管理员拥有所有权限
  if (user.roles.includes('admin')) return true;

  // TODO: 查询用户权限
  return false;
}