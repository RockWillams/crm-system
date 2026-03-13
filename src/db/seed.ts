import { db } from '@/db';
import { users, roles, permissions, rolePermissions, userRoles, conversationScripts, systemConfigs } from '@/db/schema';

async function seed() {
  console.log('🌱 Seeding database...');

  // 创建角色
  const [adminRole] = await db.insert(roles).values({
    name: 'admin',
    displayName: '系统管理员',
    description: '拥有所有权限',
    sortOrder: 1,
  }).returning();

  const [managerRole] = await db.insert(roles).values({
    name: 'manager',
    displayName: '客户经理',
    description: '管理客户和查看报表',
    sortOrder: 2,
  }).returning();

  const [operatorRole] = await db.insert(roles).values({
    name: 'operator',
    displayName: '操作员',
    description: '执行外呼和管理客户',
    sortOrder: 3,
  }).returning();

  console.log('✅ Created roles');

  // 创建权限
  const permissionsList = [
    { name: 'customer:view', displayName: '查看客户', module: 'customer' },
    { name: 'customer:create', displayName: '新增客户', module: 'customer' },
    { name: 'customer:edit', displayName: '编辑客户', module: 'customer' },
    { name: 'customer:delete', displayName: '删除客户', module: 'customer' },
    { name: 'customer:import', displayName: '导入客户', module: 'customer' },
    { name: 'customer:export', displayName: '导出客户', module: 'customer' },
    { name: 'call:view', displayName: '查看通话', module: 'call' },
    { name: 'call:outbound', displayName: '发起外呼', module: 'call' },
    { name: 'rpa:view', displayName: '查看RPA', module: 'rpa' },
    { name: 'rpa:create', displayName: '创建RPA任务', module: 'rpa' },
    { name: 'stats:view', displayName: '查看统计', module: 'stats' },
    { name: 'system:user', displayName: '用户管理', module: 'system' },
    { name: 'system:role', displayName: '角色管理', module: 'system' },
    { name: 'system:config', displayName: '系统配置', module: 'system' },
  ];

  const createdPermissions = await db.insert(permissions).values(permissionsList).returning();
  console.log('✅ Created permissions');

  // 给管理员分配所有权限
  for (const permission of createdPermissions) {
    await db.insert(rolePermissions).values({
      roleId: adminRole.id,
      permissionId: permission.id,
    });
  }
  console.log('✅ Assigned permissions to admin');

  // 创建默认对话脚本
  await db.insert(conversationScripts).values({
    name: '默认销售脚本',
    description: '产品推广外呼的默认对话脚本',
    greeting: '您好，我是XX公司的智能客服，打扰您几分钟可以吗？',
    questions: [
      { id: 'q1', text: '请问您目前有XX方面的需求吗？', type: 'single', options: ['有', '没有', '不确定'] },
      { id: 'q2', text: '方便了解一下我们的产品优势吗？', type: 'single', options: ['好的', '不需要'] },
    ],
    productInfo: {
      name: 'XX产品',
      features: ['功能1', '功能2', '功能3'],
      advantages: ['优势1', '优势2'],
    },
    intentionRules: {
      high: ['很感兴趣', '想了解更多', '可以加微信', '有需求'],
      medium: ['先看看', '有需要联系', '发资料'],
      low: ['不需要', '没兴趣', '已有供应商'],
    },
    closing: {
      interested: '感谢您的耐心，我们会尽快安排专人与您联系，再见！',
      notInterested: '好的，打扰了，祝您生活愉快，再见！',
    },
    status: 'published',
    isDefault: true,
  });
  console.log('✅ Created default script');

  // 创建系统配置
  await db.insert(systemConfigs).values([
    { category: 'call', key: 'max_concurrent', value: '10', valueType: 'number', description: '最大并发外呼数' },
    { category: 'call', key: 'retry_times', value: '3', valueType: 'number', description: '未接通重试次数' },
    { category: 'call', key: 'retry_interval', value: '30', valueType: 'number', description: '重试间隔(分钟)' },
    { category: 'rpa', key: 'daily_limit_per_account', value: '50', valueType: 'number', description: '每个微信账号每日添加上限' },
    { category: 'rpa', key: 'interval_seconds', value: '30', valueType: 'number', description: '添加好友间隔(秒)' },
  ]);
  console.log('✅ Created system configs');

  console.log('🎉 Seeding completed!');
}

seed().catch((e) => {
  console.error('❌ Seeding failed:', e);
  process.exit(1);
});