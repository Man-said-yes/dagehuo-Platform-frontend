<template>
  <view class="my-data-container">
    <!-- 自定义导航栏 -->
    <CustomNavBar title="" />

    <view class="content">
      <!-- 2x2 数据宫格 -->
      <view class="data-grid">
        <view class="grid-row">
          <view class="grid-item">
            <text class="grid-value">{{ myEvents.length || 0 }}</text>
            <text class="grid-label">发布活动</text>
          </view>
          <view class="grid-item">
            <text class="grid-value">{{ participatedEvents.length || 0 }}</text>
            <text class="grid-label">参与活动</text>
          </view>
        </view>
        <view class="grid-row">
          <view class="grid-item">
            <view class="grid-value-container">
              <text class="grid-value">{{
                Number(currentUser?.creditScore) || 0
              }}</text>
              <image
                v-if="currentUser?.highCredit === 1"
                class="credit-badge"
                src="/static/medal.png"
                mode="aspectFit"
              ></image>
            </view>
            <text class="grid-label">信用分</text>
          </view>
          <view class="grid-item">
            <text class="grid-value"
              >{{ complianceRate }}<text class="percent-sign">%</text></text
            >
            <text class="grid-label">守约率</text>
          </view>
        </view>
      </view>

      <!-- 其他信息 -->
      <view class="info-section">
        <view class="info-item">
          <text class="info-label">注册时间</text>
          <text class="info-value">{{ userStats.registerTime || "未知" }}</text>
        </view>
        <view class="info-item">
          <text class="info-label">最近活跃</text>
          <text class="info-value">{{ userStats.lastActive || "未知" }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { storeToRefs } from "pinia";
import { onLoad } from "@dcloudio/uni-app";
import { useUserStore } from "@/store/userStore";
import { useEventStore } from "@/store/eventStore";
import { useAuthStore } from "@/store/authStore";
import { checkAuth } from "@/utils/auth.js";
import { formatEventTime } from "@/utils/date";

const userStore = useUserStore();
const eventStore = useEventStore();
const authStore = useAuthStore();
const { currentUser } = storeToRefs(userStore);
const { myEvents, participatedEvents } = storeToRefs(eventStore);
const { userInfo } = storeToRefs(authStore);

// 计算守约率
const complianceRate = computed(() => {
  const creditScore = Number(currentUser.value?.creditScore) || 0;
  if (creditScore >= 100) {
    return 100;
  } else {
    return creditScore;
  }
});

const userStats = ref({
  publishCount: 0,
  joinCount: 0,
  friendCount: 0,
  groupCount: 0,
  registerTime: "",
  lastActive: "",
});

const fetchUserStats = async () => {
  try {
    // 这里可以调用 API 获取用户统计数据
    // 暂时使用用户数据中的信息
    if (currentUser.value) {
      userStats.value = {
        publishCount: currentUser.value.publishCount || 0,
        joinCount: currentUser.value.joinCount || 0,
        friendCount: currentUser.value.friendCount || 0,
        groupCount: currentUser.value.groupCount || 0,
        registerTime: formatEventTime(currentUser.value.createTime) || "未知",
        lastActive: formatEventTime(currentUser.value.updateTime) || "未知",
      };
    }
  } catch (err) {
    console.error("Fetch user stats failed:", err);
  }
};

onLoad(async () => {
  // 登录拦截检查
  const isAuthed = await checkAuth({
    onCancel: () => {
      uni.navigateBack();
    },
  });

  if (!isAuthed) return;
  console.log('data')
  await userStore.fetchUserInfo();
  // 初始化活动数据
  await eventStore.fetchMyEvents();
  await eventStore.fetchParticipatedEvents();
  fetchUserStats();
  // console.log(userInfo.value)
});
</script>

<style scoped>
.my-data-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f8f8f8;

}

.content {
  padding: 40rpx 32rpx;
}

.data-grid {
  background-color: #ffffff;
  border-radius: 32rpx;
  padding: 32rpx;
  margin-bottom: 40rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);
}

.grid-row {
  display: flex;
  justify-content: space-around;
  padding: 32rpx 0;
}

.grid-row:first-child {
  border-bottom: 2rpx solid #f5f5f5;
}

.grid-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12rpx;
}

.grid-value-container {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.grid-value {
  font-size: 36rpx;
  font-weight: 600;
  color: #007aff;
}

.credit-badge {
  width: 24rpx;
  height: 24rpx;
}

.percent-sign {
  font-size: 24rpx;
  font-weight: 600;
  color: #007aff;
  margin-left: 4rpx;
}

.grid-label {
  font-size: 28rpx;
  color: #999999;
}

.info-section {
  background-color: #ffffff;
  border-radius: 32rpx;
  padding: 32rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24rpx 0;
  border-bottom: 2rpx solid #f5f5f5;
}

.info-item:last-child {
  border-bottom: none;
}

.info-label {
  font-size: 30rpx;
  color: #666666;
}

.info-value {
  font-size: 30rpx;
  color: #333333;
}
</style>
