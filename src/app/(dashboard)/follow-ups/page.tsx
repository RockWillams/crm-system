'use client';

import { useState } from 'react';
import { Plus, Search, Filter, Phone, MessageSquare, FileText, Calendar, Clock, CheckCircle2 } from 'lucide-react';

const followUps = [
  { id: '1', customer: '张先生', phone: '138****1234', type: 'phone', content: '确认合作意向', planTime: '今天 14:00', status: 'pending', notes: '' },
  { id: '2', customer: '李女士', phone: '139****5678', type: 'wechat', content: '发送产品资料', planTime: '-', status: 'completed', notes: '已发送 PDF 资料' },
  { id: '3', customer: '王总', phone: '136****9012', type: 'phone', content: '预约见面', planTime: '明天 10:00', status: 'pending', notes: '' },
  { id: '4', customer: '陈经理', phone: '137****3456', type: 'note', content: '记录客户需求', planTime: '-', status: 'pending', notes: '' },
  { id: '5', customer: '赵先生', phone: '134****2345', type: 'phone', content: '跟进报价反馈', planTime: '今天 16:00', status: 'pending', notes: '' },
  { id: '6', customer: '孙女士', phone: '133****6789', type: 'wechat', content: '确认合同细节', planTime: '明天 15:00', status: 'pending', notes: '' },
];

const stats = [
  { label: '待跟进', value: '3', icon: Clock, color: 'orange' },
  { label: '已完成', value: '15', icon: CheckCircle2, color: 'green' },
  { label: '今日计划', value: '8', icon: Calendar, color: 'blue' },
];

export default function FollowUpsPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<string>('');

  const filteredFollowUps = followUps.filter(item => {
    const matchSearch = search === '' || 
      item.customer.toLowerCase().includes(search.toLowerCase()) || 
      item.phone.includes(search) ||
      item.content.toLowerCase().includes(search.toLowerCase());
    
    const matchStatus = statusFilter === '' || item.status === statusFilter;
    const matchType = typeFilter === '' || item.type === typeFilter;
    
    return matchSearch && matchStatus && matchType;
  });

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'phone': return <Phone className="w-4 h-4 text-blue-600" />;
      case 'wechat': return <MessageSquare className="w-4 h-4 text-green-600" />;
      case 'note': return <FileText className="w-4 h-4 text-gray-600" />;
      default: return <Phone className="w-4 h-4" />;
    }
  };

  const getTypeLabel = (type: string) => {
    const labels = { phone: '电话', wechat: '微信', note: '备注' };
    return labels[type as keyof typeof labels] || '电话';
  };

  const getStatusBadge = (status: string) => {
    const config = {
      pending: { bg: 'bg-orange-50', text: 'text-orange-600', label: '待处理' },
      completed: { bg: 'bg-green-50', text: 'text-green-600', label: '已完成' },
    };
    const { bg, text, label } = config[status as keyof typeof config];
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
          <h1 className="text-2xl font-semibold text-foreground">回访管理</h1>
          <p className="text-sm text-muted-foreground mt-1">
            管理客户跟进计划
          </p>
        </div>
        <button className="btn btn-primary">
          <Plus className="w-4 h-4" />
          <span>新建跟进</span>
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-card rounded-xl border p-5 shadow-sm hover:shadow-md transition-all">
            <div className="flex items-center justify-between mb-3">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                stat.color === 'orange' ? 'bg-orange-50 text-orange-600' :
                stat.color === 'green' ? 'bg-green-50 text-green-600' :
                'bg-blue-50 text-blue-600'
              }`}>
                <stat.icon className="w-5 h-5" />
              </div>
            </div>
            <p className="text-2xl font-semibold text-foreground">{stat.value}</p>
            <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="搜索客户、内容..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-9 pl-9 pr-4 rounded-md border bg-card text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all"
            />
          </div>
          
          <div className="flex items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-9 px-3 rounded-md border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="">全部状态</option>
              <option value="pending">待处理</option>
              <option value="completed">已完成</option>
            </select>
            
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="h-9 px-3 rounded-md border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="">全部类型</option>
              <option value="phone">电话</option>
              <option value="wechat">微信</option>
              <option value="note">备注</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th className="w-[200px]">客户</th>
                <th className="w-[100px]">类型</th>
                <th>内容</th>
                <th className="w-[150px]">计划时间</th>
                <th className="w-[120px]">状态</th>
                <th>备注</th>
                <th className="w-[100px]">操作</th>
              </tr>
            </thead>
            <tbody>
              {filteredFollowUps.map((item) => (
                <tr key={item.id} className="group">
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white font-semibold text-sm">
                        <span>{item.customer[0]}</span>
                      </div>
                      <div>
                        <span className="font-medium text-foreground block">{item.customer}</span>
                        <span className="text-xs text-muted-foreground font-mono">{item.phone}</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      {getTypeIcon(item.type)}
                      <span className="text-sm text-foreground">{getTypeLabel(item.type)}</span>
                    </div>
                  </td>
                  <td>
                    <span className="text-sm text-foreground">{item.content}</span>
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
                      <span className="text-sm text-foreground">{item.planTime}</span>
                    </div>
                  </td>
                  <td>{getStatusBadge(item.status)}</td>
                  <td>
                    <span className="text-sm text-muted-foreground">{item.notes || '—'}</span>
                  </td>
                  <td>
                    <button className="btn btn-sm btn-outline opacity-0 group-hover:opacity-100 transition-opacity">
                      {item.status === 'pending' ? '处理' : '查看'}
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
          显示 <span className="font-medium text-foreground">1</span> 到 <span className="font-medium text-foreground">{filteredFollowUps.length}</span> 条，共 <span className="font-medium text-foreground">{filteredFollowUps.length}</span> 条记录
        </p>
        <div className="flex items-center gap-2">
          <button className="btn btn-sm btn-outline" disabled>上一页</button>
          <button className="btn btn-sm btn-primary">1</button>
          <button className="btn btn-sm btn-outline">2</button>
          <button className="btn btn-sm btn-outline">下一页</button>
        </div>
      </div>
    </div>
  );
}
