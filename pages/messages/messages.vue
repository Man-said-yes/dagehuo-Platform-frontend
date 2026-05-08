<template>
  <view class="messages-container">
    <!-- 自定义导航栏 -->
    <CustomNavBar title="消息" />

    <!-- Content List -->
    <scroll-view
      scroll-y
      class="chat-scroll"
      @refresherrefresh="onRefresh"
      :refresher-enabled="true"
      :refresher-triggered="isRefreshing"
    >
      <!-- System Notification Preview -->
      <view class="notification-preview">
        <uni-swipe-action>
          <uni-swipe-action-item
            :options="[
              {
                text: '标为已读',
                style: {
                  backgroundColor: '#007aff',
                },
              },
            ]"
            :disabled="
              !(
                unreadCount > 0 &&
                notifications.value &&
                notifications.value.length > 0
              )
            "
            @click="goToNotificationList"
            @click-option="(e) => handleSwipeAction(e, 'all')"
          >
            <view class="preview-card" @click="goToNotificationList">
              <view class="preview-left">
                <view class="preview-icon-box">
                  <image
                    class="preview-icon"
                    src="/static/notification.png"
                    mode="aspectFit"
                  ></image>
				  <view
				    v-if="
				      unreadCount > 0 
				    "
				    class="preview-badge"
				  >
				    <text class="badge-text">{{ unreadCount > 99 ? '99+' : unreadCount }}</text>
				  </view>
                </view>
                <view class="preview-content">
                  <text class="preview-title">系统通知</text>
                  <text class="preview-desc">{{
                    notificationPreviewDesc
                  }}</text>
                </view>
              </view>
              <view class="preview-right">
                <text class="preview-time">查看全部</text>
                
              </view>
            </view>
          </uni-swipe-action-item>
        </uni-swipe-action>
      </view>

      <!-- Chat Groups List -->
      <view class="chat-list">
        <uni-swipe-action>
          <uni-swipe-action-item
            v-for="room in chatGroups"
            :key="room.groupId"
            :options="[
              {
                text: '标为已读',
                style: {
                  backgroundColor: '#007aff',
                },
              },
            ]"
            :disabled="!(room.unreadCount && room.unreadCount > 0)"
            @click-option="(e) => handleChatSwipeAction(e, room.groupId)"
          >
            <view class="chat-item" :class="{ 'chat-item-dissolved': room.status === 2 }" @click="goToChat(room)">
              <view class="avatar-wrapper">
                <GroupAvatar
                  :avatars="room.members?.map((member) => member.avatar) || []"
                />
                <view
                  v-if="room.unreadCount && room.unreadCount > 0"
                  class="badge"
                >
                  <text class="badge-text">{{room.unreadCount > 99 ? '99+' : room.unreadCount }}</text>
                </view>
              </view>

              <view class="chat-info">
                <view class="chat-header">
                  <text class="chat-title">{{ room.groupName }}</text>
                  <text v-if="room.lastMessageTime" class="chat-time">{{
                    formatChatTime(room.lastMessageTime)
                  }}</text>
                </view>
                <text class="last-message">{{
                  room.lastMessage || "暂无消息"
                }}</text>
              </view>
            </view>
          </uni-swipe-action-item>
        </uni-swipe-action>

        <view
          v-if="chatGroups.length === 0 && !isChatLoading"
          class="empty-state"
        >
          <text class="empty-text">暂无消息</text>
        </view>
      </view>

      <view class="pb-safe"></view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref, computed } from "vue";
import { storeToRefs } from "pinia";
import { onShow } from "@dcloudio/uni-app";
import { useChatStore } from "@/store/chatStore";
import { useNotificationStore } from "@/store/notificationStore";
import { useUserStore } from "@/store/userStore";
import { formatEventTime } from "@/utils/date";
import { getTargetUserInfo } from "@/api/user";
import GroupAvatar from "@/components/GroupAvatar.vue";

const chatStore = useChatStore();
const notificationStore = useNotificationStore();
const { chatGroups, isLoading: isChatLoading } = storeToRefs(chatStore);
const {
  notifications,
  unreadCount,
  isLoading: isNotifLoading,
} = storeToRefs(notificationStore);

const isRefreshing = ref(false);

// 右滑操作选项
const rightOptions = [
  {
    text: "标为已读",
    style: {
      backgroundColor: "#007aff",
    },
  },
];

const chatRightOptions = [
  {
    text: "标为已读",
    style: {
      backgroundColor: "#007aff",
    },
  },
];

