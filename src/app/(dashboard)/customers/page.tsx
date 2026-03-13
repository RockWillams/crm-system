'use client';

import { useState } from 'react';
import { Plus, Upload, Download, Search, Filter, MoreVertical, Phone, Mail, Tag, X, Star } from 'lucide-react';

// 预定义标签
const availableTags = [
  { id: '1', name: '重点客户', color: 'bg-red-500' },
  { id: '2', name: 'VIP', color: 'bg-purple-500' },
  { id: '3', name: '新客户', color: 'bg-blue-500' },
  { id: '4', name: '老客户', color: 'bg-green-500' },
  { id: '5', name: '待跟进', color: 'bg-orange-500' },
  { id: '6', name: '已成交', color: 'bg-cyan-500' },
  { id: '7', name: '无效客户', color: 'bg-gray-500' },
];

const initialCustomers = [
  { id: '1', name: '张先生', phone: '138****5678', company: '科技有限公司', intention: 'high', status: '有意向', source: '外呼', calls: 3, wechat: true, email: 'zhang@example.com', tags: ['1', '4'] },
  { id: '2', name: '李女士', phone: '139****4321', company: '贸易集团', intention: 'medium', status: '新客户', source: '导入', calls: 1, wechat: false, email: 'li@example.com', tags: ['3'] },
  { id: '3', name: '王总', phone: '136****5678', company: '投资公司', intention: 'high', status: '已加微信', source: '微信', calls: 5, wechat: true, email: 'wang@example.com', tags: ['1', '2', '6'] },
  { id: '4', name: '陈经理', phone: '137****4321', company: '', intention: 'low', status: '新客户', source: '导入', calls: 0, wechat: false, email: '', tags: ['3'] },
  { id: '5', name: '刘总', phone: '135****5678', company: '咨询公司', intention: 'none', status: '已关闭', source: '外呼', calls: 2, wechat: false, email: 'liu@example.com', tags: ['7'] },
  { id: '6', name: '赵先生', phone: '134****2345', company: '制造厂', intention: 'high', status: '有意向', source: '外呼', calls: 4, wechat: true, email: 'zhao@example.com', tags: ['1', '5'] },
  { id: '7', name: '孙女士', phone: '133****6789', company: '零售连锁', intention: 'medium', status: '新客户', source: '导入', calls: 1, wechat: false, email: 'sun@example.com', tags: ['3', '5'] },
  { id: '8', name: '周总', phone: '132****3456', company: '金融服务', intention: 'high', status: '已加微信', source: '微信', calls: 6, wechat: true, email: 'zhou@example.com', tags: ['1', '2', '4', '6'] },
];

