'use client';

import { useState } from 'react';
import { 
  Plus, Search, Edit, Trash2, MoreVertical, Shield, User, Tag, Menu, 
  LogOut, FileText, Server, CheckCircle2, XCircle, RefreshCw, 
  Play, Square, Wifi, Activity, Database
} from 'lucide-react';

const gateways = [
  { 
    id: '1', 
    name: '主呼叫中心网关', 
    type: 'sip',
    host: '192.168.1.100', 
    port: '5060',
    username: 'admin',
    protocol: 'SIP',
    maxChannels: 30,
    usedChannels: 12,
    status: 'connected',
    lastCheck: '2026-03-07 14:50:25',
    provider: '华为',
    location: '北京机房'
  },
  { 
    id: '2', 
    name: '备用网关', 
    type: 'sip',
    host: '192.168.1.101', 
    port: '5060',
    username: 'backup',
    protocol: 'SIP',
    maxChannels: 15,
    usedChannels: 0,
    status: 'standby',
    lastCheck: '2026-03-07 14:50:20',
    provider: '中兴',
    location: '上海机房'
  },
  { 
    id: '3', 
    name: '云呼叫中心', 
    type: 'cloud',
    host: 'api.cloudcall.com', 
    port: '443',
    username: 'company001',
    protocol: 'HTTPS',
    maxChannels: 100,
    usedChannels: 45,
    status: 'connected',
    lastCheck: '2026-03-07 14:50:30',
    provider: '阿里云',
    location: '云端'
  },
  { 
    id: '4', 
    name: '测试网关', 
    type: 'analog',
    host: '192.168.1.102', 
    port: '5060',
    username: 'test',
    protocol: 'SIP',
    maxChannels: 8,
    usedChannels: 0,
    status: 'disconnected',
    lastCheck: '2026-03-07 14:30:15',
    provider: 'Grandstream',
    location: '测试环境'
  },
];

type TabType = 'users' | 'roles' | 'dictionary' | 'menus' | 'login-logs' | 'operation-logs' | 'gateways';

