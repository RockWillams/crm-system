import Link from 'next/link';
import { Users, Phone, TrendingUp, MessageCircle, ArrowRight, Bot, Sparkles } from 'lucide-react';

const stats = [
  { label: '总客户数', value: '12,846', change: '+12%', icon: Users, color: 'blue' },
  { label: '今日通话', value: '342', change: '+8%', icon: Phone, color: 'green' },
  { label: '高意向客户', value: '156', change: '+23%', icon: TrendingUp, color: 'purple' },
  { label: '已加微信', value: '89', change: '+15%', icon: MessageCircle, color: 'teal' },
];

const recentCalls = [
  { id: '1', name: '张先生', phone: '138****1234', intention: 'high', time: '10 分钟前', company: '科技有限公司' },
  { id: '2', name: '李女士', phone: '139****5678', intention: null, time: '25 分钟前', company: '贸易集团' },
  { id: '3', name: '王总', phone: '136****9012', intention: 'medium', time: '32 分钟前', company: '投资公司' },
  { id: '4', name: '陈经理', phone: '137****3456', intention: 'high', time: '1 小时前', company: '咨询公司' },
];

const tasks = [
  { id: '1', name: '产品推广外呼', status: 'running', progress: 65, total: 200, icon: Bot },
  { id: '2', name: '客户回访任务', status: 'pending', progress: 0, total: 50, icon: Phone },
  { id: '3', name: '新客户开发', status: 'completed', progress: 100, total: 100, icon: Users },
];

const quickActions = [
  { 
    title: '创建外呼任务', 
    desc: '批量外呼潜在客户', 
    href: '/calls/tasks/new',
    icon: Bot,
    gradient: 'from-blue-500 to-blue-600',
    color: 'blue'
  },
  { 
    title: '导入客户', 
    desc: '批量导入客户名单', 
    href: '/customers/import',
    icon: Users,
    gradient: 'from-green-500 to-green-600',
    color: 'green'
  },
  { 
    title: 'RPA 加微信', 
    desc: '自动添加高意向客户', 
    href: '/rpa',
    icon: MessageCircle,
    gradient: 'from-purple-500 to-purple-600',
    color: 'purple'
  },
  { 
    title: '查看数据分析', 
    desc: '深度业务洞察', 
    href: '/stats',
    icon: TrendingUp,
    gradient: 'from-orange-500 to-orange-600',
    color: 'orange'
  },
];

export default function HomePage() {
  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Section */}
      <div className="flex items-center justify-between mb-2">
        <div>
          <h1 className="text-3xl font-semibold text-[#1d1d1f] tracking-tight">欢迎回来</h1>
          <p className="text-[#6e6e73] mt-2 text-base">今日已处理 <span className="font-semibold text-[#1d1d1f]">342</span> 通电话，新增 <span className="font-semibold text-[#34c759]">23</span> 位高意向客户</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-[#86868b]">
          <Sparkles className="w-4 h-4" />
          <span>数据实时更新中</span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map((stat, index) => (
          <div key={stat.label} className="card p-6 animate-slide-up" style={{ animationDelay: `${index * 0.1}s` }}>
            <div className="flex items-center justify-between mb-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-sm ${
                stat.color === 'blue' ? 'bg-blue-50' :
                stat.color === 'green' ? 'bg-green-50' :
                stat.color === 'purple' ? 'bg-purple-50' :
                'bg-teal-50'
              }`}>
                <stat.icon className={`w-6 h-6 ${
                  stat.color === 'blue' ? 'text-blue-500' :
                  stat.color === 'green' ? 'text-green-500' :
                  stat.color === 'purple' ? 'text-purple-500' :
                  'text-teal-500'
                }`} />
              </div>
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                stat.change.startsWith('+') 
                  ? 'bg-green-50 text-green-600' 
                  : 'bg-red-50 text-red-600'
              }`}>
                {stat.change}
              </span>
            </div>
            <p className="text-3xl font-semibold text-[#1d1d1f] tracking-tight">{stat.value}</p>
            <p className="text-sm text-[#6e6e73] mt-1.5">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Calls */}
        <div className="lg:col-span-2 card animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <div className="card-header flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
                <Phone className="w-4 h-4 text-blue-500" />
              </div>
              <h2 className="font-semibold text-[#1d1d1f]">最近通话</h2>
            </div>
            <Link href="/calls" className="text-blue-500 hover:text-blue-600 text-sm font-medium flex items-center gap-1.5 transition-colors">
              查看全部 <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-[#d2d2d7]/25">
            {recentCalls.map((call, index) => (
              <div key={call.id} className="flex items-center justify-between p-5 hover:bg-[#f5f5f7]/50 transition-all cursor-pointer group">
                <div className="flex items-center gap-4">
                  <div className="avatar">
                    <span>{call.name[0]}</span>
                  </div>
                  <div>
                    <p className="font-medium text-[#1d1d1f] text-[15px] group-hover:text-blue-500 transition-colors">{call.name}</p>
                    <p className="text-sm text-[#6e6e73]">{call.company}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  {call.intention && (
                    <span className={`badge badge-${call.intention}`}>
                      {call.intention === 'high' ? '高意向' : call.intention === 'medium' ? '中意向' : '低意向'}
                    </span>
                  )}
                  <span className="text-sm text-[#86868b] font-mono">{call.phone}</span>
                  <span className="text-sm text-[#aeaeb2]">{call.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Tasks */}
        <div className="card animate-slide-up" style={{ animationDelay: '0.3s' }}>
          <div className="card-header flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-purple-50 flex items-center justify-center">
                <Bot className="w-4 h-4 text-purple-500" />
              </div>
              <h2 className="font-semibold text-[#1d1d1f]">外呼任务</h2>
            </div>
            <Link href="/calls/tasks" className="text-blue-500 hover:text-blue-600 text-sm font-medium transition-colors">
              全部
            </Link>
          </div>
          <div className="p-6 space-y-6">
            {tasks.map((task) => (
              <div key={task.id} className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#f5f5f7] flex items-center justify-center">
                      <task.icon className="w-4 h-4 text-[#6e6e73]" />
                    </div>
                    <span className="font-medium text-[#1d1d1f] text-[15px]">{task.name}</span>
                  </div>
                  <span className={`text-xs font-semibold px-3 py-1.5 rounded-full ${
                    task.status === 'running' ? 'bg-blue-50 text-blue-600' :
                    task.status === 'completed' ? 'bg-green-50 text-green-600' :
                    'bg-[#f5f5f7] text-[#6e6e73]'
                  }`}>
                    {task.status === 'running' ? '进行中' : task.status === 'completed' ? '已完成' : '待执行'}
                  </span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${task.progress}%` }} />
                </div>
                <div className="flex justify-between text-xs text-[#6e6e73]">
                  <span className="font-medium">{task.progress}% 完成</span>
                  <span>{task.progress}/{task.total} 个客户</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h3 className="text-lg font-semibold text-[#1d1d1f] mb-4">快速操作</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action, index) => (
            <Link key={action.title} href={action.href}>
              <div className="card p-5 hover:shadow-md transition-all cursor-pointer group animate-scale-in" style={{ animationDelay: `${0.4 + index * 0.1}s` }}>
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${action.gradient} flex items-center justify-center shadow-md group-hover:shadow-lg group-hover:scale-105 transition-all`}>
                    <action.icon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="font-semibold text-[#1d1d1f] text-[15px] group-hover:text-blue-500 transition-colors">{action.title}</p>
                    <p className="text-sm text-[#6e6e73] mt-0.5">{action.desc}</p>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
