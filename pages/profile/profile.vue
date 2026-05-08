<template>
  <view class="profile-container">
    <!-- 自定义导航栏 -->
    <CustomNavBar title="我的" :showBack="false" />

    <view class="content">
      <!-- Profile Card -->
      <view class="profile-card" @click="handleProfileClick">
        <view class="avatar-section">
          <image
            :src="!isLoggedIn ? defaultAvatar : currentUser.avatar || defaultAvatar"
            :class="['avatar', !isLoggedIn ? 'grayscale' : '']"
            mode="aspectFill"
          />
          <view class="info-section">
            <text class="nickname">{{
              !isLoggedIn ? "点击登录" : currentUser.nickname || "微信用户"
            }}</text>
            <view v-if="isLoggedIn && currentUser.studentId" class="auth-info">
              <text class="student-id">学号：{{ maskedStudentId }}</text>
              <view class="auth-tag">
                <text class="auth-tag-text">已认证</text>
              </view>
            </view>
            <text v-if="isLoggedIn && !currentUser.studentId" class="sub-text"
              >未绑定学号</text
            >
          </view>
        </view>
      </view>

      <!-- Menu List -->
      <view class="menu-list">
        <view
          v-for="(item, index) in menuItems"
          :key="index"
          class="menu-item"
          @click="handleMenuClick(item)"
        >
          <view class="menu-left">
            <image class="icon-image" :src="item.icon" mode="aspectFit"></image>
            <text class="menu-label">{{ item.label }}</text>
          </view>
          <image
            class="icon-image"
            src="/static/chevron-right.png"
            mode="aspectFit"
          ></image>
        </view>
      </view>
    </view>

    <!-- User Data Modal -->
    <view
      v-if="showDataModal"
      class="modal-mask"
      @click="showDataModal = false"
    >
      <view class="modal-content" @click.stop>
        <text class="modal-title">我的数据</text>
        <view v-if="currentUser" class="data-list">
          <view class="data-item">
            <text class="data-label">昵称</text>
            <text class="data-value">{{
              currentUser.nickname || "未设置"
            }}</text>
          </view>
          <view class="data-item">
            <text class="data-label">学号</text>
            <text class="data-value">{{
              currentUser.studentId || "未绑定"
            }}</text>
          </view>
          <view class="data-item">
            <text class="data-label">手机号</text>
            <text class="data-value">{{ currentUser.phone || "未设置" }}</text>
          </view>
          <view class="data-item">
            <text class="data-label">性别</text>
            <text class="data-value">{{
              currentUser.gender === 1
                ? "男"
                : currentUser.gender === 2
                ? "女"
                : "未知"
            }}</text>
          </view>
        </view>
        <view class="modal-btn-primary" @click="showDataModal = false">
          <text>关闭</text>
        </view>
      </view>
    </view>

    <!-- Login Modal -->
    <view
      v-if="showLoginModal"
      class="modal-mask"
      @click="showLoginModal = false"
    >
      <view class="modal-content" @click.stop>
        <text class="modal-title">账号密码登录</text>
        <text class="modal-desc">首次登录自动为您创建账号</text>

        <input
          type="text"
          v-model="usernameInput"
          placeholder="请输入用户名"
          class="modal-input"
          placeholder-class="placeholder"
        />

        <view class="password-input-wrapper">
          <input
            :password="!showPassword" 
            v-model="passwordInput"
            placeholder="请输入密码"
            class="modal-input password-input"
            placeholder-class="placeholder"
          />
          <view class="password-eye" @click.stop="showPassword = !showPassword">
            <image 
              class="eye-icon" 
              :src="showPassword ? '/static/eye-open.png' : '/static/eye-close.png'" 
              mode="aspectFit"
            ></image>
          </view>
        </view>

        <view class="modal-btn-primary" @click="handleLogin">
          <text>登录</text>
        </view>

        <view class="modal-btn-secondary" @click="showLoginModal = false">
          <text>取消</text>
        </view>

        <view class="terms-section">
          <checkbox-group @change="onTermsChange">
            <label class="terms-label">
              <checkbox
                value="agreed"
                :checked="agreedToTerms"
                color="#007AFF"
                style="transform: scale(0.7)"
              />
              <text class="terms-text">我已阅读并同意</text>
              <text class="terms-link" @click.stop="viewTerms"
                >《用户协议》</text
              >
            </label>
          </checkbox-group>
        </view>
      </view>
    </view>

    <!-- Student ID Binding Modal -->
    <view
      v-if="showBindModal"
      class="modal-mask"
      @click="showBindModal = false"
    >
      <view class="modal-content" @click.stop>
        <text class="modal-title">绑定学号</text>
        <text class="modal-desc">绑定后可获得校园身份认证</text>

        <input
          type="text"
          v-model="studentIdInput"
          placeholder="请输入学号"
          class="modal-input"
          placeholder-class="placeholder"
        />

        <view class="modal-btn-primary" @click="handleBind">
          <text>确认绑定</text>
        </view>

        <view class="modal-btn-secondary" @click="showBindModal = false">
          <text>取消</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from "vue";
