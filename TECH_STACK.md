# 智能CRM客户管理系统 - 技术栈

> 版本：v3.0
> 更新时间：2026-03-06

---

## 一、核心框架

| 技术 | 版本 | 说明 |
|------|------|------|
| Next.js | 16.1.1 | 全栈框架 (App Router) |
| React | 19.2.3 | UI 库 |
| TypeScript | 5.x | 类型安全 |

### 架构说明

```
┌─────────────────────────────────────────────────────────────────┐
│                    Next.js 16 (App Router)                       │
├─────────────────────────────────────────────────────────────────┤
│  /app                                                            │
│  ├── (auth)/          # 认证相关页面                              │
│  ├── (dashboard)/     # 主要业务页面                              │
│  ├── api/             # API Routes (后端接口)                     │
│  └── layout.tsx       # 根布局                                   │
├─────────────────────────────────────────────────────────────────┤
│  Server Components   # 服务端组件 (默认)                          │
│  Client Components   # 客户端组件 ('use client')                 │
│  Server Actions      # 服务端操作 (表单提交、数据变更)             │
└─────────────────────────────────────────────────────────────────┘
```

---

## 二、样式与 UI

| 技术 | 版本 | 说明 |
|------|------|------|
| Tailwind CSS | 4.x | 原子化 CSS 框架 |
| shadcn/ui | latest | 基于 Radix UI 的组件库 |
| Radix UI | 各组件最新版 | 无障碍 UI 原语 |
| lucide-react | 0.468.0 | 图标库 |
| next-themes | 0.4.6 | 主题切换 |

### 组件结构

```
/components
├── ui/                 # shadcn/ui 组件
│   ├── button.tsx
│   ├── dialog.tsx
│   ├── form.tsx
│   ├── table.tsx
│   └── ...
├── layout/             # 布局组件
│   ├── sidebar.tsx
│   ├── header.tsx
│   └── footer.tsx
├── features/           # 业务组件
│   ├── customer-list.tsx
│   ├── call-record-detail.tsx
│   └── ...
└── shared/             # 共享组件
    ├── data-table.tsx
    ├── search-input.tsx
    └── ...
```

---

## 三、数据库与 ORM

| 技术 | 版本 | 说明 |
|------|------|------|
| Supabase | 2.95.3 | PostgreSQL 数据库 + 认证服务 |
| Drizzle ORM | 0.45.1 | TypeScript ORM |
| pg | 8.16.3 | PostgreSQL 客户端 |

### Supabase 功能使用

```
Supabase
├── Database           # PostgreSQL 数据库
├── Auth              # 用户认证 (JWT)
├── Storage           # 文件存储 (录音文件)
├── Realtime          # 实时订阅 (通话状态)
└── Edge Functions    # 边缘函数 (可选)
```

### Drizzle ORM 配置

```typescript
// drizzle.config.ts
import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  schema: './src/db/schema/index.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
```

### Schema 结构

```
/src/db
├── schema/
│   ├── users.ts
│   ├── customers.ts
│   ├── call-records.ts
│   ├── rpa-tasks.ts
│   └── index.ts        # 导出所有 schema
├── migrations/         # 迁移文件
├── index.ts           # 数据库连接
└── queries/           # 查询函数
    ├── customers.ts
    ├── calls.ts
    └── ...
```

---

## 四、AI 能力

| 技术 | 版本 | 说明 |
|------|------|------|
| coze-coding-dev-sdk | 0.7.17 | LLM/ASR/TTS/Embedding 集成 |

### AI 功能集成

```typescript
// /src/lib/ai/coze-client.ts
import { CozeClient } from 'coze-coding-dev-sdk';

const client = new CozeClient({
  apiKey: process.env.COZE_API_KEY!,
});

// 语音对话 (外呼场景)
export async function createVoiceConversation(params: {
  phoneNumber: string;
  script: ConversationScript;
}) {
  // 豆包机器人语音对话
}

// ASR 语音转文字
export async function transcribeAudio(audioUrl: string) {
  // 通话录音转文字
}

// 意向分析
export async function analyzeIntention(transcript: string) {
  // 分析客户意向度
}
```

### 对话脚本类型

