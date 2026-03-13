'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ username: '', password: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      router.push('/');
    }, 500);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f5f5f7]">
      <div className="w-full max-w-[420px] px-8 animate-slide-up">
        <div className="card p-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center mx-auto mb-5 shadow-md">
              <span className="text-white font-semibold text-3xl">C</span>
            </div>
            <h1 className="text-2xl font-semibold text-[#1d1d1f]">CRM</h1>
            <p className="text-[#86868b] mt-1.5 text-sm">智能客户管理平台</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="text"
              placeholder="用户名"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              className="w-full h-11 px-4 rounded-[10px] border border-[#d2d2d7] bg-white text-sm placeholder:text-[#86868b] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            />
            <input
              type="password"
              placeholder="密码"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full h-11 px-4 rounded-[10px] border border-[#d2d2d7] bg-white text-sm placeholder:text-[#86868b] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-[10px] bg-blue-500 hover:bg-blue-600 text-white font-medium text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98] btn-primary"
            >
              {loading ? '登录中...' : '登录'}
            </button>
          </form>

          <p className="text-center text-[#86868b] text-xs mt-6">
            默认账号：<span className="text-[#1d1d1f] font-medium">admin</span> / <span className="text-[#1d1d1f] font-medium">admin123</span>
          </p>
        </div>
      </div>
    </div>
  );
}