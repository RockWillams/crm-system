'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';

export default function NewCallTaskPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    name: '',
    description: '',
    callerNumber: '',
    scriptId: '',
    maxConcurrent: 5,
    retryTimes: 3,
    greeting: '您好，我是XX公司的智能客服，打扰您几分钟可以吗？',
    questions: [{ id: 'q1', text: '', type: 'single' as const, options: [''] }],
    intentionRules: { high: '', medium: '', low: '' },
  });

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="apple-page-title">创建外呼任务</h1>
          <p className="apple-page-subtitle">配置 AI 语音外呼任务</p>
        </div>
      </div>

      {/* 步骤指示器 */}
      <div className="flex items-center gap-2">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex items-center">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              step >= s ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-500'
            }`}>
              {s}
            </div>
            {s < 3 && <div className={`w-16 h-1 ${step > s ? 'bg-blue-500' : 'bg-gray-100'}`} />}
          </div>
        ))}
      </div>

      {/* 步骤1: 基本信息 */}
      {step === 1 && (
        <Card>
          <CardHeader>
            <CardTitle>基本信息</CardTitle>
            <CardDescription>设置任务名称和外呼号码</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">任务名称 *</label>
              <Input
                placeholder="例如：产品推广外呼"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">任务描述</label>
              <textarea
                className="w-full min-h-[80px] rounded-xl border border-input bg-background px-4 py-2 text-sm resize-none"
                placeholder="描述任务目标..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">外呼号码 *</label>
              <Input
                placeholder="400-123-4567"
                value={form.callerNumber}
                onChange={(e) => setForm({ ...form, callerNumber: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">最大并发</label>
                <Input
                  type="number"
                  value={form.maxConcurrent}
                  onChange={(e) => setForm({ ...form, maxConcurrent: Number(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">重试次数</label>
                <Input
                  type="number"
                  value={form.retryTimes}
                  onChange={(e) => setForm({ ...form, retryTimes: Number(e.target.value) })}
                />
              </div>
            </div>
            <div className="flex justify-end">
              <Button onClick={() => setStep(2)}>下一步</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* 步骤2: 对话脚本 */}
      {step === 2 && (
        <Card>
          <CardHeader>
            <CardTitle>对话脚本</CardTitle>
            <CardDescription>配置 AI 机器人的对话流程</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">开场白</label>
              <textarea
                className="w-full min-h-[60px] rounded-xl border border-input bg-background px-4 py-2 text-sm resize-none"
                value={form.greeting}
                onChange={(e) => setForm({ ...form, greeting: e.target.value })}
              />
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">问题列表</label>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setForm({
                    ...form,
                    questions: [...form.questions, { id: `q${form.questions.length + 1}`, text: '', type: 'single', options: [''] }]
                  })}
                >
                  <Plus className="w-4 h-4 mr-1" />
                  添加问题
                </Button>
              </div>
              {form.questions.map((q, i) => (
                <div key={q.id} className="p-4 bg-muted rounded-xl space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">Q{i + 1}</span>
                    <Input
                      className="flex-1"
                      placeholder="输入问题..."
                      value={q.text}
                      onChange={(e) => {
                        const newQs = [...form.questions];
                        newQs[i].text = e.target.value;
                        setForm({ ...form, questions: newQs });
                      }}
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        const newQs = form.questions.filter((_, idx) => idx !== i);
                        setForm({ ...form, questions: newQs });
                      }}
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">意向判断关键词</label>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-xs text-red-500">高意向</label>
                  <Input
                    placeholder="很感兴趣, 想了解更多"
                    value={form.intentionRules.high}
                    onChange={(e) => setForm({
                      ...form,
                      intentionRules: { ...form.intentionRules, high: e.target.value }
                    })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-orange-500">中意向</label>
                  <Input
                    placeholder="先看看, 有需要联系"
                    value={form.intentionRules.medium}
                    onChange={(e) => setForm({
                      ...form,
                      intentionRules: { ...form.intentionRules, medium: e.target.value }
                    })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-yellow-500">低意向</label>
                  <Input
                    placeholder="不需要, 没兴趣"
                    value={form.intentionRules.low}
                    onChange={(e) => setForm({
                      ...form,
                      intentionRules: { ...form.intentionRules, low: e.target.value }
                    })}
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-between">
              <Button variant="secondary" onClick={() => setStep(1)}>上一步</Button>
              <Button onClick={() => setStep(3)}>下一步</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* 步骤3: 选择客户 */}
      {step === 3 && (
        <Card>
          <CardHeader>
            <CardTitle>选择客户</CardTitle>
            <CardDescription>选择要外呼的客户列表</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-8 bg-muted rounded-xl text-center">
              <p className="text-muted-foreground mb-4">选择要外呼的客户</p>
              <Button variant="outline">
                <Plus className="w-4 h-4 mr-2" />
                从客户列表选择
              </Button>
            </div>
            <p className="text-sm text-muted-foreground text-center">
              或上传客户名单文件
            </p>
            <div className="flex justify-between">
              <Button variant="secondary" onClick={() => setStep(2)}>上一步</Button>
              <Button>创建任务</Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}