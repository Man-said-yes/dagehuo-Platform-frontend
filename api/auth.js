import request from "@/utils/request";

/**
 * 认证相关接口
 */

// 微信登录
export const login = (data) => request.post("/auth/login", data);

// 用户注册
export const register = (data) => request.post("/auth/register", data);

// 用户登录（用户名密码）
export const loginWithUsername = (data) => request.post("/auth/login", data);

// 绑定学号
export const bindStudentId = (data) => request.post("/auth/bind", data);

// 管理员登录
export const adminLogin = (data) => request.post("/auth/admin/login", data);

// 服务连通性测试
export const testAuth = () => request.get("/auth/test");
