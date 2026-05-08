<template>
  <view class="about-container">
    <!-- 自定义导航栏 -->
    <CustomNavBar title="" />

    <view class="content">
      <!-- Logo -->
      <view class="logo-section">
        <image class="logo" src="/static/logo.png" mode="aspectFit"></image>
        <text class="app-name">搭个伙</text>
        <text class="version">版本 1.0.0</text>
      </view>

      <!-- 功能介绍 -->
      <view class="feature-section">
        <view class="feature-item">
          <text class="feature-icon">🎯</text>
          <text class="feature-text">精准匹配，快速组队</text>
        </view>
        <view class="feature-item">
          <text class="feature-icon">🤝</text>
          <text class="feature-text">线下活动，真实社交</text>
        </view>
        <view class="feature-item">
          <text class="feature-icon">🏆</text>
          <text class="feature-text">信誉体系，保障安全</text>
        </view>
        <view class="feature-item">
          <text class="feature-icon">📱</text>
          <text class="feature-text">便捷操作，一键发布</text>
        </view>
      </view>

      <!-- 联系我们 -->
      <view class="contact-section">
        <text class="section-title">联系我们</text>
        <text class="contact-text">客服邮箱：contact@dagehuo.com</text>
        <text class="contact-text">官方微信：dagehuo_wx</text>
      </view>

      <!-- 版权信息 -->
      <view class="copyright">
        <text class="copyright-text">© 2026 搭个伙团队</text>
        <text class="copyright-text">保留所有权利</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { onLoad } from "@dcloudio/uni-app";

onLoad(() => {
  // 页面加载逻辑
});
</script>

<style scoped>
.about-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #ffffff;
}

.content {
  flex: 1;
  padding: 60rpx 32rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 60rpx;
}

.logo-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24rpx;
}

.logo {
  width: 160rpx;
  height: 160rpx;
}

.app-name {
  font-size: 40rpx;
  font-weight: 600;
  color: #333333;
}

.version {
  font-size: 28rpx;
  color: #999999;
}

.feature-section {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 32rpx;
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 24rpx;
  padding: 24rpx;
  background-color: #f8f8f8;
  border-radius: 16rpx;
}

.feature-icon {
  font-size: 40rpx;
}

.feature-text {
  font-size: 30rpx;
  color: #333333;
}

.contact-section {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.section-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #333333;
  margin-bottom: 8rpx;
}

.contact-text {
  font-size: 28rpx;
  color: #666666;
}

.copyright {
  margin-top: auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
}

.copyright-text {
  font-size: 24rpx;
  color: #999999;
}
</style>