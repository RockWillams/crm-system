'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, Users, Phone, Bot, MessageSquare,
  Calendar, BarChart3, Settings, LogOut, ChevronDown,
  Search, Command, Volume2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { NotificationBell } from './notification-bell';

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: '客户管理', href: '/customers', icon: Users },
  { name: '通话记录', href: '/calls', icon: Phone },
  { name: '智能外呼', href: '/calls/tasks', icon: Bot },
  { name: 'RPA 自动化', href: '/rpa', icon: MessageSquare },
  { name: '回访管理', href: '/follow-ups', icon: Calendar },
  { name: '数据统计', href: '/stats', icon: BarChart3 },
  { name: '语音配置', href: '/settings/voice', icon: Volume2 },
  { name: '系统设置', href: '/settings', icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 h-screen fixed left-0 top-0 bg-white border-r flex flex-col z-50">
      {/* Logo */}
      <div className="p-5 border-b">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center shadow-sm group-hover:shadow-md transition-all">
            <span className="text-primary-foreground font-bold text-lg">C</span>
          </div>
          <div>
            <h1 className="font-semibold text-foreground text-base">CRM Pro</h1>
            <p className="text-xs text-muted-foreground">智能客户管理系统</p>
          </div>
        </Link>
      </div>
      
      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {navigation.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all',
                isActive
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
              )}
            >
              <item.icon className="w-4 h-4" />
              {item.name}
            </Link>
          );
        })}
      </nav>
      
      {/* User Section */}
      <div className="p-3 border-t">
        <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-destructive hover:bg-destructive/10 transition-all">
          <LogOut className="w-4 h-4" />
          退出登录
        </button>
      </div>
    </aside>
  );
}

export function Header() {
  return (
    <header className="h-16 fixed top-0 left-64 right-0 bg-white/80 backdrop-blur-md border-b z-40">
      <div className="h-full px-6 flex items-center justify-between">
        {/* Left: Search */}
        <div className="flex items-center gap-4 flex-1">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="搜索客户、通话记录..."
              className="w-full h-9 pl-9 pr-12 rounded-md border bg-background text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all"
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
              <kbd className="hidden sm:inline-flex items-center justify-center h-5 px-1.5 text-[10px] font-medium rounded border bg-muted text-muted-foreground">⌘</kbd>
              <kbd className="hidden sm:inline-flex items-center justify-center h-5 px-1.5 text-[10px] font-medium rounded border bg-muted text-muted-foreground">K</kbd>
            </div>
          </div>
        </div>
        
        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          <NotificationBell />
          
          <button className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-secondary transition-all">
            <Command className="w-4 h-4" />
          </button>
          
          <div className="w-px h-6 bg-border mx-1" />
          
          <button className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg hover:bg-secondary transition-all">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white font-semibold text-sm shadow-sm">
              W
            </div>
            <div className="hidden md:block text-left">
              <p className="text-sm font-medium text-foreground">Will</p>
              <p className="text-xs text-muted-foreground">管理员</p>
            </div>
            <ChevronDown className="w-4 h-4 text-muted-foreground hidden md:block" />
          </button>
        </div>
      </div>
    </header>
  );
}
