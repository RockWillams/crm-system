'use client';

import { useState } from 'react';
import { Users, Phone, TrendingUp, MessageSquare, ArrowUpRight, Calendar } from 'lucide-react';

const stats = [
  { label: '总客户数', value: '12,846', change: '+12%', icon: Users },
  { label: '本月通话', value: '8,234', change: '+8%', icon: Phone },
  { label: '高意向客户', value: '156', change: '+23%', icon: TrendingUp },
  { label: '已加微信', value: '89', change: '+15%', icon: MessageSquare },
];

const funnelData = [
  { label: '外呼客户', value: 1000, color: 'bg-blue-500' },
  { label: '接通客户', value: 680, color: 'bg-blue-400' },
  { label: '有意向', value: 245, color: 'bg-blue-300' },
  { label: '加微信', value: 89, color: 'bg-blue-200' },
];

const intentionData = [
  { label: '高意向', value: 156, percentage: 23, color: 'text-red-600', dot: 'bg-red-500' },
  { label: '中意向', value: 245, percentage: 36, color: 'text-orange-600', dot: 'bg-orange-500' },
  { label: '低意向', value: 189, percentage: 28, color: 'text-yellow-600', dot: 'bg-yellow-500' },
  { label: '无意向', value: 89, percentage: 13, color: 'text-gray-600', dot: 'bg-gray-500' },
];

const callTrendData = [
  { date: '03-01', calls: 280, connected: 185 },
  { date: '03-02', calls: 320, connected: 215 },
  { date: '03-03', calls: 295, connected: 198 },
  { date: '03-04', calls: 340, connected: 228 },
  { date: '03-05', calls: 310, connected: 205 },
  { date: '03-06', calls: 355, connected: 242 },
  { date: '03-07', calls: 342, connected: 233 },
];

