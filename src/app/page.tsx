'use client';

import { useState } from 'react';
import Link from 'next/link';
import { 
  Target, TrendingUp, Clock, DollarSign, ArrowUpRight, ArrowDownRight,
  Phone, MessageSquare, Star, Zap, BarChart3, AlertCircle, CheckCircle2,
  Search, Filter, Plus, Calendar, Users, Activity
} from 'lucide-react';

// 核心业务指标 - 聚焦收入相关
const kpis = [
  { 
    label: '今日成交', 
    value: 3, 
    target: 5, 
    unit: '单', 
    change: '+1', 
    trend: 'up',
    revenue: '45,000',
    icon: DollarSign,
    color: 'green',
    insight: '今日目标完成 60%，预计本月可超额完成'
  },
  { 
    label: '高意向客户', 
    value: 23, 
    target: 20, 
    unit: '个', 
    change: '+5', 
    trend: 'up',
    revenue: '预估 350,000',
    icon: Star,
    color: 'orange',
    insight: '比上周增加 5 个，建议优先跟进'
  },
  { 
    label: '今日通话', 
    value: 32, 
    target: 50, 
    unit: '通', 
    change: '-8', 
    trend: 'down',
    revenue: '转化率 18%',
    icon: Phone,
    color: 'blue',
    insight: '当前完成率 64%，需在 18:00 前完成 18 通'
  },
  { 
    label: '待跟进', 
    value: 8, 
    target: 15, 
    unit: '个', 
    change: '-3', 
    trend: 'down',
    revenue: '预计成交 2 单',
    icon: Clock,
    color: 'purple',
    insight: '3 个高意向客户待跟进，今日必须联系'
  },
];

// 智能推荐 - 告诉用户现在应该做什么
const smartRecommendations = [
  { 
    priority: 'high', 
    type: 'call',
    title: '立即联系张先生', 
    reason: '高意向客户，昨天表示有兴趣，最佳跟进时机', 
    value: '预估成交 80,000',
    action: '立即呼叫',
    customer: '张先生',
    phone: '138****1234',
    company: '科技有限公司',
    lastContact: '昨天 15:30',
    intention: 'high'
  },
  { 
    priority: 'high', 
    type: 'followup',
    title: '回访李女士', 
    reason: '已发送资料 3 天，需要确认意向', 
    value: '预估成交 50,000',
    action: '发送消息',
    customer: '李女士',
    phone: '139****5678',
    company: '贸易集团',
    lastContact: '3 天前',
    intention: 'medium'
  },
  { 
    priority: 'medium', 
    type: 'call',
    title: '联系王总', 
    reason: '承诺今天回复，需要确认', 
    value: '预估成交 120,000',
    action: '立即呼叫',
    customer: '王总',
    phone: '136****9012',
    company: '投资公司',
    lastContact: '昨天 17:00',
    intention: 'high'
  },
];

// 转化漏斗 - 关注转化效率
const funnelData = [
  { stage: '外呼客户', count: 1000, rate: 100, color: 'bg-blue-600' },
  { stage: '接通客户', count: 680, rate: 68, color: 'bg-blue-500' },
  { stage: '有意向', count: 245, rate: 36, color: 'bg-orange-500' },
  { stage: '加微信', count: 89, rate: 36, color: 'bg-green-500' },
  { stage: '成交', count: 16, rate: 18, color: 'bg-green-600' },
];

// 业绩预测 - 基于当前数据预测本月结果
const forecast = {
  currentRevenue: 45000,
  predictedRevenue: 380000,
  targetRevenue: 350000,
  achievementRate: 109,
  dailyAverage: 15000,
  remainingDays: 24,
  insight: '按当前进度，预计本月可超额完成 8.6%'
};

// 最佳外呼时段分析
const bestCallTimes = [
  { time: '09:00-10:00', rate: 72, calls: 45, label: '接通率高' },
  { time: '10:00-11:00', rate: 68, calls: 52, label: '推荐' },
  { time: '11:00-12:00', rate: 45, calls: 38, label: '一般' },
  { time: '14:00-15:00', rate: 58, calls: 48, label: '推荐' },
  { time: '15:00-16:00', rate: 65, calls: 55, label: '推荐' },
  { time: '16:00-17:00', rate: 52, calls: 42, label: '一般' },
];

function getPriorityColor(priority: string) {
  return priority === 'high' ? 'border-l-4 border-l-red-500' : 'border-l-4 border-l-orange-500';
}

