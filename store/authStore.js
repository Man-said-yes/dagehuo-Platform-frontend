import { defineStore } from "pinia";
import { ref } from "vue";
import {
  login as apiLogin,
  register as apiRegister,
  loginWithUsername as apiLoginWithUsername,
  bindStudentId as apiBind,
  testAuth,
} from "@/api/auth";
import { getUserInfo as apiGetUserInfo } from "@/api/user";
import { useUserStore } from "./userStore";

export const useAuthStore = defineStore("auth", () => {
  //测试token
  // const TEST_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI0Iiwib3BlbmlkIjoidGVzdF91c2VyXzAwNCIsInJvbGUiOiJ1c2VyIiwiaWF0IjoxNzczNzU3NzgxLCJleHAiOjE4MDUyOTM3ODF9.wCyZk2zrxH19vlx7NrH67E0n1nIrmtOYAcfm4JrI0A0";
  // uni.setStorageSync("token", TEST_TOKEN);//测完删除

  const userInfo = ref(uni.getStorageSync("userInfo") || null);

  const token = ref(uni.getStorageSync("token") || "");
  // const token = ref(TEST_TOKEN)//测完删除

  const isLogged = ref(!!token.value);
  // const isLogged = ref(true)//测完删除

  const setUser = (user) => {
    userInfo.value = user;
    uni.setStorageSync("userInfo", user);
  };

  const setToken = (t) => {
    token.value = t;
    isLogged.value = !!t;
    uni.setStorageSync("token", t);
  };

  const clearUser = () => {
    userInfo.value = null;
    token.value = "";
    isLogged.value = false;
    uni.removeStorageSync("userInfo");
    uni.removeStorageSync("token");
    const userStore = useUserStore();
    userStore.clearUser();
  };

  const login = async (code) => {
    try {
      const res = await apiLogin({ code });
      setToken(res.TOKEN);

      // 根据接口文档，后端返回 registered 字段
      // registered: true - 用户已绑定学号，直接进入登录状态
      // registered: false - 新用户，需要绑定学号
      if (res.registered) {
        // 已绑定用户，直接获取用户信息
        await fetchUserInfo();
      }
      // 如果 registered 为 false，不调用 fetchUserInfo，让页面弹出绑定学号弹窗

      return res;
    } catch (err) {
      console.error("Login failed:", err);
      throw err;
    }
  };

  const register = async (username, password) => {
    try {
      const res = await apiRegister({ username, password });
      setToken(res.TOKEN);
      return res;
    } catch (err) {
      console.error("Register failed:", err);
      throw err;
    }
  };

  const loginWithUsername = async (username, password) => {
    try {
      const res = await apiLoginWithUsername({ username, password });
      setToken(res.TOKEN);
      return res;
    } catch (err) {
      console.error("Login with username failed:", err);
      throw err;
    }
  };

  const bind = async (studentId) => {
    try {
      await apiBind({ studentId });
      // 绑定成功后获取用户信息
      await fetchUserInfo();
    } catch (err) {
      console.error("Bind failed:", err);
      throw err;
    }
  };

  const fetchUserInfo = async () => {
    if (!token.value) return;
    try {
      const res = await apiGetUserInfo();
      setUser(res);
	  console.log(userInfo.value)
      return res;
    } catch (err) {
      console.error("Fetch user info failed:", err);
      if (err.statusCode === 401) {
        clearUser();
      }
      throw err;
    }
  };

  // fetchUserInfo(); //自动获取数据，测完删除

  return {
    userInfo,
    token,
    isLogged,
    login,
    register,
    loginWithUsername,
    bind,
    fetchUserInfo,
    clearUser,
  };
});
