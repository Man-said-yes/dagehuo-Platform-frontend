<template>
  <view class="evaluation-center-container">
    <CustomNavBar title="评价中心" :showBack="true" />

    <scroll-view
      scroll-y
      class="content-scroll"
      @refresherrefresh="onRefresh"
      :refresher-enabled="true"
      :refresher-triggered="isRefreshing"
    >
      <view class="content">
        <!-- 空状态 -->
        <view
          v-if="pendingEvents.length === 0 && !isLoading"
          class="empty-state"
        >
          <image
            class="empty-icon"
            src="/static/empty.png"
            mode="aspectFit"
          ></image>
          <text class="empty-text">暂无可评价的活动</text>
        </view>

        <!-- 活动卡片列表 -->
        <view
          v-for="event in pendingEvents"
          :key="event.id"
          class="event-card card"
        >
          <view class="event-header">
            <text class="event-title">{{ event.title }}</text>
            <text class="event-time">{{ formatEventTime(event.eventTime) }}</text>
          </view>

          <!-- 该活动的成员列表 -->
          <view class="members-list">
            <view
              v-for="member in eventMembersMap[event.id]"
              :key="member.id || member.userId"
              class="member-item"
            >
              <image
                :src="member.avatar || defaultAvatar"
                class="member-avatar"
                mode="aspectFill"
              />
              <text class="member-name">{{ member.nickname }}</text>
              
              <!-- 评价选择按钮 -->
              <view class="rating-buttons">
                <view
                  class="rating-btn reliable"
                  :class="{ 'active': eventRatings[event.id]?.[member.id || member.userId] === 'reliable' }"
                  @click="selectRating(event.id, member.id || member.userId, 'reliable')"
                >
                  <image class="icon-image" src="/static/thumbs-up.png" mode="aspectFit"></image>
                  <text>靠谱</text>
                </view>
                <view
                  class="rating-btn flaky"
                  :class="{ 'active': eventRatings[event.id]?.[member.id || member.userId] === 'flaky' }"
                  @click="selectRating(event.id, member.id || member.userId, 'flaky')"
                >
                  <text class="flaky-icon">🕊️</text>
                  <text>鸽子</text>
                </view>
              </view>
            </view>

            <!-- 无其他参与者时的提示 -->
            <view v-if="eventMembersMap[event.id]?.length === 0" class="no-members-tips">
              <text>该活动没有其他参与者</text>
            </view>
          </view>

          <!-- 统一提交按钮 -->
          <view class="submit-action">
            <view class="submit-btn" @click="submitEventRating(event.id)">
              <text>提交该活动评价</text>
            </view>
          </view>
        </view>

        <view v-if="isLoading" class="loading-state">
          <text class="loading-text">加载中...</text>
        </view>
      </view>
      <view class="pb-safe"></view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref, reactive, onMounted } from "vue";
import { storeToRefs } from "pinia";
import { useEventStore } from "@/store/eventStore";
import { useUserStore } from "@/store/userStore";
import { useAuthStore } from "@/store/authStore";
import { onLoad } from "@dcloudio/uni-app";
import { formatEventTime } from "@/utils/date";
import request from "@/utils/request"; // 引入请求工具调用 rate 接口

const eventStore = useEventStore();
const userStore = useUserStore();
const authStore = useAuthStore();
const { userInfo } = storeToRefs(authStore);

const isLoading = ref(false);
const isRefreshing = ref(false);
const defaultAvatar = "/static/default-avatar.png";

const pendingEvents = ref([]);
// 用于存储每个活动的成员映射表 { eventId: [member1, member2] }
const eventMembersMap = reactive({});
// 用于存储本地的选择状态 { eventId: { memberId: 'reliable' | 'flaky' } }
const eventRatings = reactive({});

// 加载数据
const loadData = async () => {
  isLoading.value = true;
  try {
    // 1. 获取参与过的活动
    await eventStore.fetchParticipatedEvents();
    
    // 2. 筛选出待评价活动（已结束 status=3，且尚未评价 hasRated=0）
    const participatedEvents = eventStore.participatedEvents ||[];
    pendingEvents.value = participatedEvents.filter(e => e.hasRated === 0 && e.status === 3);

    const currentUserId = userInfo.value?.userId || userInfo.value?.id;

    // 3. 并发获取所有待评价活动的成员信息
    await Promise.all(pendingEvents.value.map(async (event) => {
      const participants = await eventStore.fetchParticipants(event.id);
      // 过滤掉自己
      eventMembersMap[event.id] = participants.filter(m => (m.id || m.userId) !== currentUserId);
      
      // 初始化该活动的评价状态对象
      if (!eventRatings[event.id]) {
        eventRatings[event.id] = {};
      }
    }));
  } catch (err) {
    console.error("加载待评价活动失败:", err);
  } finally {
    isLoading.value = false;
  }
};

