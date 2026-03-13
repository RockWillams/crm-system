'use client';

import { Plus, Play, Pause, Square } from 'lucide-react';

const tasks = [
  { id: '1', name: '产品推广外呼', status: 'running', progress: 65, total: 200, connected: 89, highIntention: 23, time: '09:00' },
  { id: '2', name: '客户回访任务', status: 'pending', progress: 0, total: 50, connected: 0, highIntention: 0, time: '14:00' },
  { id: '3', name: '新客户开发', status: 'completed', progress: 100, total: 100, connected: 68, highIntention: 15, time: '10:00' },
  { id: '4', name: '活动通知', status: 'cancelled', progress: 30, total: 80, connected: 24, highIntention: 5, time: '15:00' },
];

export default function CallTasksPage() {
  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#1d1d1f]">外呼任务</h1>
          <p className="text-[#86868b] mt-1 text-sm">管理 AI 语音外呼任务</p>
        </div>
        <button className="btn-primary flex items-center gap-1.5">
          <Plus className="w-4 h-4" /> 创建任务
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card p-4">
          <p className="text-xs text-[#86868b] mb-1">总任务数</p>
          <p className="text-2xl font-semibold text-[#1d1d1f]">4</p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-[#86868b] mb-1">执行中</p>
          <p className="text-2xl font-semibold text-blue-500">1</p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-[#86868b] mb-1">总呼叫数</p>
          <p className="text-2xl font-semibold text-[#1d1d1f]">430</p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-[#86868b] mb-1">高意向客户</p>
          <p className="text-2xl font-semibold text-orange-500">43</p>
        </div>
      </div>

      <div className="card">
        <table className="w-full">
          <thead className="bg-[#f5f5f7]">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-[#86868b] uppercase">任务名称</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-[#86868b] uppercase">状态</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-[#86868b] uppercase">进度</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-[#86868b] uppercase">客户数</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-[#86868b] uppercase">接通数</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-[#86868b] uppercase">高意向</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-[#86868b] uppercase">计划时间</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-[#86868b] uppercase">操作</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-[#d2d2d7]/30">
            {tasks.map((task) => (
              <tr key={task.id} className="hover:bg-[#f5f5f7] transition-colors">
                <td className="px-4 py-3">
                  <span className="font-medium text-[#1d1d1f] text-sm">{task.name}</span>
                </td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                    task.status === 'running' ? 'bg-blue-50 text-blue-600' :
                    task.status === 'completed' ? 'bg-green-50 text-green-600' :
                    task.status === 'cancelled' ? 'bg-red-50 text-red-600' :
                    'bg-[#f5f5f7] text-[#86868b]'
                  }`}>
                    {task.status === 'running' ? '执行中' : task.status === 'completed' ? '已完成' : task.status === 'cancelled' ? '已取消' : '待执行'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="w-24 h-1.5 bg-[#f5f5f7] rounded-full overflow-hidden">
                      <div className="h-full bg-blue-500 rounded-full" style={{ width: `${task.progress}%` }} />
                    </div>
                    <span className="text-xs text-[#86868b]">{task.progress}%</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-sm font-medium text-[#1d1d1f]">{task.total}</td>
                <td className="px-4 py-3 text-sm text-green-600 font-medium">{task.connected}</td>
                <td className="px-4 py-3 text-sm text-orange-500 font-medium">{task.highIntention}</td>
                <td className="px-4 py-3 text-sm text-[#86868b]">{task.time}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1">
                    {task.status === 'running' && (
                      <>
                        <button className="p-1.5 rounded-lg hover:bg-[#f5f5f7]"><Pause className="w-4 h-4 text-yellow-500" /></button>
                        <button className="p-1.5 rounded-lg hover:bg-[#f5f5f7]"><Square className="w-4 h-4 text-red-500" /></button>
                      </>
                    )}
                    {task.status === 'pending' && (
                      <button className="p-1.5 rounded-lg hover:bg-[#f5f5f7]"><Play className="w-4 h-4 text-green-500" /></button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}