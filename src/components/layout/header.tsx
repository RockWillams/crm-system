'use client';

import { Search, Bell, User, Command } from 'lucide-react';

export function Header() {
  return (
    <header className="h-[60px] bg-white/72 backdrop-blur-[20px] backdrop-saturate-[180%] border-b border-[#d2d2d7]/40 sticky top-0 z-40 shadow-[0_1px_0_rgba(255,255,255,0.4)]">
      <div className="h-full px-8 flex items-center justify-between">
        {/* Left: Title + Search */}
        <div className="flex items-center gap-6 flex-1">
          <div>
            <h1 className="text-xl font-semibold text-[#1d1d1f] tracking-tight">Dashboard</h1>
            <p className="text-xs text-[#86868b] mt-0.5">欢迎回来，今天也是高效的一天</p>
          </div>
          
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#86868b]" />
            <input
              type="text"
              placeholder="搜索客户、通话记录..."
              className="w-full h-10 pl-10 pr-4 rounded-[10px] border border-[#d2d2d7] bg-[#f5f5f7] text-sm placeholder:text-[#86868b] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white transition-all"
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 text-xs text-[#aeaeb2]">
              <kbd className="px-1.5 py-0.5 rounded bg-white border border-[#d2d2d7]">⌘</kbd>
              <kbd className="px-1.5 py-0.5 rounded bg-white border border-[#d2d2d7]">K</kbd>
            </div>
          </div>
        </div>
        
        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          <button className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-black/[0.05] transition-all border-none bg-transparent cursor-pointer relative">
            <Bell className="w-5 h-5 text-[#1d1d1f]" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-[#ff3b30] rounded-full ring-2 ring-white" />
          </button>
          
          <button className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-black/[0.05] transition-all border-none bg-transparent cursor-pointer">
            <Command className="w-5 h-5 text-[#1d1d1f]" />
          </button>
          
          <div className="w-px h-6 bg-[#d2d2d7] mx-1" />
          
          <button className="flex items-center gap-3 p-1.5 pr-3 rounded-xl hover:bg-white/50 transition-all border-none bg-transparent cursor-pointer">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-semibold text-[14px] shadow-[0_2px_8px_rgba(0,0,0,0.1)]">
              <span>W</span>
            </div>
            <span className="text-sm font-medium text-[#1d1d1f]">Will</span>
          </button>
        </div>
      </div>
    </header>
  );
}
