<template>
  <view class="notification-list-container">
    <!-- 自定义导航栏 -->
    <CustomNavBar title="" :showBack="true" />

    <!-- Notification List -->
    <scroll-view
      scroll-y
      class="list-scroll"
      @refresherrefresh="onRefresh"
      :refresher-enabled="true"
      :refresher-triggered="isRefreshing"
    >
      <view class="container">
        <view
          v-for="notif in notifications"
          :key="notif.id"
          class="list"
          :class="getNotificationClass(notif.notificationType)"
          @click="handleNotifClick(notif)"
        >
          <view class="avatar">
            <image
              :src="getAvatarPath(notif.notificationType)"
              mode="aspectFit"
            ></image>
          </view>
          <view class="content">
            <view class="title">{{
              notif.title || getNotificationTitle(notif.notificationType)
            }}</view>
            <view class="message">{{ notif.content }}</view>
            <view class="time">{{ formatNotifTime(notif.createTime) }}</view>
          </view>
        </view>

        <view
          v-if="notifications.length === 0 && !isLoading"
          class="empty-state"
        >
          <image
            class="empty-icon"
            src="/static/notification.png"
            mode="aspectFit"
          ></image>
          <text class="empty-text">暂无通知</text>
        </view>
      </view>
      <view class="pb-safe"></view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref } from "vue";
import { onLoad, onShow } from "@dcloudio/uni-app";
import { storeToRefs } from "pinia";
import { useNotificationStore } from "@/store/notificationStore";
import { markAllAsRead } from "../../api/notification";

const notificationStore = useNotificationStore();
const { notifications, isLoading } = storeToRefs(notificationStore);

const isRefreshing = ref(false);

const fetchNotifications = async () => {
  try {
    await notificationStore.fetchNotifications();
	// console.log(notifications.value)
  } catch (err) {
    console.error("Fetch notifications failed:", err);
  } finally {
    isRefreshing.value = false;
  }
};

const setAllAsRead = async () => {
	const notificationIds =  notifications.value.filter(item => item.isRead === 0).map(item => item.id)
	// console.log(notificationIds)
	 if (notificationIds.length > 0) {
	    await markAllAsRead(notificationIds);
	  } else {
	    console.log("没有未读通知，无需标记");
	  }
}
onLoad(async () => {
  fetchNotifications();
  setAllAsRead()
});

onShow(() => {
  fetchNotifications();
});

const onRefresh = () => {
  isRefreshing.value = true;
  fetchNotifications();
};

const handleNotifClick = async (notif) => {
  // 点击通知卡片，自动标记为已读
  if (notif.isRead === 0) {
    await markAsRead(notif.id);
  }
  // 如果通知有跳转逻辑可以在此实现
};

const markAsRead = async (id) => {
  try {
    await notificationStore.markRead(id);
    // notificationStore.markRead() 已经会更新本地状态，不需要重复更新
  } catch (err) {
    console.error("Mark as read failed:", err);
  }
};

// 根据通知类型获取图标
const getIcon = (type) => {
  const iconMap = {
    activity_published: "✓",
    member_joined: "👥",
    activity_upcoming: "⏰",
    activity_ended: "✓",
    system: "📢",
  };
  return iconMap[type] || "📢";
};

// 根据通知类型获取图标样式类
const getIconClass = (type) => {
  const classMap = {
    activity_published: "icon-success",
    member_joined: "icon-info",
    activity_upcoming: "icon-warning",
    activity_ended: "icon-gray",
    system: "icon-system",
  };
  return classMap[type] || "icon-system";
};

// 根据通知类型获取通知标题
const getNotificationTitle = (type) => {
  const titleMap = {
    activity_published: "活动发布成功",
    member_joined: "新成员加入",
    activity_upcoming: "活动即将开始",
    activity_ended: "活动已结束",
    system: "系统通知",
  };
  return titleMap[type] || "系统通知";
};

// 根据通知类型获取通知卡片样式类
const getNotificationClass = (type) => {
  const classMap = {
    activity_published: "notif-success",
    member_joined: "notif-info",
    activity_upcoming: "notif-warning",
    activity_ended: "notif-gray",
    system: "notif-system",
  };
  return classMap[type] || "notif-system";
};

// 根据通知类型获取头像路径
const getAvatarPath = (type) => {
  // 将type转换为数字类型
  const typeNum = Number(type);
  const avatarMap = {
    1: "/static/notification-create.png",
    2: "/static/notification-end.png",
    3: "/static/notification-cancel.png",
    4: "/static/notification-join.png",
    5: "/static/notification-upcoming.png",
  };
  return avatarMap[typeNum] || "/static/notification.png";
};

const formatNotifTime = (time) => {
  if (!time) return "";
  const date = new Date(time);
  const now = new Date();
  const diffMs = now - date;
  const diffMinutes = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMinutes < 1) {
    return "刚刚";
  } else if (diffMinutes < 60) {
    return `${diffMinutes}分钟前`;
  } else if (diffHours < 24) {
    return `${diffHours}小时前`;
  } else if (diffDays < 7) {
    return `${diffDays}天前`;
  } else {
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${month}-${day}`;
  }
};
</script>

<style scoped>
.notification-list-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f7f7f7;
}

.list-scroll {
  flex: 1;
}

.container {
  min-height: 100vh;
  background-color: #f7f7f7;
  padding: 20rpx 30rpx;
}

.list {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  width: 686rpx;
  height: 264rpx;
  box-sizing: border-box;
  background-color: #fff;
  border-radius: 32rpx;
  padding: 60rpx 32rpx;
  margin: 30rpx auto;
  transition: all 0.3s ease;
}

.list:active {
  background-color: #f9f9f9;
  transform: translateY(2rpx);
}

.avatar {
  width: 80rpx;
  height: 80rpx;
  margin-right: 32rpx;
  background-color: #f5f5f5;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar image {
  width: 40rpx;
  height: 40rpx;
}

.content {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.title {
  font-weight: bold;
  font-size: 30rpx;
  margin-bottom: 12rpx;
  color: #000000;
}

.message {
  font-size: 26rpx;
  color: #666;
  line-height: 1.4;
  margin-bottom: 16rpx;
}

.time {
  font-size: 24rpx;
  color: #999;
}

.empty-state {
  padding-top: 200rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  background-color: #f7f7f7;
}

.empty-icon {
  width: 120rpx;
  height: 120rpx;
  margin-bottom: 24rpx;
  opacity: 0.5;
}

.empty-text {
  font-size: 28rpx;
  color: #999999;
}

/* 通知类型特定样式 */
.list:not(.notif-system) .title {
  font-weight: bold;
}

.notif-success .title {
  color: #2e7d32;
}

.notif-info .title {
  color: #1976d2;
}

.notif-warning .title {
  color: #ef6c00;
}

.notif-gray .title {
  color: #757575;
}

.notif-system .title {
  color: #000000;
}
</style>
