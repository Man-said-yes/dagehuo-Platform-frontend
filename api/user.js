import request from '@/utils/request';

/**
 * 用户相关接口
 */

// 获取当前用户信息
export const getUserInfo = () => request.get('/user/info');

// 获取指定用户信息
export const getTargetUserInfo = (userId) => request.get(`/user/info/${userId}`);

// 更新当前用户信息
export const updateUserInfo = (data) => request.put('/user/info', data);

// 修改昵称
export const updateNickname = (nickname) => request.put('/user/nickname', { nickname });

// 修改手机号
export const updatePhone = (phone) => request.put('/user/phone', { phone });

// 修改性别
export const updateGender = (gender) => request.put('/user/gender', { gender });

// 更新信誉分
export const updateCreditScore = (creditScore) => request.put('/user/credit', { creditScore });

// 给用户添加信誉分（靠谱）
export const addCredit = (userId) => request.post(`/user/credit/add/${userId}`);

// 给用户扣除信誉分（鸽子）
export const deductCredit = (userId) => request.post(`/user/credit/deduct/${userId}`);

// 查询信誉分历史记录
export const getCreditHistory = (userId) => request.get(`/user/credit/history/${userId}`);