// 系统通知预览描述
const notificationPreviewDesc = computed(() => {
  if (notifications.value && notifications.value.length > 0) {
    const firstNotif = notifications.value[0];
    return firstNotif.content || "暂无通知";
  } else {
    return "暂无通知";
  }
});

const fetchData = async () => {
  try {
    // console.log("开始获取聊天群组数据...");
    await chatStore.fetchChatGroups();
    // console.log("获取到的聊天群组数据:", chatGroups.value);

    // 为每个群聊获取成员信息
    // console.log("开始获取群聊成员信息，共", chatGroups.value.length, "个群聊");
    for (const room of chatGroups.value) {
      // console.log("处理群聊:", room);
      if (room.groupId) {
        try {
          // console.log("获取群聊", room.groupId, "的成员列表...");
          await chatStore.fetchGroupMembers(room.groupId);
          const members = chatStore.currentGroupMembers;
          // console.log("获取到群聊", room.groupId, "的成员列表:", members);

          // 为每个成员获取详细信息
          const memberDetails = await Promise.all(
            members.map(async (member) => {
              try {
                // 如果member是对象且有userId属性
                const userId =
                  typeof member === "object" && member
                    ? member.userId || member.id
                    : member;
                if (userId) {
                  // console.log("获取用户", userId, "的详细信息...");
                  const userInfo = await getTargetUserInfo(userId);
                  // console.log("获取到用户", userId, "的详细信息:", userInfo);
                  return {
                    id: userId,
                    avatar: userInfo.avatar,
                    nickname: userInfo.nickname,
                    highCredit: userInfo.highCredit,
                  };
                }
                // console.log("成员没有有效的userId:", member);
                return null;
              } catch (err) {
                // console.error(`获取用户 ${member} 信息失败:`, err);
                return null;
              }
            }),
          );

          // 过滤掉null值
          room.members = memberDetails.filter(Boolean);
          // console.log(`群聊 ${room.groupId} 成员信息:`, room.members);
        } catch (err) {
          // console.error(`获取群聊 ${room.groupId} 成员失败:`, err);
          room.members = [];
        }
      } else {
        // console.log("群聊没有groupId属性:", room);
      }
    }

    // console.log("开始获取系统通知...");
    await notificationStore.fetchNotifications();
    // console.log("获取到的系统通知:", notificationStore.notifications);
  } catch (err) {
    console.error("Fetch data failed:", err);
  } finally {
    isRefreshing.value = false;
    // console.log("数据获取完成");
  }
};

onShow(async () => {
  fetchData();
  await notificationStore.fetchUnreadCount();
  // console.log(unreadCount.value)
});

const onRefresh = () => {
  isRefreshing.value = true;
  fetchData();
};

const goToChat = (room) => {
  // 检查活动是否已结束
  const isEventEnded =
    room.status === 3 ||
    (room.eventTime && new Date() > new Date(room.eventTime));

  if (isEventEnded) {
    uni.showModal({
      title: "活动已结束",
      content: "该活动已结束，前往评价中心为队友打分吧！",
      success: (res) => {
        if (res.confirm) {
          uni.navigateTo({ url: "/pages/credit-evaluation/credit-evaluation" });
        }
      },
    });
  } else {
    uni.navigateTo({
      url: `/pages/chat-room/chat-room?id=${room.groupId}&title=${room.groupName}`,
    });
  }
};

const goToNotificationList = () => {
  uni.navigateTo({ url: "/pages/message/notification-list" });
};

// 处理系统通知右滑操作
const handleSwipeAction = async (e, type) => {
  if (type === "all") {
    // 标记所有通知为已读，调用批量接口
    await notificationStore.markAllRead();
    uni.showToast({ title: "已标记为已读", icon: "success" });
  }
};

// 处理聊天消息右滑操作
const handleChatSwipeAction = async (e, roomId) => {
  // 标记聊天消息为已读，调用聊天已读接口
  try {
    await chatStore.markAsRead(roomId);
    uni.showToast({ title: "已标记为已读", icon: "success" });
  } catch (err) {
    console.error("Mark chat as read failed:", err);
  }
};

const getIconPath = (icon) => {
  const iconMap = {
    "icon-more": "/static/more.png",
    "icon-location": "/static/location.png",
    "icon-time": "/static/time.png",
    "icon-users": "/static/users.png",
  };
  return iconMap[icon] || "/static/more.png";
};

// 格式化聊天时间显示
const formatChatTime = (time) => {
  return formatEventTime(time);
};
</script>


<style scoped>
.messages-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f8f8f8;
}

.chat-scroll {
  flex: 1;
  height: 100%;
  min-height: 0;
  overflow: hidden;
}

.notification-preview {
  padding: 0;
}

