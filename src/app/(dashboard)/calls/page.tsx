'use client';

import { useState } from 'react';
import { Download, Volume2, Play, Calendar, Clock, TrendingUp, Phone, Search, Filter } from 'lucide-react';

const calls = [
  { id: '1', name: '张先生', phone: '138****1234', company: '科技有限公司', status: 'connected', duration: '2 分 5 秒', intention: 'high', recording: true, time: '10:30', date: '今天' },
  { id: '2', name: '李女士', phone: '139****5678', company: '贸易集团', status: 'no_answer', duration: '-', intention: null, recording: false, time: '10:25', date: '今天' },
  { id: '3', name: '王总', phone: '136****9012', company: '投资公司', status: 'connected', duration: '3 分钟', intention: 'medium', recording: true, time: '10:15', date: '今天' },
  { id: '4', name: '陈经理', phone: '137****3456', company: '', status: 'busy', duration: '-', intention: null, recording: false, time: '10:00', date: '今天' },
  { id: '5', name: '刘总', phone: '135****7890', company: '咨询公司', status: 'connected', duration: '1 分 35 秒', intention: 'low', recording: true, time: '09:45', date: '今天' },
  { id: '6', name: '赵先生', phone: '134****2345', company: '制造厂', status: 'connected', duration: '4 分 12 秒', intention: 'high', recording: true, time: '09:30', date: '今天' },
];

const stats = [
  { label: '今日通话', value: '342', change: '+12%', icon: Phone, color: 'blue' },
  { label: '接通率', value: '68%', change: '+5%', icon: TrendingUp, color: 'green' },
  { label: '平均时长', value: '2:15', change: '+8s', icon: Clock, color: 'purple' },
  { label: '高意向客户', value: '156', change: '+23%', icon: Calendar, color: 'orange' },
];