import { storeToRefs } from "pinia";
import { onShow } from "@dcloudio/uni-app";
import { useAuthStore } from "@/store/authStore";
import { useUserStore } from "@/store/userStore";

const authStore = useAuthStore();
const userStore = useUserStore();
const { currentUser, isLoggedIn } = storeToRefs(userStore);

const usernameInput = ref("");
const passwordInput = ref("");
const studentIdInput = ref("");
const agreedToTerms = ref(false);
const showLoginModal = ref(false);
const showBindModal = ref(false);
const showDataModal = ref(false);
const showPassword = ref(false);

const defaultAvatar = "/static/default-avatar.png";

const maskedStudentId = computed(() => {
  if (!currentUser.value?.studentId) return "";
  const studentId = currentUser.value.studentId.toString();
  if (studentId.length <= 4) return studentId;
  return studentId.slice(0, 4) + "*".repeat(studentId.length - 4);
});

const menuItems =[
  {
    icon: "/static/file-text.png",
    label: "活动记录",
    path: "/pages/activity-records/activity-records",
    needLogin: true,
  },
  {
    icon: "/static/star.png",
    label: "评价中心",
    path: "/pages/evaluation-center/evaluation-center",
    needLogin: true,
  },
  {
    icon: "/static/data.png",
    label: "个人数据",
    path: "/pages/my-data/my-data",
    needLogin: true,
  },
  {
    icon: "/static/settings.png",
    label: "设置",
    path: "/pages/settings/settings",
    needLogin: true,
  },
];

onShow(async () => {
  if (uni.getStorageSync("token")) {
    try {
      await userStore.fetchUserInfo();
    } catch (err) {
      console.error("Fetch user info onShow failed:", err);
    }
  }
});

const handleProfileClick = () => {
  if (!isLoggedIn.value) {
    showLoginModal.value = true;
  } else if (!currentUser.value.studentId) {
    showBindModal.value = true;
  } else {
    uni.navigateTo({ url: "/pages/profile-edit/profile-edit" });
  }
};

const checkLogin = () => {
  if (!isLoggedIn.value) {
    uni.showModal({
      title: "提示",
      content: "首次登录自动为您创建账号，是否立即登录？",
      success: (res) => {
        if (res.confirm) {
          showLoginModal.value = true;
        }
      },
    });
    return false;
  }
  return true;
};

const handleMenuClick = (item) => {
  if (item.needLogin && !checkLogin()) return;
  if (item.path) {
    uni.navigateTo({ url: item.path });
  }
};

// const handleLogin = async () => {
//   if (!agreedToTerms.value) {
//     uni.showToast({ title: "请先同意用户协议", icon: "none" });
//     return;
//   }

//   if (!usernameInput.value || !passwordInput.value) {
//     uni.showToast({ title: "请输入用户名和密码", icon: "none" });
//     return;
//   }

//   uni.showLoading({ title: "登录中..." });
//   try {
//     let res;
//     try {
//       // 1. 正常尝试登录
//       res = await authStore.loginWithUsername(
//         usernameInput.value,
//         passwordInput.value,
//       );
//     } catch (loginErr) {
//       // 2. 如果登录失败(一般是未注册)，则尝试执行注册
//       await authStore.register(usernameInput.value, passwordInput.value);
      
//       // 3. 【核心修复】注册成功后，必须自动用账号密码登录一次，从而拿到 Token，避免接下来的接口报 401 错
//       res = await authStore.loginWithUsername(
//         usernameInput.value,
//         passwordInput.value,
//       );
//     }

//     uni.hideLoading();
//     showLoginModal.value = false;
//     uni.showToast({ title: "登录成功", icon: "success" });

//     try {
//       await userStore.fetchUserInfo();
//       if (!currentUser.value.studentId) {
//         showBindModal.value = true;
//       }
//     } catch (fetchErr) {
//       showBindModal.value = true;
//     }
//   } catch (err) {
//     uni.hideLoading();
//     uni.showToast({
//       title: err.msg || err.message || "登录/注册失败",
//       icon: "none",
//     });
//   }
// };

const handleLogin = async () => {
  if (!agreedToTerms.value) {
    uni.showToast({ title: "请先同意用户协议", icon: "none" });
    return;
  }

  if (!usernameInput.value || !passwordInput.value) {
    uni.showToast({ title: "请输入用户名和密码", icon: "none" });
    return;
  }

  uni.showLoading({ title: "登录中..." });
  
  try {
    let res;
    try {
      res = await authStore.loginWithUsername(
        usernameInput.value,
        passwordInput.value,
      );
    } catch (loginErr) {
      try {
        await authStore.register(usernameInput.value, passwordInput.value);
        res = await authStore.loginWithUsername(
          usernameInput.value,
          passwordInput.value,
        );
      } catch (regErr) {
        if (regErr.msg && regErr.msg.includes("已存在")) {
          throw { msg: "用户名或密码错误" };
        } else {
          throw regErr;
        }
      }
    }

    uni.hideLoading();
    showLoginModal.value = false;
    uni.showToast({ title: "登录成功", icon: "success" });

    try {
      await userStore.fetchUserInfo();
      if (!currentUser.value.studentId) {
        showBindModal.value = true;
      }
    } catch (fetchErr) {
      showBindModal.value = true;
    }
    
  } catch (err) {
    uni.hideLoading();
    uni.showToast({
      title: err.msg || err.message || "登录失败，请稍后再试",
      icon: "none",
    });
  }
};