export default function StatsPage() {
  const [timeRange, setTimeRange] = useState('week');

  const maxCalls = Math.max(...callTrendData.map(d => d.calls));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">数据统计</h1>
          <p className="text-sm text-muted-foreground mt-1">
            系统运营数据概览
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="h-9 px-3 rounded-md border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="week">最近 7 天</option>
            <option value="month">最近 30 天</option>
            <option value="quarter">本季度</option>
          </select>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-card rounded-xl border p-5 shadow-sm hover:shadow-md transition-all">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
                <stat.icon className="w-5 h-5 text-blue-600" />
              </div>
              <span className="text-xs font-semibold text-green-600 bg-green-50 px-2 py-1 rounded-full">
                {stat.change} 较上月
              </span>
            </div>
            <p className="text-2xl font-semibold text-foreground">{stat.value}</p>
            <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Funnel Chart */}
        <div className="card">
          <div className="card-header">
            <h2 className="font-semibold text-foreground">转化漏斗</h2>
          </div>
          <div className="card-body space-y-4">
            {funnelData.map((item, index) => (
              <div key={item.label} className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-foreground">{item.label}</span>
                  <span className="text-sm font-semibold text-foreground">{item.value}</span>
                </div>
                <div className="w-full h-8 bg-secondary rounded-lg overflow-hidden">
                  <div 
                    className={`h-full ${item.color} transition-all duration-500`}
                    style={{ width: `${(item.value / funnelData[0].value) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Intention Distribution */}
        <div className="card">
          <div className="card-header">
            <h2 className="font-semibold text-foreground">意向分布</h2>
          </div>
          <div className="card-body">
            <div className="space-y-4">
              {intentionData.map((item) => (
                <div key={item.label} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className={`w-2.5 h-2.5 rounded-full ${item.dot}`} />
                    <span className="text-sm text-foreground">{item.label}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className={`text-sm font-medium ${item.color}`}>{item.value}</span>
                    <span className="text-sm text-muted-foreground w-10 text-right">{item.percentage}%</span>
                  </div>
                </div>
              ))}
            </div>
            
            {/* Simple Bar Chart */}
            <div className="mt-6 flex items-end gap-2 h-32">
              {intentionData.map((item) => (
                <div key={item.label} className="flex-1 flex flex-col items-center gap-2">
                  <div 
                    className={`w-full rounded-t-md ${item.dot}`}
                    style={{ height: `${item.percentage * 2}px` }}
                  />
                  <span className="text-xs text-muted-foreground">{item.percentage}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Call Trend */}
        <div className="card lg:col-span-2">
          <div className="card-header flex items-center justify-between">
            <h2 className="font-semibold text-foreground">通话趋势</h2>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-blue-600" />
                <span className="text-xs text-muted-foreground">总通话</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-green-500" />
                <span className="text-xs text-muted-foreground">已接通</span>
              </div>
            </div>
          </div>
          <div className="card-body">
            <div className="flex items-end gap-4 h-48">
              {callTrendData.map((item) => (
                <div key={item.date} className="flex-1 flex flex-col items-center gap-2">
                  <div className="w-full flex gap-1 items-end h-40">
                    <div 
                      className="flex-1 bg-blue-600 rounded-t-md transition-all duration-300"
                      style={{ height: `${(item.calls / maxCalls) * 100}%` }}
                    />
                    <div 
                      className="flex-1 bg-green-500 rounded-t-md transition-all duration-300"
                      style={{ height: `${(item.connected / maxCalls) * 100}%` }}
                    />
                  </div>
                  <span className="text-xs text-muted-foreground">{item.date}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="card">
        <div className="card-header">
          <h2 className="font-semibold text-foreground">团队绩效</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>排名</th>
                <th>销售员</th>
                <th>通话数</th>
                <th>接通数</th>
                <th>高意向</th>
                <th>加微信</th>
                <th>成交数</th>
                <th>完成率</th>
              </tr>
            </thead>
            <tbody>
              {[
                { name: '张三', calls: 520, connected: 352, high: 45, wechat: 28, deals: 12, rate: 95 },
                { name: '李四', calls: 485, connected: 318, high: 38, wechat: 22, deals: 10, rate: 88 },
                { name: '王五', calls: 468, connected: 305, high: 35, wechat: 20, deals: 9, rate: 85 },
                { name: '赵六', calls: 445, connected: 289, high: 32, wechat: 18, deals: 8, rate: 82 },
                { name: '孙七', calls: 420, connected: 275, high: 28, wechat: 15, deals: 7, rate: 78 },
              ].map((person, index) => (
                <tr key={person.name}>
                  <td>
                    <div className="flex items-center gap-2">
                      {index === 0 ? (
                        <span className="w-6 h-6 rounded-full bg-yellow-500 flex items-center justify-center text-white text-xs font-bold">1</span>
                      ) : index === 1 ? (
                        <span className="w-6 h-6 rounded-full bg-gray-400 flex items-center justify-center text-white text-xs font-bold">2</span>
                      ) : index === 2 ? (
                        <span className="w-6 h-6 rounded-full bg-orange-500 flex items-center justify-center text-white text-xs font-bold">3</span>
                      ) : (
                        <span className="w-6 h-6 rounded-full bg-secondary flex items-center justify-center text-foreground text-xs font-bold">{index + 1}</span>
                      )}
                    </div>
                  </td>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white font-semibold text-sm">
                        {person.name[0]}
                      </div>
                      <span className="font-medium text-foreground">{person.name}</span>
                    </div>
                  </td>
                  <td className="font-medium">{person.calls}</td>
                  <td className="text-green-600 font-medium">{person.connected}</td>
                  <td className="text-orange-600 font-medium">{person.high}</td>
                  <td className="text-cyan-600 font-medium">{person.wechat}</td>
                  <td className="font-semibold">{person.deals}</td>
                  <td>
                    <div className="flex items-center gap-2">
                      <div className="w-24 h-1.5 bg-secondary rounded-full overflow-hidden">
                        <div className="h-full bg-blue-600 rounded-full" style={{ width: `${person.rate}%` }} />
                      </div>
                      <span className="text-sm font-medium">{person.rate}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