function getIntentionBadge(intention: string) {
  const colors = {
    high: 'bg-red-50 text-red-600',
    medium: 'bg-orange-50 text-orange-600',
    low: 'bg-yellow-50 text-yellow-600',
    none: 'bg-gray-100 text-gray-600',
  };
  const labels = {
    high: '高意向',
    medium: '中意向',
    low: '低意向',
    none: '无意向',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${colors[intention as keyof typeof colors]}`}>
      {labels[intention as keyof typeof labels]}
    </span>
  );
}

function getTagName(tagId: string) {
  const tag = availableTags.find(t => t.id === tagId);
  return tag ? tag.name : '';
}

function getTagColor(tagId: string) {
  const tag = availableTags.find(t => t.id === tagId);
  return tag ? tag.color : 'bg-gray-500';
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState(initialCustomers);
  const [search, setSearch] = useState('');
  const [selectedFilters, setSelectedFilters] = useState<string[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [showTagModal, setShowTagModal] = useState<string | null>(null);

  const filteredCustomers = customers.filter(customer => {
    const matchSearch = search === '' || 
      customer.name.toLowerCase().includes(search.toLowerCase()) || 
      customer.phone.includes(search) ||
      customer.company?.toLowerCase().includes(search.toLowerCase());
    
    const matchIntention = selectedFilters.length === 0 || selectedFilters.includes(customer.intention);
    const matchTags = selectedTags.length === 0 || selectedTags.every(tag => customer.tags.includes(tag));
    
    return matchSearch && matchIntention && matchTags;
  });

  const handleAddTag = (customerId: string, tagId: string) => {
    setCustomers(customers.map(customer => 
      customer.id === customerId && !customer.tags.includes(tagId)
        ? { ...customer, tags: [...customer.tags, tagId] }
        : customer
    ));
  };

  const handleRemoveTag = (customerId: string, tagId: string) => {
    setCustomers(customers.map(customer => 
      customer.id === customerId
        ? { ...customer, tags: customer.tags.filter(t => t !== tagId) }
        : customer
    ));
  };

  const toggleTagFilter = (tagId: string) => {
    setSelectedTags(prev => 
      prev.includes(tagId) ? prev.filter(t => t !== tagId) : [...prev, tagId]
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">客户管理</h1>
          <p className="text-sm text-muted-foreground mt-1">
            共 <span className="font-medium text-foreground">{filteredCustomers.length}</span> 位客户，
            其中 <span className="font-medium text-red-600">{customers.filter(c => c.intention === 'high').length}</span> 位高意向
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button className="btn btn-secondary">
            <Download className="w-4 h-4" />
            <span>导出</span>
          </button>
          <button className="btn btn-secondary">
            <Upload className="w-4 h-4" />
            <span>导入</span>
          </button>
          <button className="btn btn-primary">
            <Plus className="w-4 h-4" />
            <span>新增客户</span>
          </button>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="card p-4 space-y-4">
        <div className="flex items-center gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="搜索姓名、电话、公司..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-9 pl-9 pr-4 rounded-md border bg-card text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all"
            />
          </div>
          <button className="btn btn-secondary">
            <Filter className="w-4 h-4" />
            <span>筛选</span>
          </button>
          
          {/* Quick Filters */}
          <div className="flex items-center gap-2 ml-auto">
            <button 
              className={`badge cursor-pointer transition-all ${
                selectedFilters.includes('high') ? 'badge-destructive' : 'badge-outline hover:bg-secondary'
              }`}
              onClick={() => setSelectedFilters(prev => 
                prev.includes('high') ? prev.filter(f => f !== 'high') : [...prev, 'high']
              )}
            >
              🔥 高意向
            </button>
            <button 
              className={`badge cursor-pointer transition-all ${
                selectedFilters.includes('medium') ? 'badge-warning' : 'badge-outline hover:bg-secondary'
              }`}
              onClick={() => setSelectedFilters(prev => 
                prev.includes('medium') ? prev.filter(f => f !== 'medium') : [...prev, 'medium']
              )}
            >
              ⚡ 中意向
            </button>
            <button 
              className={`badge cursor-pointer transition-all ${
                selectedFilters.includes('wechat') ? 'badge-success' : 'badge-outline hover:bg-secondary'
              }`}
              onClick={() => setSelectedFilters(prev => 
                prev.includes('wechat') ? prev.filter(f => f !== 'wechat') : [...prev, 'wechat']
              )}
            >
              💬 已微信
            </button>
          </div>
        </div>

        {/* Tag Filters */}
        <div className="flex items-center gap-2 pt-2 border-t">
          <Tag className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm font-medium text-foreground">标签筛选：</span>
          <div className="flex items-center gap-2 flex-wrap">
            {availableTags.map((tag) => (
              <button
                key={tag.id}
                onClick={() => toggleTagFilter(tag.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                  selectedTags.includes(tag.id)
                    ? `${tag.color} text-white shadow-sm`
                    : 'bg-secondary text-muted-foreground hover:bg-secondary/80'
                }`}
              >
                {tag.name}
                {selectedTags.includes(tag.id) && (
                  <X className="w-3 h-3" />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th className="w-[280px]">客户信息</th>
                <th className="w-[140px]">联系电话</th>
                <th>公司</th>
                <th className="w-[100px]">意向度</th>
                <th className="w-[100px]">状态</th>
                <th className="w-[80px]">来源</th>
                <th className="w-[80px]">通话</th>
                <th className="w-[150px]">标签</th>
                <th className="w-[100px]"></th>
              </tr>
            </thead>
            <tbody>
              {filteredCustomers.map((customer) => (
                <tr key={customer.id} className="group">
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white font-semibold text-sm">
                        <span>{customer.name[0]}</span>
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-foreground">{customer.name}</span>
                          {customer.intention === 'high' && <Star className="w-3 h-3 fill-orange-500 text-orange-500" />}
                        </div>
                        {customer.email && (
                          <span className="text-xs text-muted-foreground">{customer.email}</span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-muted-foreground" />
                      <span className="font-mono text-sm">{customer.phone}</span>
                    </div>
                  </td>
                  <td>
                    <span className="text-sm text-foreground">{customer.company || '—'}</span>
                  </td>
                  <td>{getIntentionBadge(customer.intention)}</td>
                  <td>
                    <span className="text-sm text-foreground">{customer.status}</span>
                  </td>
                  <td>
                    <span className="text-sm text-muted-foreground">{customer.source}</span>
                  </td>
                  <td>
                    <span className="text-sm font-medium text-foreground">{customer.calls}</span>
                  </td>
                  <td>
                    <div className="flex items-center gap-1 flex-wrap">
                      {customer.tags.map((tagId) => (
                        <span
                          key={tagId}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium text-white ${getTagColor(tagId)}`}
                        >
                          {getTagName(tagId)}
                          <button
                            onClick={() => handleRemoveTag(customer.id, tagId)}
                            className="hover:bg-white/20 rounded-full p-0.5"
                          >
                            <X className="w-2.5 h-2.5" />
                          </button>
                        </span>
                      ))}
                      <button
                        onClick={() => setShowTagModal(showTagModal === customer.id ? null : customer.id)}
                        className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-secondary hover:bg-secondary/80 text-muted-foreground transition-all"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    {/* Tag Selection Dropdown */}
                    {showTagModal === customer.id && (
                      <div className="absolute z-10 mt-1 p-2 bg-card border rounded-lg shadow-lg">
                        <div className="flex flex-wrap gap-1 max-w-[200px]">
                          {availableTags
                            .filter(tag => !customer.tags.includes(tag.id))
                            .map((tag) => (
                              <button
                                key={tag.id}
                                onClick={() => {
                                  handleAddTag(customer.id, tag.id);
                                  setShowTagModal(null);
                                }}
                                className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium text-white ${tag.color} hover:opacity-80 transition-all`}
                              >
                                {tag.name}
                              </button>
                            ))}
                        </div>
                      </div>
                    )}
                  </td>
                  <td>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="btn-icon btn-ghost btn-sm" title="编辑">
                        <MoreVertical className="w-4 h-4" />
                      </button>
                      <button className="btn-icon btn-ghost btn-sm" title="呼叫">
                        <Phone className="w-4 h-4 text-blue-600" />
                      </button>
                      <button className="btn-icon btn-ghost btn-sm" title="加微信">
                        <Mail className="w-4 h-4 text-green-600" />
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
          显示 <span className="font-medium text-foreground">1</span> 到 <span className="font-medium text-foreground">{filteredCustomers.length}</span> 条，共 <span className="font-medium text-foreground">{filteredCustomers.length}</span> 条记录
        </p>
        <div className="flex items-center gap-2">
          <button className="btn btn-sm btn-outline" disabled>上一页</button>
          <button className="btn btn-sm btn-primary">1</button>
          <button className="btn btn-sm btn-outline">2</button>
          <button className="btn btn-sm btn-outline">3</button>
          <span className="text-sm text-muted-foreground">...</span>
          <button className="btn btn-sm btn-outline">8</button>
          <button className="btn btn-sm btn-outline">下一页</button>
        </div>
      </div>
    </div>
  );
}
