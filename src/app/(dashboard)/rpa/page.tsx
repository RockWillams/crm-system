'use client';

import { useState } from 'react';
import { Plus, QrCode, Play, Pause, Trash2, Search, Filter, Users, CheckCircle, XCircle } from 'lucide-react';

const accounts = [
  { id: '1', name: '客服账号 1', phone: '138****1234', status: 'logged_in', todayAdded: 23, totalAdded: 156 },
  { id: '2', name: '客服账号 2', phone: '139****5678', status: 'qr_ready', todayAdded: 0, totalAdded: 89 },
  { id: '3', name: '客服账号 3', phone: '136****9012', status: 'expired', todayAdded: 15, totalAdded: 201 },
];

const rpaTasks = [
  { id: '1', name: '高意向客户加微信', status: 'running', progress: 45, total: 30, success: 12, fail: 3 },
  { id: '2', name: '产品推广跟进', status: 'pending', progress: 0, total: 50, success: 0, fail: 0 },
  { id: '3', name: '老客户维护', status: 'completed', progress: 100, total: 100, success: 68, fail: 12 },
  { id: '4', name: '新客户开发', status: 'running', progress: 62, total: 80, success: 35, fail: 8 },
];

const stats = [
  { label: '总任务数', value: '4', change: '', icon: Users, color: 'blue' },
  { label: '执行中', value: '1', change: '', icon: Play, color: 'green' },
  { label: '总呼叫数', value: '430', change: '', icon: Users, color: 'purple' },
  { label: '高意向客户', value: '43', change: '', icon: CheckCircle, color: 'orange' },
];

export default function RpaPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');

  const filteredTasks = rpaTasks.filter(task => {
    const matchSearch = search === '' || task.name.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === '' || task.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const getStatusBadge = (status: string) => {
    const config = {
      running: { bg: 'bg-blue-50', text: 'text-blue-600', label: '执行中', dot: 'bg-blue-500' },
      pending: { bg: 'bg-gray-100', text: 'text-gray-600', label: '待执行', dot: 'bg-gray-500' },
      completed: { bg: 'bg-green-50', text: 'text-green-600', label: '已完成', dot: 'bg-green-500' },
      cancelled: { bg: 'bg-red-50', text: 'text-red-600', label: '已取消', dot: 'bg-red-500' },
    };
    const { bg, text, label, dot } = config[status as keyof typeof config];
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${bg} ${text}`}>
        <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
        {label}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">RPA 自动化</h1>
          <p className="text-sm text-muted-foreground mt-1">
            自动添加高意向客户微信
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button className="btn btn-secondary">
            <Plus className="w-4 h-4" />
            <span>添加账号</span>
          </button>
          <button className="btn btn-primary">
            <Plus className="w-4 h-4" />
            <span>创建任务</span>
          </button>
        </div>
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
            </div>
            <p className="text-2xl font-semibold text-foreground">{stat.value}</p>
            <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* WeChat Accounts */}
      <div className="card">
        <div className="card-header">
          <h2 className="font-semibold text-foreground">微信账号</h2>
        </div>
        <div className="card-body">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {accounts.map((account) => (
              <div key={account.id} className="border rounded-xl p-4 space-y-3 hover:shadow-md transition-all">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center">
                      <QrCode className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground text-sm">{account.name}</p>
                      <p className="text-xs text-muted-foreground font-mono">{account.phone}</p>
                    </div>
                  </div>
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                    account.status === 'logged_in' ? 'bg-green-50 text-green-600' :
                    account.status === 'qr_ready' ? 'bg-blue-50 text-blue-600' :
                    'bg-yellow-50 text-yellow-600'
                  }`}>
                    {account.status === 'logged_in' ? '已登录' : account.status === 'qr_ready' ? '待扫码' : '已过期'}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2 bg-secondary rounded-lg">
                    <p className="text-xs text-muted-foreground">今日添加</p>
                    <p className="font-semibold text-green-600">{account.todayAdded}</p>
                  </div>
                  <div className="p-2 bg-secondary rounded-lg">
                    <p className="text-xs text-muted-foreground">总添加</p>
                    <p className="font-semibold text-foreground">{account.totalAdded}</p>
                  </div>
                </div>
                {account.status === 'qr_ready' && (
                  <button className="w-full btn btn-brand">
                    <QrCode className="w-4 h-4" />
                    <span>扫码登录</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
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
              onClick={() => setStatusFilter('running')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                statusFilter === 'running' ? 'bg-blue-600 text-white' : 'bg-secondary text-muted-foreground hover:bg-secondary/80'
              }`}
            >
              执行中
            </button>
            <button
              onClick={() => setStatusFilter('pending')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                statusFilter === 'pending' ? 'bg-gray-600 text-white' : 'bg-secondary text-muted-foreground hover:bg-secondary/80'
              }`}
            >
              待执行
            </button>
            <button
              onClick={() => setStatusFilter('completed')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                statusFilter === 'completed' ? 'bg-green-600 text-white' : 'bg-secondary text-muted-foreground hover:bg-secondary/80'
              }`}
            >
              已完成
            </button>
          </div>
          
          <div className="relative flex-1 max-w-md ml-auto">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="搜索任务名称..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-9 pl-9 pr-4 rounded-md border bg-card text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all"
            />
          </div>
        </div>
      </div>

      {/* RPA Tasks Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th className="w-[250px]">任务名称</th>
                <th className="w-[120px]">状态</th>
                <th className="w-[200px]">进度</th>
                <th className="w-[100px]">客户数</th>
                <th className="w-[100px]">成功</th>
                <th className="w-[100px]">失败</th>
                <th className="w-[120px]">操作</th>
              </tr>
            </thead>
            <tbody>
              {filteredTasks.map((task) => (
                <tr key={task.id} className="group">
                  <td>
                    <span className="font-medium text-foreground">{task.name}</span>
                  </td>
                  <td>{getStatusBadge(task.status)}</td>
                  <td>
                    <div className="flex items-center gap-2">
                      <div className="progress w-32">
                        <div className="progress-fill" style={{ width: `${task.progress}%` }} />
                      </div>
                      <span className="text-xs text-muted-foreground">{task.progress}%</span>
                    </div>
                  </td>
                  <td className="font-medium">{task.total}</td>
                  <td className="text-green-600 font-medium">{task.success}</td>
                  <td className="text-destructive font-medium">{task.fail}</td>
                  <td>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      {task.status === 'pending' && (
                        <button className="btn-icon btn-ghost btn-sm" title="开始">
                          <Play className="w-4 h-4 text-green-600" />
                        </button>
                      )}
                      {task.status === 'running' && (
                        <button className="btn-icon btn-ghost btn-sm" title="暂停">
                          <Pause className="w-4 h-4 text-orange-600" />
                        </button>
                      )}
                      <button className="btn-icon btn-ghost btn-sm" title="删除">
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </button>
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