```typescript
// /src/types/conversation.ts
interface ConversationScript {
  id: string;
  name: string;
  greeting: string;
  questions: Question[];
  productInfo: ProductInfo;
  intentionRules: IntentionRule[];
  closing: ClosingConfig;
}

interface Question {
  id: string;
  text: string;
  type: 'single' | 'multiple' | 'open';
  options?: string[];
  nextQuestionId?: string;
  intentionWeight?: number;
}

interface IntentionRule {
  level: 'high' | 'medium' | 'low';
  keywords: string[];
  score: number;
}
```

---

## 五、对象存储

| 技术 | 版本 | 说明 |
|------|------|------|
| @aws-sdk/client-s3 | 3.958.0 | S3 兼容对象存储 |

### 存储用途

```
S3 Bucket 结构
├── recordings/           # 通话录音
│   ├── {year}/
│   │   ├── {month}/
│   │   │   ├── {callId}.mp3
├── exports/              # 导出文件
│   ├── customers/{timestamp}.xlsx
└── backups/              # 备份文件
```

### 配置示例

```typescript
// /src/lib/storage/s3-client.ts
import { S3Client } from '@aws-sdk/client-s3';

export const s3Client = new S3Client({
  region: process.env.S3_REGION!,
  endpoint: process.env.S3_ENDPOINT!,  // 兼容 MinIO/阿里云 OSS
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY!,
    secretAccessKey: process.env.S3_SECRET_KEY!,
  },
});

// 上传录音
export async function uploadRecording(
  callId: string,
  audioBuffer: Buffer
): Promise<string> {
  const key = `recordings/${new Date().getFullYear()}/${String(new Date().getMonth() + 1).padStart(2, '0')}/${callId}.mp3`;
  // ... 上传逻辑
  return key;
}
```

---

## 六、表单与验证

| 技术 | 版本 | 说明 |
|------|------|------|
| react-hook-form | 7.70.0 | 表单管理 |
| zod | 4.3.5 | Schema 验证 |
| @hookform/resolvers | 5.2.2 | 表单验证解析器 |

### 表单示例

```typescript
// /src/lib/validations/customer.ts
import { z } from 'zod';

export const customerSchema = z.object({
  name: z.string().min(1, '请输入客户姓名'),
  phone: z.string().regex(/^1[3-9]\d{9}$/, '请输入正确的手机号'),
  company: z.string().optional(),
  source: z.enum(['import', 'call', 'wechat', 'manual']),
  intentionLevel: z.enum(['high', 'medium', 'low', 'none']).optional(),
  tags: z.array(z.string()).optional(),
  notes: z.string().optional(),
});

export type CustomerInput = z.infer<typeof customerSchema>;
```

```tsx
// /components/features/customer-form.tsx
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { customerSchema, CustomerInput } from '@/lib/validations/customer';

export function CustomerForm() {
  const form = useForm<CustomerInput>({
    resolver: zodResolver(customerSchema),
    defaultValues: {
      source: 'manual',
    },
  });

  const onSubmit = async (data: CustomerInput) => {
    // Server Action 调用
  };

  return (
    <Form {...form}>
      {/* 表单字段 */}
    </Form>
  );
}
```

---

## 七、其他工具库

| 技术 | 版本 | 说明 |
|------|------|------|
| date-fns | 4.1.0 | 日期处理 |
| recharts | 2.15.4 | 图表库 |
| cmdk | 1.1.1 | 命令面板 |
| sonner | 2.0.7 | Toast 通知 |

### 使用示例

```typescript
// 日期处理
import { format, addDays, isAfter } from 'date-fns';
import { zhCN } from 'date-fns/locale';

const formattedDate = format(new Date(), 'yyyy年MM月dd日', { locale: zhCN });
const nextWeek = addDays(new Date(), 7);

// Toast 通知
import { toast } from 'sonner';

toast.success('客户添加成功');
toast.error('操作失败', { description: '请稍后重试' });

// 命令面板
import { Command } from 'cmdk';

<Command>
  <CommandInput placeholder="搜索客户、通话记录..." />
  <CommandList>
    <CommandGroup heading="客户">
      {/* 搜索结果 */}
    </CommandGroup>
  </CommandList>
</Command>
```