onLoad(() => {
  loadData();
});

const onRefresh = () => {
  isRefreshing.value = true;
  loadData().finally(() => {
    isRefreshing.value = false;
  });
};

// 用户点击选项（仅改变本地选中状态）
const selectRating = (eventId, memberId, type) => {
  if (!eventRatings[eventId]) {
    eventRatings[eventId] = {};
  }
  eventRatings[eventId][memberId] = type;
};

// 提交单个活动的评价
const submitEventRating = async (eventId) => {
  const members = eventMembersMap[eventId] || [];
  const ratings = eventRatings[eventId] || {};

  // 1. 强制检验：是否所有人都已被评价
  if (members.length > 0 && Object.keys(ratings).length !== members.length) {
    uni.showToast({ title: "请对所有参与者进行评价", icon: "none" });
    return;
  }

  uni.showLoading({ title: "提交中..." });
  try {
    // 2. 并发提交所有成员的信誉分评价 (调用 userStore 的逻辑)
    if (members.length > 0) {
      const promises = Object.keys(ratings).map(memberId => {
        const type = ratings[memberId]; // 'reliable' 或 'flaky'
        return userStore.evaluateUser(memberId, type);
      });
      await Promise.all(promises);
    }

    // 3. 调用后端接口：标记该活动为已评价
    await request.post(`/event/${eventId}/rate`);

    // 4. 前端清理：从列表中移除该活动
    pendingEvents.value = pendingEvents.value.filter(e => e.id !== eventId);
    delete eventMembersMap[eventId];
    delete eventRatings[eventId];

    uni.hideLoading();
    uni.showToast({ title: "活动评价完成", icon: "success" });

  } catch (err) {
    uni.hideLoading();
    console.error("提交评价失败:", err);
    uni.showToast({ title: "评价提交失败，请重试", icon: "none" });
  }
};
</script>

<style scoped>
.evaluation-center-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f8f8f8;

}

.content-scroll {
  flex: 1;
}

.content {
  padding: 32rpx;
}

.card {
  background-color: #ffffff;
  border-radius: 24rpx;
  padding: 32rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);
  margin-bottom: 24rpx;
}

.event-header {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  margin-bottom: 24rpx;
  padding-bottom: 24rpx;
  border-bottom: 2rpx solid #f5f5f5;
}

.event-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #333333;
}

.event-time {
  font-size: 24rpx;
  color: #999999;
}

.members-list {
  display: flex;
  flex-direction: column;
  gap: 32rpx;
}

.member-item {
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.member-avatar {
  width: 80rpx;
  height: 80rpx;
  border-radius: 40rpx;
  flex-shrink: 0;
  background-color: #eee;
}

.member-name {
  flex: 1;
  font-size: 28rpx;
  color: #333333;
  font-weight: 500;
}

.rating-buttons {
  display: flex;
  gap: 16rpx;
}

.rating-btn {
  padding: 12rpx 24rpx;
  border-radius: 32rpx;
  font-size: 24rpx;
  display: flex;
  align-items: center;
  gap: 8rpx;
  border: 2rpx solid transparent;
  background-color: #f5f5f5;
  color: #666;
  transition: all 0.2s;
}

/* 靠谱激活状态 */
.rating-btn.reliable.active {
  background-color: #e8f5e9;
  border-color: #4caf50;
  color: #2e7d32;
}

/* 鸽子激活状态 */
.rating-btn.flaky.active {
  background-color: #fff3e0;
  border-color: #ff9800;
  color: #ef6c00;
}

.icon-image {
  width: 32rpx;
  height: 32rpx;
}

.flaky-icon {
  font-size: 32rpx;
}

.no-members-tips {
  text-align: center;
  font-size: 26rpx;
  color: #999;
  padding: 20rpx 0;
}

.submit-action {
  margin-top: 32rpx;
  padding-top: 24rpx;
  border-top: 2rpx dashed #eeeeee;
}

.submit-btn {
  background-color: #007aff;
  color: #ffffff;
  height: 88rpx;
  border-radius: 44rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 30rpx;
  font-weight: 600;
  box-shadow: 0 8rpx 24rpx rgba(0, 122, 255, 0.2);
}

.empty-state {
  padding-top: 200rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24rpx;
}

.empty-icon {
  width: 200rpx;
  height: 200rpx;
  opacity: 0.5;
}

.empty-text {
  font-size: 28rpx;
  color: #999999;
}

.loading-state {
  padding-top: 200rpx;
  display: flex;
  justify-content: center;
}

.loading-text {
  font-size: 28rpx;
  color: #007aff;
}
</style>