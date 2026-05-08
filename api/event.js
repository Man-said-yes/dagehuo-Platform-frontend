import request from "@/utils/request";

/**
 * 活动相关接口
 */

// 获取活动列表（公开接口，不需要登录）
export const getEventList = (params) => request.get("/event/list", params, undefined, false);

// 获取活动详情（公开接口，不需要登录）
export const getEventDetail = (eventId) => request.get(`/event/${eventId}`, undefined, undefined, false);

// 获取我的活动
export const getMyEvents = () => request.get("/event/my");

// 获取我参与的活动
export const getParticipatedEvents = () => request.get("/event/participated");

// 根据处理状态获取被举报活动列表
export const getReportList = (status) =>
  request.get("/event/report/list/status", { status });

// 发布活动
export const createEvent = (data) => request.post("/event", data);

// 更新活动
export const updateEvent = (eventId, data) =>
  request.put(`/event/${eventId}`, data);

// 删除活动
export const deleteEvent = (eventId) => request.delete(`/event/${eventId}`);

// 加入活动
export const joinEvent = (eventId) => request.post(`/event/${eventId}/join`);

// 退出活动
export const exitEvent = (eventId) => request.post(`/event/${eventId}/exit`);

// 获取活动参与者详情
export const getEventParticipants = (eventId) =>
  request.get(`/event/${eventId}/participants`);

// 举报活动
export const reportEvent = (eventId, data) =>
  request.post(`/event/${eventId}/report`, data);

// 取消活动
export const cancelEvent = (eventId) =>
  request.post(`/event/${eventId}/cancel`);

// 结束活动
export const endEvent = (eventId) => request.post(`/event/${eventId}/end`);

// 搜索活动
export const searchEvents = (params) => request.get("/event/search", params);


// AI智能查询活动
export const aiSearchEvents = (data) => request.post("/event/ai/search", data);

// 获取附近活动列表
export const getNearbyEvents = (data) =>
  request.post("/event/list/nearby", data);

// 获取远处活动列表
export const getDistantEvents = (data) =>
  request.post("/event/list/distant", data);

// AI推荐活动
export const getAIRecommendedEvents = (data) =>
  request.post("/event/ai/interest", data);