.preview-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 32rpx;
  background-color: #ffffff;
  border-bottom: 2rpx solid #f5f5f5;
  border-radius: 0;
  box-shadow: none;
}

.preview-left {
  display: flex;
  align-items: center;
  flex: 1;
  min-width: 0;
}

.preview-icon-box {
  width: 96rpx;
  height: 96rpx;
  background-color: #f5f5f5;
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-right: 24rpx;
  position: relative; /* 确保定位参考 */
}

.preview-icon {
  width: 100%;
  height: 100%;
  vertical-align: middle;
  border-radius: 12rpx;
}

.preview-content {
  flex: 1;
  min-width: 0;
}

.preview-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #333333;
  margin-bottom: 8rpx;
  display: block;
}

.preview-desc {
  font-size: 26rpx;
  color: #666666;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  display: block;
}

.preview-right {
  display: flex;
  align-items: center;
  gap: 12rpx;
  position: relative;
}

.preview-time {
  font-size: 24rpx;
  color: #999999;
  flex-shrink: 0;
}

/* 系统通知角标样式优化 */
.preview-badge {
  position: absolute;
  top: 0;
  right: 0;
  transform: translate(35%, -35%);
  /* 加大盒子高度和最小宽度 */
  min-width: 38rpx; 
  height: 38rpx;
  background-color: #ff3b30;
  border-radius: 100rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 6rpx; /* 减少内边距，防止过度横向撑开 */
  flex-shrink: 0;
  border: 3rpx solid #ffffff;
  z-index: 10;
}

.chat-list {
  background-color: #f8f8f8;
}

.chat-item {
  display: flex;
  padding: 32rpx;
  border-bottom: 2rpx solid #f5f5f5;
  background-color: #ffffff;
}

.chat-item:active {
  background-color: #f9f9f9;
}

.avatar-wrapper {
  position: relative;
  margin-right: 24rpx;
}

.group-avatar {
  width: 96rpx;
  height: 96rpx;
  background-color: #f5f5f5;
  border-radius: 12rpx;
  display: flex;
  flex-wrap: wrap;
  padding: 6rpx;
  box-sizing: border-box;
}

/* 1个成员时的样式 */
.group-avatar-1 .group-avatar-item {
  width: 100%;
  height: 100%;
  margin: 0;
  border-radius: 8rpx;
  overflow: hidden;
}

/* 2个成员时的样式 */
.group-avatar-2 {
  flex-direction: column;
  justify-content: space-between;
}

.group-avatar-2 .group-avatar-item {
  width: 100%;
  height: 44rpx;
  margin: 0;
  border-radius: 8rpx;
  overflow: hidden;
}

/* 3个或以上成员时的样式 */
.group-avatar-3 {
  flex-wrap: wrap;
}

.group-avatar-3 .group-avatar-item {
  width: 30rpx;
  height: 30rpx;
  margin: 3rpx;
  border-radius: 8rpx;
  overflow: hidden;
}

.group-avatar-item image {
  width: 100%;
  height: 100%;
  border-radius: 8rpx;
}

/* 聊天列表头像角标样式优化 */
.badge {
  position: absolute;
  top: 0;
  right: 0;
  transform: translate(35%, -35%);
  /* 加大盒子高度和最小宽度，使其能容纳更多数字而不变形太明显 */
  min-width: 40rpx; 
  height: 40rpx;
  background-color: #ff3b30;
  border-radius: 100rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 4rpx; /* 极小的边距 */
  border: 4rpx solid #ffffff;
  z-index: 10;
}

.badge-text {
  color: #ffffff;
  /* 缩小字体大小 */
  font-size: 16rpx; 
  /* 减弱字重，不再使用bold */
  font-weight: 500; 
  line-height: 1;
  text-align: center;
}

.chat-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-width: 0;
}

.chat-header {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 8rpx;
}

.chat-title {
  font-size: 30rpx;
  color: #333333;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.chat-time {
  font-size: 24rpx;
  color: #999999;
  flex-shrink: 0;
  margin-left: 16rpx;
}

.last-message {
  font-size: 26rpx;
  color: #888888;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.empty-state {
  padding-top: 200rpx;
  text-align: center;
  background-color: #f8f8f8;
}

.empty-text {
  font-size: 28rpx;
  color: #999999;
}

/* 已解散群聊样式 */
.chat-item-dissolved {
  opacity: 0.6;
}

.chat-item-dissolved .chat-title,
.chat-item-dissolved .last-message,
.chat-item-dissolved .chat-time {
  color: #999999;
}

.pb-safe {
  height: calc(env(safe-area-inset-bottom) + 60rpx);
  width: 100%;
}
</style>