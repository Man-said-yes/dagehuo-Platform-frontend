import { defineStore } from "pinia";
import { ref, computed } from "vue";
import {
  getUserInfo,
  updateUserInfo as apiUpdateUserInfo,
  updateNickname as apiUpdateNickname,
  updatePhone as apiUpdatePhone,
  updateGender as apiUpdateGender,
  addCredit as apiAddCredit,
  deductCredit as apiDeductCredit,
  getCreditHistory,
} from "@/api/user";

export const useUserStore = defineStore("user", () => {
  const currentUser = ref(null);
  const creditHistory = ref([]);
  const isLoading = ref(false);

  const isLoggedIn = computed(() => !!currentUser.value);

  const fetchUserInfo = async () => {
    isLoading.value = true;
    try {
      const res = await getUserInfo();
      currentUser.value = res;
	  // console.log(currentUser.value)
      return res;
    } catch (err) {
      console.error("Fetch user info failed:", err);
      // 如果获取失败且是 401，清空用户信息
      if (err.statusCode === 401) {
        currentUser.value = null;
      }
      throw err;
    } finally {
      isLoading.value = false;
    }
  };

  const updateUserInfo = async (data) => {
    try {
      await apiUpdateUserInfo(data);
      await fetchUserInfo();
    } catch (err) {
      console.error("Update user info failed:", err);
      throw err;
    }
  };

  const updateNickname = async (nickname) => {
    try {
      await apiUpdateNickname(nickname);
      await fetchUserInfo();
    } catch (err) {
      console.error("Update nickname failed:", err);
      throw err;
    }
  };

  const updatePhone = async (phone) => {
    try {
      await apiUpdatePhone(phone);
      await fetchUserInfo();
    } catch (err) {
      console.error("Update phone failed:", err);
      throw err;
    }
  };

  const updateGender = async (gender) => {
    try {
      await apiUpdateGender(gender);
      await fetchUserInfo();
    } catch (err) {
      console.error("Update gender failed:", err);
      throw err;
    }
  };

  const evaluateUser = async (userId, type) => {
    try {
      if (type === "reliable") {
        await apiAddCredit(userId);
      } else {
        await apiDeductCredit(userId);
      }
    } catch (err) {
      console.error("Evaluate user failed:", err);
      throw err;
    }
  };

  const fetchCreditHistory = async (userId) => {
    try {
      const res = await getCreditHistory(userId);
      creditHistory.value = res || [];
      return res;
    } catch (err) {
      console.error("Fetch credit history failed:", err);
      throw err;
    }
  };

  const clearUser = () => {
    currentUser.value = null;
  };

  return {
    currentUser,
    creditHistory,
    isLoading,
    isLoggedIn,
    fetchUserInfo,
    updateUserInfo,
    updateNickname,
    updatePhone,
    updateGender,
    evaluateUser,
    fetchCreditHistory,
    clearUser,
  };
});
