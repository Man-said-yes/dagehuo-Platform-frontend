import request from '@/utils/request';

/**
 * 系统通知相关接口
 */

// 获取用户的系统通知列表
export const getNotificationList = () => request.get('/notification/list');

// 根据类型获取系统通知
export const getNotificationByType = (type) => request.get('/notification/list/type', { type });

// 获取未读通知数量
export const getUnreadCount = () => request.get('/notification/unread/count');

// 标记通知为已读
export const markAsRead = (notificationId) => request.put(`/notification/${notificationId}/read`);

// 批量标记通知为已读
export const markAllAsRead = (ids) => request.put('/notification/read/batch',ids);
