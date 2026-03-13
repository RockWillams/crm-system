# 智能CRM客户管理系统

基于 Next.js 16 + Supabase + 豆包AI 的智能客户管理系统。

## 技术栈

- **框架**: Next.js 16.1.1 (App Router)
- **UI**: React 19 + Tailwind CSS + shadcn/ui
- **数据库**: Supabase (PostgreSQL) + Drizzle ORM
- **AI**: coze-coding-dev-sdk (豆包AI)
- **语音网关**: DAG1000-16

## 快速开始

```bash
# 安装依赖
pnpm install

# 配置环境变量
cp .env.example .env.local

# 生成数据库迁移
pnpm db:generate

# 执行迁移
pnpm db:migrate

# 初始化数据
pnpm db:seed

# 启动开发服务
pnpm dev
```

## 功能模块

- **客户管理**: 客户列表、导入导出、标签分类
- **通话记录**: 录音播放、文字记录、意向分析
- **智能外呼**: 批量外呼、任务管理、对话脚本
- **RPA自动化**: 自动加微信、任务调度
- **回访管理**: 回访计划、跟进记录
- **数据统计**: 数据看板、转化漏斗

## 项目结构

```
src/
├── app/              # 页面和API路由
├── components/       # UI组件
├── lib/              # 工具库
│   ├── phone/        # 电话网关集成
│   └── ai/           # AI服务
├── db/               # 数据库
└── types/            # 类型定义
```

## 环境变量

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
DATABASE_URL=

# Coze AI
COZE_API_KEY=
COZE_BOT_ID=

# Phone Gateway
PHONE_GATEWAY_API_URL=
PHONE_GATEWAY_API_KEY=
```