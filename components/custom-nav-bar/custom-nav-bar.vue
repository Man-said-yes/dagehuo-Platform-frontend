<template>
  <view>
    <view class="nav-bar-container" :style="{ backgroundColor: backgroundColor }">
      <view :style="{ height: statusBarHeight + 'px' }"></view>
      
      <view class="nav-bar-content" :style="{ height: contentHeight + 'px' }">
        <view class="nav-left" v-if="showBack" @tap.stop="handleBack">
          <image
            class="icon-image"
            src="/static/arrow-left.png"
            mode="aspectFit"
          ></image>
        </view>
        <view v-else class="nav-left-placeholder"></view>

        <view class="nav-bar-title">
          <image
            v-if="avatar"
            :src="avatar"
            class="title-avatar"
            mode="aspectFill"
            @error="handleImageError"
          ></image>
          <text class="title-text">{{ title }}</text>
        </view>

        <view class="nav-right">
          <slot name="right"></slot>
        </view>
      </view>
    </view>
    
    <view class="nav-bar-placeholder" :style="placeholderStyle"></view>
  </view></template>

<script setup>
import { computed } from "vue";
import { useAppStore } from "@/store/appStore";

const props = defineProps({
  title: { type: String, default: "" },
  showBack: { type: Boolean, default: true },
  backgroundColor: { type: String, default: "#ffffff" },
  avatar: { type: String, default: "" },
});

const appStore = useAppStore();
const defaultAvatar = "/static/default-avatar.png";

const statusBarHeight = computed(() => appStore.systemInfo.statusBarHeight || 20);

const isWechat = computed(() => {
  // #ifdef MP-WEIXIN
  return true;
  // #endif
  return false;
});

const contentHeight = computed(() => {
  if (isWechat.value && appStore.menuButtonInfo.height) {
    const menu = appStore.menuButtonInfo;
    return (menu.top - statusBarHeight.value) * 2 + menu.height;
  }
  return 44; 
});

const placeholderStyle = computed(() => {
  const h = statusBarHeight.value + contentHeight.value;
  return `height: ${h > 0 ? h : 88}px; width: 100%;`; 
});

const handleImageError = (e) => { e.target.src = defaultAvatar; };

const handleBack = () => {
  const pages = getCurrentPages();
  if (pages.length > 1) {
    uni.navigateBack();
  } else {
    uni.switchTab({ url: "/pages/home/home" });
  }
};
</script>

<style scoped>
.nav-bar-container {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  z-index: 999;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
}

.nav-bar-content {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.nav-left {
  width: 80rpx;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: all 0.3s ease;
}

.nav-left-placeholder {
  width: 80rpx;
  flex-shrink: 0;
}

.nav-left:active {
  transform: scale(0.95);
}

.nav-bar-title {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12rpx;
  min-width: 0;
}

.title-text {
  font-size: 32rpx;
  font-weight: 600;
  color: #1d1d1f;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  letter-spacing: 1rpx;
}

.title-avatar {
  width: 44rpx;
  height: 44rpx;
  border-radius: 50%;
  border: 2rpx solid #f0f0f0;
}

.nav-right {
  min-width: 80rpx;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  gap: 16rpx;
}

.icon-image {
  width: 40rpx;
  height: 40rpx;
  transition: all 0.3s ease;
}

.icon-image:active {
  transform: scale(0.9);
}

.nav-bar-placeholder {
  width: 100%;
}
</style>