const handleBind = async () => {
  if (!studentIdInput.value) {
    uni.showToast({ title: "请输入学号", icon: "none" });
    return;
  }

  const studentIdPattern = /^24\d{9}$/;
  if (!studentIdPattern.test(studentIdInput.value)) {
    uni.showToast({ title: "学号必须是24开头的11位数字", icon: "none" });
    return;
  }

  uni.showLoading({ title: "绑定中..." });
  try {
    await authStore.bind(studentIdInput.value);
    await userStore.fetchUserInfo();
    showBindModal.value = false;
    uni.hideLoading();
    uni.showToast({ title: "绑定成功", icon: "success" });
  } catch (err) {
    uni.hideLoading();
  }
};

const onTermsChange = (e) => {
  agreedToTerms.value = e.detail.value.includes("agreed");
};

const viewTerms = () => {
  uni.showToast({ title: "查看用户协议", icon: "none" });
};
</script>

<style scoped>
.profile-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f8f8f8;
}

.content {
  padding: 40rpx 32rpx;
}

.profile-card {
  background-color: #ffffff;
  border-radius: 32rpx;
  padding: 40rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);
  margin-bottom: 40rpx;
}

.avatar-section {
  display: flex;
  align-items: center;
  gap: 32rpx;
}

.avatar {
  width: 128rpx;
  height: 128rpx;
  border-radius: 64rpx;
  background-color: #f0f0f0;
}

.avatar.grayscale {
  filter: grayscale(100%);
}

.info-section {
  flex: 1;
}

.nickname {
  font-size: 36rpx;
  font-weight: 600;
  color: #333333;
  margin-bottom: 8rpx;
  display: block;
}

.auth-info {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-bottom: 8rpx;
}

.student-id {
  font-size: 26rpx;
  color: #999999;
}

.auth-tag {
  background-color: #e6f1ff;
  padding: 4rpx 16rpx;
  border-radius: 20rpx;
}

.auth-tag-text {
  font-size: 20rpx;
  color: #0059c2;
}

.sub-text {
  font-size: 26rpx;
  color: #999999;
}

.menu-list {
  background-color: #ffffff;
  border-radius: 32rpx;
  overflow: hidden;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);
}

.menu-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 32rpx 40rpx;
  border-bottom: 2rpx solid #f5f5f5;
}

.menu-item:last-child {
  border-bottom: none;
}

.menu-item:active {
  background-color: #f9f9f9;
}

.menu-left {
  display: flex;
  align-items: center;
  gap: 24rpx;
}

.menu-label {
  font-size: 30rpx;
  color: #333333;
}

/* Modal */
.modal-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
  padding: 48rpx;
}

.modal-content {
  background-color: #ffffff;
  border-radius: 48rpx;
  padding: 48rpx;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.modal-title {
  font-size: 36rpx;
  font-weight: 600;
  color: #333333;
  margin-bottom: 32rpx;
}

.modal-desc {
  font-size: 28rpx;
  color: #999999;
  margin-bottom: 48rpx;
}

.data-list {
  width: 100%;
  margin-bottom: 40rpx;
}

.data-item {
  display: flex;
  justify-content: space-between;
  padding: 24rpx 0;
  border-bottom: 2rpx solid #f5f5f5;
}

.data-label {
  font-size: 28rpx;
  color: #666666;
}

.data-value {
  font-size: 28rpx;
  color: #333333;
  font-weight: 500;
}

.modal-input {
  width: 100%;
  height: 96rpx;
  background-color: #f3f3f5;
  border-radius: 32rpx;
  padding: 0 32rpx;
  font-size: 28rpx;
  margin-bottom: 32rpx;
  box-sizing: border-box;
}

.password-input-wrapper {
  width: 100%;
  position: relative;
  margin-bottom: 32rpx;
}

.password-input {
  margin-bottom: 0;
  padding-right: 90rpx;
}

.password-eye {
  position: absolute;
  right: 0;
  top: 0;
  bottom: 0;
  width: 90rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
}

.eye-icon {
  width: 44rpx;
  height: 44rpx;
}

.modal-btn-primary,
.modal-btn-secondary {
  width: 100%;
  height: 96rpx;
  border-radius: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32rpx;
  font-weight: 600;
  margin-bottom: 24rpx;
}

.modal-btn-primary {
  background-color: #007aff;
  color: #ffffff;
}

.modal-btn-secondary {
  background-color: #f3f3f5;
  color: #666666;
}

.terms-section {
  margin-top: 24rpx;
}

.terms-label {
  display: flex;
  align-items: center;
}

.terms-text {
  font-size: 24rpx;
  color: #999999;
}

.terms-link {
  font-size: 24rpx;
  color: #007aff;
}

.icon-image {
  width: 40rpx;
  height: 40rpx;
  vertical-align: middle;
}
</style>