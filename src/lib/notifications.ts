// 通知类型
interface NotificationPayload {
  type: 'success' | 'info' | 'warning' | 'error';
  title: string;
  message: string;
}

// 简单的通知发送函数（实际应使用全局状态管理）
function sendNotification(payload: NotificationPayload) {
  console.log(`[Notification] ${payload.type.toUpperCase()}: ${payload.title} - ${payload.message}`);
  // 实际实现中可以使用 toast、状态管理或其他方式
  if (typeof window !== 'undefined') {
    // 客户端可以使用 toast
    import('sonner').then(({ toast }) => {
      const method = payload.type === 'success' ? toast.success : 
                     payload.type === 'error' ? toast.error :
                     payload.type === 'warning' ? toast.warning : toast.info;
      method(`${payload.title}: ${payload.message}`);
    });
  }
}

// 任务完成时发送通知
export function notifyTaskComplete(taskName: string, successCount: number, failCount: number) {
  sendNotification({
    type: 'success',
    title: '任务完成',
    message: `${taskName} 已完成，成功 ${successCount} 个，失败 ${failCount} 个`,
  });
}

// 通话完成时发送通知
export function notifyCallFinished(customerName: string, duration: string, intention?: string) {
  sendNotification({
    type: 'info',
    title: '通话完成',
    message: `${customerName} 通话结束，时长 ${duration}${intention ? `，意向度：${intention}` : ''}`,
  });
}

// RPA 任务完成时发送通知
export function notifyRpaTaskDone(taskName: string, addedCount: number) {
  sendNotification({
    type: 'success',
    title: 'RPA 任务完成',
    message: `${taskName} 已完成，成功添加 ${addedCount} 位客户微信`,
  });
}

// 导入客户完成时发送通知
export function notifyImportComplete(totalCount: number, successCount: number, failCount: number) {
  sendNotification({
    type: successCount > failCount ? 'success' : 'warning',
    title: '客户导入完成',
    message: `共导入 ${totalCount} 位客户，成功 ${successCount} 个，失败 ${failCount} 个`,
  });
}

// 外呼任务完成时发送通知
export function notifyOutboundComplete(taskName: string, calledCount: number, connectedCount: number) {
  sendNotification({
    type: 'success',
    title: '外呼任务完成',
    message: `${taskName} 已完成，呼叫 ${calledCount} 个，接通 ${connectedCount} 个`,
  });
}

// 系统通知
export function notifySystem(title: string, message: string, type: 'info' | 'warning' | 'error' = 'info') {
  sendNotification({
    type,
    title,
    message,
  });
}