export default function SystemSettingsPage() {
  const [activeTab, setActiveTab] = useState<TabType>('gateways');
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedGateway, setSelectedGateway] = useState<typeof gateways[0] | null>(null);

  const filteredGateways = gateways.filter(gw => 
    search === '' || 
    gw.name.toLowerCase().includes(search.toLowerCase()) ||
    gw.host.includes(search) ||
    gw.provider.toLowerCase().includes(search.toLowerCase()) ||
    gw.location.includes(search)
  );

  const getStatusBadge = (status: string) => {
    const config = {
      connected: { bg: 'bg-green-50', text: 'text-green-600', label: '已连接', icon: CheckCircle2 },
      standby: { bg: 'bg-blue-50', text: 'text-blue-600', label: '待机中', icon: Square },
      disconnected: { bg: 'bg-red-50', text: 'text-red-600', label: '已断开', icon: XCircle },
      testing: { bg: 'bg-orange-50', text: 'text-orange-600', label: '测试中', icon: Activity },
    };
    const { bg, text, label, icon: Icon } = config[status as keyof typeof config];
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${bg} ${text}`}>
        <Icon className="w-3 h-3" />
        {label}
      </span>
    );
  };

  const getTypeBadge = (type: string) => {
    const config = {
      sip: { bg: 'bg-purple-50', text: 'text-purple-600', label: 'SIP' },
      cloud: { bg: 'bg-blue-50', text: 'text-blue-600', label: '云网关' },
      analog: { bg: 'bg-gray-50', text: 'text-gray-600', label: '模拟' },
    };
    const { bg, text, label } = config[type as keyof typeof config];
    return (
      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${bg} ${text}`}>
        {label}
      </span>
    );
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'gateways':
        return (
          <div className="space-y-4">
            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="card p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center">
                    <Wifi className="w-5 h-5 text-green-600" />
                  </div>
                </div>
                <p className="text-2xl font-semibold text-foreground">{gateways.filter(g => g.status === 'connected').length}</p>
                <p className="text-sm text-muted-foreground mt-1">在线网关</p>
              </div>
              <div className="card p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
                    <Square className="w-5 h-5 text-blue-600" />
                  </div>
                </div>
                <p className="text-2xl font-semibold text-foreground">{gateways.filter(g => g.status === 'standby').length}</p>
                <p className="text-sm text-muted-foreground mt-1">待机网关</p>
              </div>
              <div className="card p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center">
                    <Activity className="w-5 h-5 text-purple-600" />
                  </div>
                </div>
                <p className="text-2xl font-semibold text-foreground">{gateways.reduce((acc, g) => acc + g.usedChannels, 0)}</p>
                <p className="text-sm text-muted-foreground mt-1">使用中通道</p>
              </div>
              <div className="card p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-lg bg-orange-50 flex items-center justify-center">
                    <Database className="w-5 h-5 text-orange-600" />
                  </div>
                </div>
                <p className="text-2xl font-semibold text-foreground">{gateways.reduce((acc, g) => acc + g.maxChannels, 0)}</p>
                <p className="text-sm text-muted-foreground mt-1">总通道数</p>
              </div>
            </div>

            {/* Toolbar */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="搜索网关名称、IP、供应商..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-64 h-9 pl-9 pr-4 rounded-md border bg-background text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
              </div>
              <button 
                onClick={() => setShowAddModal(true)}
                className="btn btn-primary"
              >
                <Plus className="w-4 h-4" />
                <span>添加网关</span>
              </button>
            </div>

            {/* Table */}
            <div className="card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="table">
                  <thead>
                    <tr>
                      <th>网关名称</th>
                      <th>类型</th>
                      <th>主机地址</th>
                      <th>协议/端口</th>
                      <th>通道使用</th>
                      <th>供应商</th>
                      <th>位置</th>
                      <th>状态</th>
                      <th>最后检测</th>
                      <th className="w-[150px]">操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredGateways.map((gw) => (
                      <tr key={gw.id} className="group">
                        <td>
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white font-semibold text-xs">
                              {gw.name[0]}
                            </div>
                            <div>
                              <p className="font-medium text-foreground">{gw.name}</p>
                              <p className="text-xs text-muted-foreground">{gw.username}</p>
                            </div>
                          </div>
                        </td>
                        <td>{getTypeBadge(gw.type)}</td>
                        <td>
                          <div className="flex items-center gap-2">
                            <Server className="w-3.5 h-3.5 text-muted-foreground" />
                            <span className="font-mono text-sm">{gw.host}</span>
                          </div>
                        </td>
                        <td>
                          <span className="text-sm text-muted-foreground">{gw.protocol} : {gw.port}</span>
                        </td>
                        <td>
                          <div className="flex items-center gap-2">
                            <div className="w-24 h-1.5 bg-secondary rounded-full overflow-hidden">
                              <div 
                                className={`h-full rounded-full ${
                                  gw.usedChannels / gw.maxChannels > 0.8 ? 'bg-red-500' :
                                  gw.usedChannels / gw.maxChannels > 0.5 ? 'bg-orange-500' :
                                  'bg-green-500'
                                }`}
                                style={{ width: `${(gw.usedChannels / gw.maxChannels) * 100}%` }}
                              />
                            </div>
                            <span className="text-xs text-muted-foreground w-16">{gw.usedChannels}/{gw.maxChannels}</span>
                          </div>
                        </td>
                        <td>
                          <span className="text-sm text-foreground">{gw.provider}</span>
                        </td>
                        <td>
                          <span className="text-sm text-muted-foreground">{gw.location}</span>
                        </td>
                        <td>{getStatusBadge(gw.status)}</td>
                        <td>
                          <div className="flex items-center gap-2">
                            <Clock className="w-3.5 h-3.5 text-muted-foreground" />
                            <span className="text-xs text-muted-foreground">{gw.lastCheck}</span>
                          </div>
                        </td>
                        <td>
                          <div className="flex items-center gap-1">
                            <button 
                              onClick={() => {
                                setSelectedGateway(gw);
                                setShowEditModal(true);
                              }}
                              className="btn-icon btn-ghost btn-sm" 
                              title="编辑"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button className="btn-icon btn-ghost btn-sm" title="测试连接">
                              <RefreshCw className="w-4 h-4 text-blue-600" />
                            </button>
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

            {/* Pagination */}
            <div className="flex items-center justify-between px-2">
              <p className="text-sm text-muted-foreground">
                显示 <span className="font-medium text-foreground">1</span> 到 <span className="font-medium text-foreground">{filteredGateways.length}</span> 条，共 <span className="font-medium text-foreground">{filteredGateways.length}</span> 条记录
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

      default:
        return (
          <div className="p-8 text-center text-muted-foreground">
            <p>该功能模块开发中...</p>
          </div>
        );
    }
  };

  const tabs = [
    { id: 'gateways' as TabType, label: '网关管理', icon: Server, count: gateways.length },
    { id: 'users' as TabType, label: '用户管理', icon: User, count: 5 },
    { id: 'roles' as TabType, label: '角色管理', icon: Shield, count: 5 },
    { id: 'dictionary' as TabType, label: '数据字典', icon: Tag, count: 5 },
    { id: 'menus' as TabType, label: '菜单管理', icon: Menu, count: 8 },
    { id: 'login-logs' as TabType, label: '登录日志', icon: LogOut, count: 6 },
    { id: 'operation-logs' as TabType, label: '操作日志', icon: FileText, count: 8 },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">系统管理</h1>
          <p className="text-sm text-muted-foreground mt-1">
            管理系统配置参数
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b">
        <div className="flex items-center gap-1 overflow-x-auto pb-0">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 text-sm font-medium transition-all flex items-center gap-2 whitespace-nowrap rounded-t-lg border-b-2 ${
                activeTab === tab.id
                  ? 'border-primary text-primary bg-primary/5'
                  : 'border-transparent text-muted-foreground hover:text-foreground hover:bg-secondary'
              }`}
            >
              <tab.icon className={`w-4 h-4 ${activeTab === tab.id ? 'text-primary' : ''}`} />
              {tab.label}
              <span className={`badge ${activeTab === tab.id ? 'badge-brand' : 'badge-secondary'}`}>{tab.count}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="animate-fade-in">
        {renderContent()}
      </div>

      {/* Add Gateway Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-card rounded-xl shadow-xl w-full max-w-2xl mx-4">
            <div className="p-6 border-b">
              <h2 className="text-lg font-semibold text-foreground">添加网关</h2>
              <p className="text-sm text-muted-foreground mt-1">配置新的电话网关连接</p>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">网关名称</label>
                  <input type="text" className="input" placeholder="如：主呼叫中心网关" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">网关类型</label>
                  <select className="input">
                    <option value="sip">SIP 网关</option>
                    <option value="cloud">云呼叫中心</option>
                    <option value="analog">模拟网关</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">主机地址</label>
                  <input type="text" className="input" placeholder="192.168.1.100" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">端口</label>
                  <input type="text" className="input" placeholder="5060" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">用户名</label>
                  <input type="text" className="input" placeholder="admin" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">密码</label>
                  <input type="password" className="input" placeholder="••••••••" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">供应商</label>
                  <input type="text" className="input" placeholder="如：华为、中兴" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">位置</label>
                  <input type="text" className="input" placeholder="如：北京机房" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">最大通道数</label>
                <input type="number" className="input" placeholder="30" />
              </div>
            </div>
            <div className="p-6 border-t flex items-center justify-end gap-3">
              <button 
                onClick={() => setShowAddModal(false)}
                className="btn btn-secondary"
              >
                取消
              </button>
              <button className="btn btn-primary">
                保存配置
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Gateway Modal */}
      {showEditModal && selectedGateway && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-card rounded-xl shadow-xl w-full max-w-2xl mx-4">
            <div className="p-6 border-b">
              <h2 className="text-lg font-semibold text-foreground">编辑网关</h2>
              <p className="text-sm text-muted-foreground mt-1">{selectedGateway.name}</p>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">网关名称</label>
                  <input type="text" className="input" defaultValue={selectedGateway.name} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">网关类型</label>
                  <select className="input" defaultValue={selectedGateway.type}>
                    <option value="sip">SIP 网关</option>
                    <option value="cloud">云呼叫中心</option>
                    <option value="analog">模拟网关</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">主机地址</label>
                  <input type="text" className="input" defaultValue={selectedGateway.host} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">端口</label>
                  <input type="text" className="input" defaultValue={selectedGateway.port} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">用户名</label>
                  <input type="text" className="input" defaultValue={selectedGateway.username} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">密码</label>
                  <input type="password" className="input" placeholder="••••••••" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">供应商</label>
                  <input type="text" className="input" defaultValue={selectedGateway.provider} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">位置</label>
                  <input type="text" className="input" defaultValue={selectedGateway.location} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">最大通道数</label>
                <input type="number" className="input" defaultValue={selectedGateway.maxChannels} />
              </div>
            </div>
            <div className="p-6 border-t flex items-center justify-end gap-3">
              <button 
                onClick={() => setShowEditModal(false)}
                className="btn btn-secondary"
              >
                取消
              </button>
              <button className="btn btn-primary">
                保存修改
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import { Clock } from 'lucide-react';
