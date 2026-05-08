<template>
  <view class="settings-container">
    <!-- 自定义导航栏 -->
    <CustomNavBar title="" />

    <view class="content">
      <!-- Menu List -->
      <view class="menu-list card">
        <view
          v-for="(item, index) in menuItems"
          :key="index"
          :class="['menu-item', index === menuItems.length - 1 ? 'last' : '']"
          @click="navigateTo(item.path)"
        >
          <text class="menu-label">{{ item.label }}</text>
          <image
            class="icon-image"
            src="/static/chevron-right.png"
            mode="aspectFit"
          ></image>
        </view>
      </view>

      <!-- Logout Button -->
      <view class="logout-btn card" @click="handleLogout">
        <text class="logout-text">退出登录</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from "vue";
import { onLoad } from "@dcloudio/uni-app";
import { useAuthStore } from "@/store/authStore";
import { checkAuth } from "@/utils/auth.js";

const authStore = useAuthStore();

const menuItems = [
  { label: "清除缓存", path: "clear-cache" },
  { label: "关于搭个伙", path: "/pages/about/about" },
  { label: "用户协议", path: "/pages/about/agreement" },
  { label: "隐私政策", path: "/pages/about/privacy" },
];

onLoad(async () => {
  // 登录拦截检查
  const isAuthed = await checkAuth({
    onCancel: () => {
      uni.navigateBack();
    },
  });

  if (!isAuthed) return;
});

const goBack = () => {
  uni.navigateBack();
};

const navigateTo = (path) => {
  if (path === "#") {
    uni.showToast({ title: "功能开发中", icon: "none" });
    return;
  }

  if (path === "clear-cache") {
    uni.showLoading({ title: "清除中..." });
    setTimeout(() => {
      uni.hideLoading();
      uni.showToast({ title: "清除成功", icon: "success" });
    }, 1000);
    return;
  }

  uni.navigateTo({ url: path });
};

const handleLogout = () => {
  uni.showModal({
    title: "提示",
    content: "确定要退出登录吗？",
    success: (res) => {
      if (res.confirm) {
        authStore.clearUser();
        uni.showToast({ title: "已退出登录", icon: "success" });
        setTimeout(() => {
          uni.reLaunch({ url: "/pages/home/home" });
        }, 1500);
      }
    },
  });
};
</script>

<style scoped>
.settings-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f8f8f8;
   
}

.content {
  padding: 40rpx 32rpx;
}

.card {
  background-color: #ffffff;
  border-radius: 32rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);
  margin-bottom: 40rpx;
  overflow: hidden;
}

.menu-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 32rpx 40rpx;
  border-bottom: 2rpx solid #f5f5f5;
}

.menu-item:active {
  background-color: #f9f9f9;
}

.menu-item.last {
  border-bottom: none;
}

.menu-label {
  font-size: 30rpx;
  color: #333333;
}

.icon-chevron-right {
  color: #cccccc;
  font-size: 32rpx;
}

.logout-btn {
  height: 96rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.logout-btn:active {
  background-color: #f9f9f9;
}

.logout-text {
  font-size: 32rpx;
  color: #ff3b30;
  font-weight: 500;
}

.icon-image {
  width: 40rpx;
  height: 40rpx;
  vertical-align: middle;
}
</style>