export default function CallsPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');

  const filteredCalls = calls.filter(call => {
    const matchSearch = search === '' || 
      call.name.toLowerCase().includes(search.toLowerCase()) || 
      call.phone.includes(search) ||
      call.company?.toLowerCase().includes(search.toLowerCase());
    
    const matchStatus = statusFilter === '' || call.status === statusFilter;
    
    return matchSearch && matchStatus;
  });

  const getStatusBadge = (status: string) => {
    const config = {
      connected: { bg: 'bg-green-50', text: 'text-green-600', label: '已接通', dot: 'bg-green-500' },
      no_answer: { bg: 'bg-red-50', text: 'text-red-600', label: '未接听', dot: 'bg-red-500' },
      busy: { bg: 'bg-orange-50', text: 'text-orange-600', label: '占线', dot: 'bg-orange-500' },
      rejected: { bg: 'bg-red-50', text: 'text-red-600', label: '拒接', dot: 'bg-red-500' },
    };
    const { bg, text, label, dot } = config[status as keyof typeof config];
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${bg} ${text}`}>
        <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
        {label}
      </span>
    );
  };

  const getIntentionBadge = (intention: string | null) => {
    if (!intention) return null;
    const config = {
      high: { bg: 'bg-red-50', text: 'text-red-600', label: '高意向' },
      medium: { bg: 'bg-orange-50', text: 'text-orange-600', label: '中意向' },
      low: { bg: 'bg-yellow-50', text: 'text-yellow-600', label: '低意向' },
    };
    const { bg, text, label } = config[intention as keyof typeof config];
    return (
      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${bg} ${text}`}>
        {label}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">通话记录</h1>
          <p className="text-sm text-muted-foreground mt-1">
            今日通话 <span className="font-semibold text-foreground">342</span> 次，接通率 <span className="font-semibold text-green-600">68%</span>
          </p>
        </div>
        <button className="btn btn-primary">
          <Download className="w-4 h-4" />
          <span>导出报表</span>
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-card rounded-xl border p-5 shadow-sm hover:shadow-md transition-all">
            <div className="flex items-center justify-between mb-3">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                stat.color === 'blue' ? 'bg-blue-50 text-blue-600' :
                stat.color === 'green' ? 'bg-green-50 text-green-600' :
                stat.color === 'purple' ? 'bg-purple-50 text-purple-600' :
                'bg-orange-50 text-orange-600'
              }`}>
                <stat.icon className="w-5 h-5" />
              </div>
              <span className="text-xs font-semibold text-green-600 bg-green-50 px-2 py-1 rounded-full">{stat.change}</span>
            </div>
            <p className="text-2xl font-semibold text-foreground">{stat.value}</p>
            <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setStatusFilter('')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                statusFilter === '' ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground hover:bg-secondary/80'
              }`}
            >
              全部
            </button>
            <button
              onClick={() => setStatusFilter('connected')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                statusFilter === 'connected' ? 'bg-green-600 text-white' : 'bg-secondary text-muted-foreground hover:bg-secondary/80'
              }`}
            >
              已接通
            </button>
            <button
              onClick={() => setStatusFilter('no_answer')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                statusFilter === 'no_answer' ? 'bg-red-600 text-white' : 'bg-secondary text-muted-foreground hover:bg-secondary/80'
              }`}
            >
              未接听
            </button>
            <button
              onClick={() => setStatusFilter('busy')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                statusFilter === 'busy' ? 'bg-orange-600 text-white' : 'bg-secondary text-muted-foreground hover:bg-secondary/80'
              }`}
            >
              占线
            </button>
          </div>
          
          <div className="relative flex-1 max-w-md ml-auto">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="搜索姓名、电话、公司..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-9 pl-9 pr-4 rounded-md border bg-card text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all"
            />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th className="w-[250px]">客户信息</th>
                <th className="w-[140px]">联系电话</th>
                <th className="w-[120px]">状态</th>
                <th className="w-[100px]">时长</th>
                <th className="w-[100px]">意向度</th>
                <th className="w-[120px]">录音</th>
                <th className="w-[120px]">时间</th>
                <th className="w-[100px]"></th>
              </tr>
            </thead>
            <tbody>
              {filteredCalls.map((call) => (
                <tr key={call.id} className="group">
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white font-semibold text-sm">
                        <span>{call.name[0]}</span>
                      </div>
                      <div>
                        <span className="font-medium text-foreground block">{call.name}</span>
                        <span className="text-xs text-muted-foreground">{call.company || '个人客户'}</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="font-mono text-sm text-foreground">{call.phone}</span>
                  </td>
                  <td>{getStatusBadge(call.status)}</td>
                  <td>
                    <span className="text-sm font-medium text-foreground">{call.duration}</span>
                  </td>
                  <td>{getIntentionBadge(call.intention)}</td>
                  <td>
                    {call.recording ? (
                      <button className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-blue-50 text-blue-600 text-xs font-medium hover:bg-blue-100 transition-all">
                        <Play className="w-3.5 h-3.5" />
                        <span>播放</span>
                      </button>
                    ) : (
                      <span className="text-sm text-muted-foreground">无录音</span>
                    )}
                  </td>
                  <td>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-foreground">{call.time}</span>
                      <span className="text-xs text-muted-foreground">{call.date}</span>
                    </div>
                  </td>
                  <td>
                    <button className="btn btn-sm btn-outline opacity-0 group-hover:opacity-100 transition-opacity">
                      详情
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
      {/* Pagination */}
      <div className="flex items-center justify-between px-2">
        <p className="text-sm text-muted-foreground">
          显示 <span className="font-medium text-foreground">1</span> 到 <span className="font-medium text-foreground">{filteredCalls.length}</span> 条，共 <span className="font-medium text-foreground">342</span> 条记录
        </p>
        <div className="flex items-center gap-2">
          <button className="btn btn-sm btn-outline" disabled>上一页</button>
          <button className="btn btn-sm btn-primary">1</button>
          <button className="btn btn-sm btn-outline">2</button>
          <button className="btn btn-sm btn-outline">3</button>
          <span className="text-sm text-muted-foreground">...</span>
          <button className="btn btn-sm btn-outline">58</button>
          <button className="btn btn-sm btn-outline">下一页</button>
        </div>
      </div>
    </div>
  );
}