---

## 八、项目结构

```
/crm-system
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   └── layout.tsx
│   │   ├── (dashboard)/
│   │   │   ├── customers/      # 客户管理
│   │   │   ├── calls/          # 通话管理
│   │   │   ├── rpa/            # RPA任务
│   │   │   ├── follow-ups/     # 跟进管理
│   │   │   ├── stats/          # 数据统计
│   │   │   ├── settings/       # 系统设置
│   │   │   └── layout.tsx
│   │   ├── api/                # API Routes
│   │   │   ├── customers/
│   │   │   ├── calls/
│   │   │   ├── rpa/
│   │   │   └── webhooks/       # 第三方回调
│   │   ├── layout.tsx
│   │   └── page.tsx
│   │
│   ├── components/             # 组件
│   │   ├── ui/                 # shadcn/ui 组件
│   │   ├── layout/             # 布局组件
│   │   ├── features/           # 业务组件
│   │   └── shared/             # 共享组件
│   │
│   ├── lib/                    # 核心库
│   │   ├── db/                 # 数据库
│   │   ├── ai/                 # AI 能力
│   │   ├── storage/            # 对象存储
│   │   ├── phone/              # 电话网关
│   │   ├── rpa/                # RPA 自动化
│   │   └── utils/              # 工具函数
│   │
│   ├── hooks/                  # 自定义 Hooks
│   │   ├── use-customers.ts
│   │   ├── use-calls.ts
│   │   └── ...
│   │
│   ├── types/                  # TypeScript 类型
│   │   ├── customer.ts
│   │   ├── call.ts
│   │   ├── rpa.ts
│   │   └── index.ts
│   │
│   ├── actions/                # Server Actions
│   │   ├── customers.ts
│   │   ├── calls.ts
│   │   └── rpa.ts
│   │
│   └── middleware.ts           # 中间件
│
├── public/                     # 静态资源
├── drizzle/                    # 数据库迁移
├── .env.local                  # 环境变量
├── next.config.ts              # Next.js 配置
├── tailwind.config.ts          # Tailwind 配置
├── drizzle.config.ts           # Drizzle 配置
└── package.json
```

---

## 九、环境配置

### 环境变量

```bash
# .env.local

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=xxx
SUPABASE_SERVICE_ROLE_KEY=xxx

# Database
DATABASE_URL=postgresql://xxx

# Coze AI
COZE_API_KEY=xxx
COZE_BOT_ID=xxx

# S3 Storage
S3_REGION=us-east-1
S3_ENDPOINT=https://s3.xxx.com
S3_ACCESS_KEY=xxx
S3_SECRET_KEY=xxx
S3_BUCKET=crm-recordings

# Phone Gateway
PHONE_GATEWAY_API_KEY=xxx
PHONE_GATEWAY_API_URL=https://api.xxx.com

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## 十、依赖清单

```json
{
  "dependencies": {
    "next": "16.1.1",
    "react": "19.2.3",
    "react-dom": "19.2.3",
    "typescript": "^5.0.0",
    
    "@supabase/supabase-js": "2.95.3",
    "drizzle-orm": "0.45.1",
    "pg": "8.16.3",
    
    "coze-coding-dev-sdk": "0.7.17",
    
    "@aws-sdk/client-s3": "3.958.0",
    
    "react-hook-form": "7.70.0",
    "zod": "4.3.5",
    "@hookform/resolvers": "5.2.2",
    
    "date-fns": "4.1.0",
    "recharts": "2.15.4",
    "cmdk": "1.1.1",
    "sonner": "2.0.7",
    
    "tailwindcss": "^4.0.0",
    "@radix-ui/react-dialog": "latest",
    "@radix-ui/react-dropdown-menu": "latest",
    "@radix-ui/react-select": "latest",
    "@radix-ui/react-tabs": "latest",
    "lucide-react": "0.468.0",
    "next-themes": "0.4.6"
  },
  "devDependencies": {
    "drizzle-kit": "latest",
    "@types/pg": "latest",
    "@types/react": "latest",
    "@types/node": "latest",
    "eslint": "latest",
    "prettier": "latest"
  }
}
```

---

*文档版本：v3.0*
*最后更新：2026-03-06*