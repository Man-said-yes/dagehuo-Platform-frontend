<template>
  <view class="report-container">
    <!-- 自定义导航栏 -->
    <CustomNavBar title="" />

    <scroll-view scroll-y class="content-scroll">
      <view class="content">
        <!-- Reason Selection -->
        <view class="section">
          <text class="section-label">举报原因</text>
          <view class="reason-list card">
            <view
              v-for="(reason, index) in reasons"
              :key="reason"
              :class="[
                'reason-item',
                selectedReason === reason ? 'active' : '',
                index === reasons.length - 1 ? 'last' : '',
              ]"
              @click="selectedReason = reason"
            >
              <text
                :class="[
                  'reason-text',
                  selectedReason === reason ? 'active' : '',
                ]"
                >{{ reason }}</text
              >
              <view v-if="selectedReason === reason" class="check-icon">
                <image
                  class="icon-image"
                  src="/static/check.png"
                  mode="aspectFit"
                ></image>
              </view>
            </view>
          </view>
        </view>

        <!-- Description -->
        <view class="section">
          <text class="section-label">补充说明</text>
          <textarea
            v-model="description"
            placeholder="请详细描述举报内容，帮助我们更好地处理..."
            class="textarea-box card"
            placeholder-class="placeholder"
          />
        </view>
      </view>
      <view class="pb-safe"></view>
    </scroll-view>

    <!-- Submit Button -->
    <view class="bottom-bar">
      <view
        :class="['submit-btn', selectedReason ? '' : 'disabled']"
        @click="submitReport"
      >
        <text>提交举报</text>
      </view>
      <view class="pb-safe"></view>
    </view>
  </view>
</template>

<script setup>
import { ref } from "vue";
import { onLoad } from "@dcloudio/uni-app";
import { useEventStore } from "@/store/eventStore";
import { checkAuth } from "@/utils/auth.js";

const eventStore = useEventStore();
const eventId = ref("");
const selectedReason = ref("");
const description = ref("");

const reasons = ["色情低俗", "广告推销", "欺骗信息", "线下危险", "其他"];

onLoad(async (options) => {
  // 登录拦截检查
  const isAuthed = await checkAuth({
    onCancel: () => {
      uni.navigateBack();
    },
  });

  if (!isAuthed) return;

  if (options.eventId) {
    eventId.value = options.eventId;
  }
});

const goBack = () => {
  uni.navigateBack();
};

const submitReport = async () => {
  if (!selectedReason.value) return;

  uni.showLoading({ title: "提交中..." });
  try {
    // 根据接口文档，字段名为 reportReason
    await eventStore.reportEvent(eventId.value, {
      reportReason: selectedReason.value,
    });
    uni.hideLoading();
    uni.showToast({ title: "举报已收到", icon: "success" });
    setTimeout(() => {
      uni.navigateBack();
    }, 1500);
  } catch (err) {
    uni.hideLoading();
    console.error("Submit report failed:", err);
    uni.showToast({ title: "提交失败", icon: "none" });
  }
};
</script>

<style scoped>
.report-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f8f8f8;
   
}

.content-scroll {
  flex: 1;
}

.content {
  padding: 40rpx 32rpx;
}

.section {
  margin-bottom: 40rpx;
}

.section-label {
  font-size: 28rpx;
  color: #666666;
  margin-bottom: 20rpx;
  display: block;
}

.card {
  background-color: #ffffff;
  border-radius: 32rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);
  overflow: hidden;
}

.reason-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 32rpx 40rpx;
  border-bottom: 2rpx solid #f5f5f5;
}

.reason-item.active {
  background-color: #f0f7ff;
}

.reason-item.last {
  border-bottom: none;
}

.reason-text {
  font-size: 30rpx;
  color: #333333;
}

.reason-text.active {
  color: #007aff;
  font-weight: 600;
}

.check-icon {
  width: 40rpx;
  height: 40rpx;
  background-color: #007aff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.textarea-box {
  width: 100%;
  height: 320rpx;
  padding: 32rpx;
  font-size: 28rpx;
  background-color: #ffffff;
}

.placeholder {
  color: #999999;
}

.bottom-bar {
  background-color: #ffffff;
  padding: 24rpx 32rpx;
  border-top: 2rpx solid #eeeeee;
}

.submit-btn {
  background-color: #007aff;
  color: #ffffff;
  height: 96rpx;
  border-radius: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32rpx;
  font-weight: 600;
  box-shadow: 0 8rpx 24rpx rgba(0, 122, 255, 0.2);
}

.submit-btn.disabled {
  background: #e0e0e0;
  color: #999999;
  box-shadow: none;
}

.icon-image {
  width: 40rpx;
  height: 40rpx;
  vertical-align: middle;
}
</style>
