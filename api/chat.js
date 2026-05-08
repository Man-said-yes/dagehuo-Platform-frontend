import request from "@/utils/request";

/**
 * 聊天相关接口
 */

// 获取用户群聊列表
export const getChatGroups = () => request.get("/chat/groups");

// 获取群聊详情
export const getGroupDetail = (groupId) =>
  request.get(`/chat/group/${groupId}`);

// 获取群聊成员列表
export const getGroupMembers = (groupId) =>
  request.get(`/chat/group/${groupId}/members`);

// 获取群聊消息
export const getGroupMessages = (groupId) =>
  request.get(`/chat/group/${groupId}/messages`);

// 发送消息
export const sendGroupMessage = (groupId, data) =>
  request.post(`/chat/group/${groupId}/message`, data);

// 标记消息已读
export const markGroupRead = (groupId) =>
  request.post(`/chat/group/${groupId}/read`);

// 添加群成员
export const addGroupMember = (groupId, data) =>
  request.post(`/chat/group/${groupId}/member`, data);

// 移除群成员
export const removeGroupMember = (groupId, userId) =>
  request.delete(`/chat/group/${groupId}/member/${userId}`);

// 解散群聊
export const dissolveGroup = (groupId) =>
  request.post(`/chat/group/${groupId}/dissolve`);

// 创建兴趣群
export const createInterestGroup = (data) =>
  request.post("/chat/interest-group", data);
