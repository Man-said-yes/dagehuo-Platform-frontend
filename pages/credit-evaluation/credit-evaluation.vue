<template>
  <view class="evaluation-container">
    <!-- 自定义导航栏 -->
    <CustomNavBar title="" />

    <scroll-view scroll-y class="content-scroll">
      <view class="content">
        <!-- Activity Info -->
        <view class="activity-info card">
          <text class="activity-title">{{ activityTitle }}</text>
          <text class="activity-status">活动已结束</text>
        </view>

        <!-- Members to Evaluate -->
        <view class="members-list">
          <view
            v-for="member in members"
            :key="member.id"
            class="member-card card"
            v-if="String(member.id || member.userId || member.user_id || member.UserId || member.uid) !== String(userStore.currentUser?.id)"
          >
            <view class="member-header">
              <image
                :src="member.avatar || defaultAvatar"
                class="avatar-sm"
                mode="aspectFill"
              />
              <text class="member-name">{{ member.nickname }}</text>
            </view>

            <view class="rating-group">
              <view
                :class="[
                  'rating-btn',
                  'reliable',
                  ratings[member.id] === 'reliable' ? 'active' : '',
                ]"
                @click="handleRating(member.id, 'reliable')"
              >
                <image
                  class="icon-image"
                  src="/static/thumbs-up.png"
                  mode="aspectFit"
                ></image>
                <text class="rating-text">靠谱</text>
              </view>

              <view
                :class="[
                  'rating-btn',
                  'flaky',
                  ratings[member.id] === 'flaky' ? 'active' : '',
                ]"
                @click="handleRating(member.id, 'flaky')"
              >
                <text class="rating-icon">🕊️</text>
                <text class="rating-text">鸽子</text>
              </view>
            </view>
          </view>
        </view>
      </view>
      <view class="pb-safe"></view>
    </scroll-view>

    <!-- Submit Button -->
    <view class="bottom-bar">
      <view class="submit-btn" @click="submitEvaluation">
        <text>提交评价</text>
      </view>
      <view class="pb-safe"></view>
    </view>
  </view>
</template>

<script setup>
import { ref, reactive } from "vue";
import { onLoad } from "@dcloudio/uni-app";
import { useEventStore } from "@/store/eventStore";
import { useUserStore } from "@/store/userStore";
import { storeToRefs } from "pinia";
import { checkAuth } from "@/utils/auth.js";

const eventStore = useEventStore();
const userStore = useUserStore();
const { currentParticipants } = storeToRefs(eventStore);

const eventId = ref("");
const activityTitle = ref("");
const members = ref([]);
const ratings = reactive({});
const defaultAvatar = "/static/default-avatar.png";

const fetchMembers = async (id) => {
  try {
    await eventStore.fetchParticipants(id);
    // 排除自己
    await userStore.fetchUserInfo();
    const currentUser = userStore.currentUser;
    console.log('Current user:', currentUser);
    const currentUserId = currentUser?.id;
    console.log('Current user ID:', currentUserId, 'Type:', typeof currentUserId);
    console.log('All participants:', currentParticipants.value);
    
    members.value = (currentParticipants.value || []).filter(m => {
      let memberId;
      if (typeof m === 'object') {
        // 尝试多种可能的ID字段
        memberId = m.id || m.userId || m.user_id || m.UserId || m.uid;
      } else {
        memberId = m;
      }
      console.log('Processing member:', m, 'Member ID:', memberId, 'Type:', typeof memberId);
      
      // 确保类型一致后比较
      return String(memberId) !== String(currentUserId);
    });
    
    console.log('Filtered members:', members.value);
  } catch (err) {
    console.error("Fetch members failed:", err);
  }
};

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
    activityTitle.value = options.title || "活动评价";
    fetchMembers(options.eventId);
  }
});

const handleRating = (memberId, rating) => {
  if (ratings[memberId] === rating) {
    delete ratings[memberId];
  } else {
    ratings[memberId] = rating;
  }
};

const goBack = () => {
  uni.navigateBack();
};

const submitEvaluation = async () => {
  const evaluatedIds = Object.keys(ratings);
  if (evaluatedIds.length === 0) {
    uni.showToast({ title: "请至少评价一位队友", icon: "none" });
    return;
  }

  uni.showLoading({ title: "提交中..." });
  try {
    // 循环提交评价
    for (const userId of evaluatedIds) {
      const type = ratings[userId];
      await userStore.evaluateUser(userId, type);
    }

    uni.hideLoading();
    uni.showToast({ title: "评价成功", icon: "success" });
    setTimeout(() => {
      uni.navigateBack();
    }, 1500);
  } catch (err) {
    uni.hideLoading();
    console.error("Submit evaluation failed:", err);
    uni.showToast({ title: "提交失败", icon: "none" });
  }
};
</script>

<style scoped>
.evaluation-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f8f8f8;
  box-sizing: border-box;
}

.content-scroll {
  flex: 1;
  min-height: 0;
  overflow: auto;
}

.content {
  padding: 32rpx;
}

.card {
  background-color: #ffffff;
  border-radius: 32rpx;
  padding: 32rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);
  margin-bottom: 24rpx;
}

.activity-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #333333;
  margin-bottom: 8rpx;
  display: block;
}

.activity-status {
  font-size: 26rpx;
  color: #999999;
}

.members-list {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.member-header {
  display: flex;
  align-items: center;
  gap: 24rpx;
  margin-bottom: 32rpx;
}

.avatar-sm {
  width: 80rpx;
  height: 80rpx;
  border-radius: 40rpx;
}

.member-name {
  font-size: 30rpx;
  color: #333333;
  font-weight: 500;
}

.rating-group {
  display: flex;
  gap: 24rpx;
}

.rating-btn {
  flex: 1;
  height: 88rpx;
  border: 2rpx solid #eeeeee;
  border-radius: 24rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12rpx;
  transition: all 0.2s;
}

.rating-btn.reliable.active {
  border-color: #4caf50;
  background-color: #e8f5e9;
  color: #2e7d32;
}

.rating-btn.flaky.active {
  border-color: #ff9800;
  background-color: #fff3e0;
  color: #ef6c00;
}

.rating-text {
  font-size: 28rpx;
  font-weight: 500;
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

.icon-image {
  width: 40rpx;
  height: 40rpx;
  vertical-align: middle;
}
</style>
