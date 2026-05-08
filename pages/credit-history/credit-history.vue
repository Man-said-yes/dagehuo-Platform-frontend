<template>
  <view class="credit-container">
    <!-- 自定义导航栏 -->
    <CustomNavBar title="" />

    <view class="content">
      <!-- Score Card -->
      <view class="score-card card">
        <text class="score-label">当前信誉分</text>
        <text class="score-value">{{ currentUser?.creditScore || 0 }}</text>
        <view class="score-tip">
          <image
            class="icon-image"
            src="/static/info.png"
            mode="aspectFit"
          ></image>
          <text class="tip-text">信用优秀，可优先参与热门活动</text>
        </view>
      </view>

      <!-- History List -->
      <view class="history-section">
        <text class="section-title">信用明细</text>
        <scroll-view scroll-y class="history-list card">
          <view
            v-for="item in creditHistory"
            :key="item.id"
            class="history-item"
          >
            <view class="item-left">
              <text class="item-reason">{{ item.reason || "评价加分" }}</text>
              <text class="item-time">{{ item.createTime }}</text>
            </view>
            <view
              :class="['item-right', item.changeScore > 0 ? 'plus' : 'minus']"
            >
              <text
                >{{ item.changeScore > 0 ? "+" : ""
                }}{{ item.changeScore }}</text
              >
            </view>
          </view>

          <view
            v-if="creditHistory.length === 0 && !isLoading"
            class="empty-state"
          >
            <text class="empty-text">暂无记录</text>
          </view>
        </scroll-view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { storeToRefs } from "pinia";
import { onLoad } from "@dcloudio/uni-app";
import { useUserStore } from "@/store/userStore";
import { checkAuth } from "@/utils/auth.js";

const userStore = useUserStore();
const { creditHistory, currentUser, isLoading } = storeToRefs(userStore);

onLoad(async () => {
  // 登录拦截检查
  const isAuthed = await checkAuth({
    onCancel: () => {
      uni.navigateBack();
    },
  });

  if (!isAuthed) return;

  if (currentUser.value?.id) {
    userStore.fetchCreditHistory(currentUser.value.id);
  }
});

const goBack = () => {
  uni.navigateBack();
};
</script>

<style scoped>
.credit-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f8f8f8;
   
}

.content {
  padding: 40rpx 32rpx;
}

.score-card {
  background: linear-gradient(135deg, #007aff, #00e5ff);
  padding: 48rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  color: #ffffff;
  margin-bottom: 40rpx;
}

.score-label {
  font-size: 28rpx;
  opacity: 0.9;
  margin-bottom: 16rpx;
}

.score-value {
  font-size: 80rpx;
  font-weight: bold;
  margin-bottom: 24rpx;
}

.score-tip {
  display: flex;
  align-items: center;
  gap: 8rpx;
  background-color: rgba(255, 255, 255, 0.2);
  padding: 8rpx 24rpx;
  border-radius: 24rpx;
}

.tip-text {
  font-size: 24rpx;
}

.section-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #333333;
  margin-bottom: 24rpx;
  display: block;
}

.card {
  background-color: #ffffff;
  border-radius: 32rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);
  overflow: hidden;
}

.history-list {
  max-height: 60vh;
}

.history-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 32rpx 40rpx;
  border-bottom: 2rpx solid #f5f5f5;
}

.history-item:last-child {
  border-bottom: none;
}

.item-left {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.item-reason {
  font-size: 30rpx;
  color: #333333;
  font-weight: 500;
}

.item-time {
  font-size: 24rpx;
  color: #999999;
}

.item-right {
  font-size: 36rpx;
  font-weight: bold;
}

.item-right.plus {
  color: #4caf50;
}

.item-right.minus {
  color: #ff3b30;
}

.empty-state {
  padding: 100rpx 0;
  text-align: center;
}

.empty-text {
  font-size: 28rpx;
  color: #999999;
}

.icon-image {
  width: 40rpx;
  height: 40rpx;
  vertical-align: middle;
}
</style>