function getIntentionBadge(intention: string) {
  const config = {
    high: { bg: 'bg-red-50', text: 'text-red-600', label: '高意向' },
    medium: { bg: 'bg-orange-50', text: 'text-orange-600', label: '中意向' },
    low: { bg: 'bg-gray-50', text: 'text-gray-600', label: '低意向' },
  };
  const { bg, text, label } = config[intention as keyof typeof config];
  return (
    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${bg} ${text}`}>
      {label}
    </span>
  );
}

export default function HomePage() {
  const [selectedAction, setSelectedAction] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      {/* 头部 - 业务目标导向 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">业务概览</h1>
          <p className="text-sm text-muted-foreground mt-1">
            本月目标：<span className="font-semibold text-green-600">350,000 元</span> · 
            已完成：<span className="font-semibold text-blue-600">45,000 元</span> · 
            完成率：<span className="font-semibold text-blue-600">12.9%</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button className="btn btn-secondary">
            <BarChart3 className="w-4 h-4" />
            <span>业绩报表</span>
          </button>
          <button className="btn btn-primary">
            <Phone className="w-4 h-4" />
            <span>开始外呼</span>
          </button>
        </div>
      </div>

      {/* 核心业务指标 - 聚焦收入 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="card p-5 hover:shadow-md transition-all">
            <div className="flex items-start justify-between mb-3">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                kpi.color === 'green' ? 'bg-green-50 text-green-600' :
                kpi.color === 'blue' ? 'bg-blue-50 text-blue-600' :
                kpi.color === 'orange' ? 'bg-orange-50 text-orange-600' :
                'bg-purple-50 text-purple-600'
              }`}>
                <kpi.icon className="w-5 h-5" />
              </div>
              <div className="flex items-center gap-1">
                {kpi.trend === 'up' ? (
                  <ArrowUpRight className="w-4 h-4 text-green-600" />
                ) : (
                  <ArrowDownRight className="w-4 h-4 text-red-600" />
                )}
                <span className={`text-xs font-semibold ${
                  kpi.trend === 'up' ? 'text-green-600' : 'text-red-600'
                }`}>{kpi.change}</span>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-baseline gap-2">
                <p className="text-2xl font-semibold text-foreground">{kpi.value}</p>
                <p className="text-sm text-muted-foreground">/ {kpi.target} {kpi.unit}</p>
              </div>
              <div className="w-full h-1.5 bg-secondary rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-300 ${
                    (kpi.value / kpi.target) >= 0.8 ? 'bg-green-500' :
                    (kpi.value / kpi.target) >= 0.5 ? 'bg-blue-500' :
                    'bg-orange-500'
                  }`}
                  style={{ width: `${(kpi.value / kpi.target) * 100}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">{kpi.revenue}</span>
                <span className={kpi.trend === 'up' ? 'text-green-600' : 'text-red-600'}>
                  {kpi.insight}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 智能推荐 + 转化漏斗 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 智能推荐 - 告诉用户现在应该做什么 */}
        <div className="lg:col-span-2 card overflow-hidden">
          <div className="card-header flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-muted-foreground" />
              <h2 className="font-semibold text-foreground">智能推荐</h2>
            </div>
            <span className="text-xs text-muted-foreground">基于 AI 分析</span>
          </div>
          <div className="divide-y">
            {smartRecommendations.map((rec, index) => (
              <div 
                key={index}
                className={`p-4 hover:bg-secondary transition-all cursor-pointer ${getPriorityColor(rec.priority)} ${
                  selectedAction === rec.customer ? 'bg-secondary' : ''
                }`}
                onClick={() => setSelectedAction(selectedAction === rec.customer ? null : rec.customer)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3 flex-1">
                    <div className={`w-2 h-2 rounded-full mt-2 ${
                      rec.priority === 'high' ? 'bg-red-500' : 'bg-orange-500'
                    }`} />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-medium text-foreground">{rec.title}</p>
                        {getIntentionBadge(rec.intention)}
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{rec.reason}</p>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span>📞 {rec.phone}</span>
                        <span>🏢 {rec.company}</span>
                        <span>🕐 最后联系：{rec.lastContact}</span>
                        <span className="text-green-600 font-medium">💰 {rec.value}</span>
                      </div>
                    </div>
                  </div>
                  <button 
                    className={`btn btn-sm ${
                      rec.type === 'call' ? 'btn-primary' : 'btn-secondary'
                    }`}
                    onClick={(e) => {
                      e.stopPropagation();
                      // 执行操作
                    }}
                  >
                    {rec.action === '立即呼叫' ? <Phone className="w-3.5 h-3.5" /> : <MessageSquare className="w-3.5 h-3.5" />}
                    {rec.action}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 转化漏斗 */}
        <div className="card">
          <div className="card-header">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-muted-foreground" />
              <h2 className="font-semibold text-foreground">转化漏斗</h2>
            </div>
          </div>
          <div className="p-4 space-y-3">
            {funnelData.map((stage, index) => (
              <div key={stage.stage} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-foreground">{stage.stage}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-foreground">{stage.count}</span>
                    <span className="text-xs text-muted-foreground w-8 text-right">{stage.rate}%</span>
                  </div>
                </div>
                <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
                  <div 
                    className={`h-full ${stage.color} transition-all duration-300`}
                    style={{ width: `${stage.rate}%` }}
                  />
                </div>
              </div>
            ))}
            <div className="pt-3 mt-3 border-t">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">整体转化率</span>
                <span className="font-semibold text-green-600">1.6%</span>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                行业平均：1.2% · 你高于平均 <span className="text-green-600">33%</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 业绩预测 + 最佳外呼时段 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 业绩预测 */}
        <div className="card">
          <div className="card-header flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-muted-foreground" />
              <h2 className="font-semibold text-foreground">业绩预测</h2>
            </div>
            <span className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full">
              预计超额 8.6%
            </span>
          </div>
          <div className="p-6">
            <div className="flex items-end justify-between mb-4">
              <div>
                <p className="text-sm text-muted-foreground">本月目标</p>
                <p className="text-2xl font-semibold text-foreground">{forecast.targetRevenue.toLocaleString()} 元</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">预计完成</p>
                <p className="text-2xl font-semibold text-green-600">{forecast.predictedRevenue.toLocaleString()} 元</p>
              </div>
            </div>
            <div className="w-full h-3 bg-secondary rounded-full overflow-hidden mb-4">
              <div 
                className="h-full bg-gradient-to-r from-blue-500 to-green-500 transition-all duration-300"
                style={{ width: `${forecast.achievementRate}%` }}
              />
            </div>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-xs text-muted-foreground">已完成</p>
                <p className="text-lg font-semibold text-foreground">{forecast.currentRevenue.toLocaleString()} 元</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">剩余天数</p>
                <p className="text-lg font-semibold text-foreground">{forecast.remainingDays} 天</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">日均需完成</p>
                <p className="text-lg font-semibold text-blue-600">{forecast.dailyAverage.toLocaleString()} 元</p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground mt-4 bg-blue-50 p-3 rounded-lg">
              💡 {forecast.insight}
            </p>
          </div>
        </div>

        {/* 最佳外呼时段 */}
        <div className="card">
          <div className="card-header flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-muted-foreground" />
              <h2 className="font-semibold text-foreground">最佳外呼时段</h2>
            </div>
            <span className="text-xs text-muted-foreground">基于近 7 天数据</span>
          </div>
          <div className="p-4">
            <div className="space-y-3">
              {bestCallTimes.map((slot) => (
                <div key={slot.time} className="flex items-center gap-3">
                  <div className="w-24 text-sm text-foreground">{slot.time}</div>
                  <div className="flex-1">
                    <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-300 ${
                          slot.rate >= 65 ? 'bg-green-500' :
                          slot.rate >= 55 ? 'bg-blue-500' :
                          'bg-gray-400'
                        }`}
                        style={{ width: `${slot.rate}%` }}
                      />
                    </div>
                  </div>
                  <div className="w-16 text-right">
                    <span className={`text-sm font-medium ${
                      slot.rate >= 65 ? 'text-green-600' :
                      slot.rate >= 55 ? 'text-blue-600' :
                      'text-gray-500'
                    }`}>{slot.rate}%</span>
                  </div>
                  <div className="w-20 text-right">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      slot.label === '推荐' ? 'bg-green-50 text-green-600' :
                      slot.label === '接通率高' ? 'bg-blue-50 text-blue-600' :
                      'bg-gray-100 text-gray-600'
                    }`}>{slot.label}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 p-3 bg-green-50 rounded-lg">
              <p className="text-sm text-green-700">
                💡 <strong>建议：</strong>当前 19:48，已过最佳外呼时段。建议明天 09:00-10:00 或 15:00-16:00 集中外呼，接通率可达 65%+
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
