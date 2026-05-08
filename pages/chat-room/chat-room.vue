<template>
  <view
    class="chat-container"
    @touchstart="handleTouchStart"
    @touchend="handleTouchEnd"
  >
    <CustomNavBar :title="chatTitle" />

    <scroll-view
      scroll-y
      class="message-scroll"
      :scroll-into-view="lastMessageId ? 'msg-' + lastMessageId : ''"
      :scroll-with-animation="true"
      @scroll="handleChatScroll"
    >
      <view class="message-list" :style="{ height: listHeight + 'rpx' }">
        <view
          class="virtual-list-spacer"
          :style="{ height: listPaddingTop + 'rpx' }"
        ></view>
        <view
          v-for="msg in visibleMessages"
          :key="msg.messageId"
          :id="'msg-' + msg.messageId"
        >
          <!-- 1. 系统消息 -->
          <view v-if="msg.type === 2" class="system-message">
            <text class="system-message-text">{{ msg.content }}</text>
          </view>

          <!-- 2. 普通消息 -->
          <view
            v-else
            :class="[
              'message-item',
              msg.userId === currentUser?.id ? 'self' : 'other',
            ]"
          >
            <!-- 时间盒子 (水平居中) -->
            <view class="time-box">
              <text class="msg-time">{{
                formatMessageTime(msg.sendTime)
              }}</text>
            </view>

            <!-- 内容盒子 -->
            <view class="content-box">
              <!-- 对方头像 -->
              <image
                v-if="msg.userId !== currentUser?.id"
                :src="msg.avatar || defaultAvatar"
                class="avatar-sm"
                mode="aspectFill"
                @error="handleImageError"
              />

              <!-- 消息气泡及昵称区域 -->
              <view class="msg-content-wrapper">
                <!-- 仅对方显示昵称 -->
                <view v-if="msg.userId !== currentUser?.id" class="msg-header">
                  <text class="sender-name">{{ msg.nickname }}</text>
                </view>

                <!-- 消息气泡 -->
                <view class="msg-bubble">
                  <text class="msg-text">{{ msg.content }}</text>
                </view>
              </view>

              <!-- 我方头像 -->
              <image
                v-if="msg.userId === currentUser?.id"
                :src="currentUser?.avatar || defaultAvatar"
                class="avatar-sm"
                mode="aspectFill"
                @error="handleImageError"
              />
            </view>
          </view>
        </view>
      </view>
    </scroll-view>

    <view class="input-container">
      <input
        v-model="inputMessage"
        type="text"
        placeholder="输入消息..."
        class="input-field"
        cursor-spacing="20"
        adjust-position="true"
      />
      <view class="send-btn" @click="sendMessage">
        <text class="send-text">发送</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, watch, nextTick } from "vue";
import { onLoad, onUnload, onShow } from "@dcloudio/uni-app";
import { storeToRefs } from "pinia";
import { useChatStore } from "@/store/chatStore";
import { useUserStore } from "@/store/userStore";
import { throttle } from "@/utils/optimize";

const chatStore = useChatStore();
const userStore = useUserStore();
const { chatGroups, currentMessages, currentGroupDetail, currentGroupMembers } =
  storeToRefs(chatStore);
const { currentUser } = storeToRefs(userStore);

const chatId = ref("");
const chatTitle = ref("");
const inputMessage = ref("");
const lastMessageId = ref("");
const defaultAvatar = "/static/default-avatar.png";

const scrollTop = ref(0);
const containerHeight = ref(0);
const itemHeight = ref(200);
const visibleCount = ref(20);
const startIndex = ref(0);

const touchStartX = ref(0);
const touchStartY = ref(0);

const handleTouchStart = (e) => {
  touchStartX.value = e.touches[0].clientX;
  touchStartY.value = e.touches[0].clientY;
};

const handleTouchEnd = async (e) => {
  const endX = e.changedTouches[0].clientX;
  const endY = e.changedTouches[0].clientY;
  const deltaX = endX - touchStartX.value;
  const deltaY = endY - touchStartY.value;

  if (Math.abs(deltaX) < 60 || Math.abs(deltaX) < Math.abs(deltaY)) return;
  
  if (touchStartX.value > endX) {
    goManage();
  }
};

const goManage = async () => {
  await chatStore.fetchGroupDetail(chatId.value);
  
  // 检查群聊状态，已解散的群聊不能进入管理页面
  if (currentGroupDetail.value && currentGroupDetail.value.status === 2) {
    uni.showToast({ title: "群聊已解散，无法管理", icon: "none" });
    return;
  }
  
  await userStore.fetchUserInfo();
  if (
    !currentGroupDetail.value ||
    !currentGroupDetail.value.owner ||
    !currentUser.value
  ) {
    console.error("无法获取群组或用户信息");
    return;
  }
  const isCreator = 
    currentGroupDetail.value.owner.userId === currentUser.value.id;
  uni.navigateTo({
    url: `/pages/group-manage/group-manage?chatId=${chatId.value}`,
  });
};
const validMessages = computed(() =>
  currentMessages.value
    .filter((m) => m && m.messageId)
    .sort((a, b) => new Date(a.sendTime) - new Date(b.sendTime)),
);

const visibleMessages = computed(() => {
  const start = Math.max(0, startIndex.value);
  const end = Math.min(
    start + visibleCount.value + 10,
    validMessages.value.length,
  );
  return validMessages.value.slice(start, end);
});

const listHeight = computed(() => {
  return validMessages.value.length * itemHeight.value;
});

const listPaddingTop = computed(() => {
  return startIndex.value * itemHeight.value;
});

const handleChatScroll = throttle((e) => {
  scrollTop.value = e.detail.scrollTop;
  const newStartIndex = Math.floor(scrollTop.value / itemHeight.value);
  if (newStartIndex !== startIndex.value) {
    startIndex.value = newStartIndex;
  }
}, 100);

const handleImageError = (e) => {
  e.target.src = defaultAvatar;
};

// 格式化时间逻辑
const formatMessageTime = (timeStr) => {
  if (!timeStr) return "";
  const date = new Date(timeStr);
  const now = new Date();
  const yesterday = new Date();
  yesterday.setDate(now.getDate() - 1);

  const isSameDay = date.toDateString() === now.toDateString();
  const isYesterday = date.toDateString() === yesterday.toDateString();
  const isSameYear = date.getFullYear() === now.getFullYear();

  const timeString =
    date.getHours().toString().padStart(2, "0") +
    ":" +
    date.getMinutes().toString().padStart(2, "0");

  if (isSameDay) return timeString;
  if (isYesterday) return `昨天 ${timeString}`;

  const diffDays = (now - date) / (1000 * 60 * 60 * 24);
  if (diffDays < 7) {
    const weeks = ["日", "一", "二", "三", "四", "五", "六"];
    return `星期${weeks[date.getDay()]} ${timeString}`;
  }

  if (isSameYear)
    return `${(date.getMonth() + 1).toString().padStart(2, "0")}-${date
      .getDate()
      .toString()
      .padStart(2, "0")} ${timeString}`;
  return `${date.getFullYear()}-${(date.getMonth() + 1)
    .toString()
    .padStart(2, "0")}-${date
    .getDate()
    .toString()
    .padStart(2, "0")} ${timeString}`;
};

watch(
  () => currentMessages.value,
  () => {
    nextTick(() => {
      const msgs = validMessages.value;
      // console.log(msgs.values())
      if (msgs.length > 0)
        lastMessageId.value = msgs[msgs.length - 1].messageId;
    });
  },
  { deep: true },
);

onLoad(async (options) => {
  // console.log(options)
  chatId.value = options.id || "";
  chatTitle.value = options.title || "聊天室";
  
  // console.log(chatTitle.value)
  if (chatId.value) {
    await Promise.all([
      chatStore.fetchGroupMessages(chatId.value),
      chatStore.fetchGroupMembers(chatId.value),
      chatStore.fetchGroupDetail(chatId.value), // 获取群聊详情
    ]);
	// console.log(currentGroupMembers.value)
	chatTitle.value = `${chatTitle.value} (${currentGroupMembers.value.length})`
    
    // 检查群聊状态，解散的群聊显示提示
    if (currentGroupDetail.value && currentGroupDetail.value.status === 2) {
      uni.showToast({ title: "群聊已解散", icon: "none" });
    }
    
    try {
      await chatStore.markAsRead(chatId.value);
    } catch (err) {
      console.error("标记已读失败:", err);
    }
    chatStore.connectChat(chatId.value);
  }
});

const sendMessage = async () => {
  if (!inputMessage.value.trim()) return;
  
  // 检查群聊状态，解散的群聊不能发消息
  if (currentGroupDetail.value && currentGroupDetail.value.status === 2) {
    uni.showToast({ title: "群聊已解散，无法发送消息", icon: "none" });
    return;
  }
  
  // 检查用户是否是群聊成员
  if (currentUser.value && currentGroupMembers.value) {
    const isMember = currentGroupMembers.value.some(member => {
      const memberId = typeof member === 'object' ? member.userId || member.id : member;
      return memberId === currentUser.value.id;
    });
    
    if (!isMember) {
      uni.showToast({ title: "您已退出群聊，无法发送消息", icon: "none" });
      return;
    }
  }
  
  await chatStore.sendMessage(chatId.value, inputMessage.value);
  inputMessage.value = "";
};

onUnload(async () => {
  try {
    await chatStore.markAsRead(chatId.value);
  } catch (err) {
    console.error("离开页面标记已读失败:", err);
  }
  chatStore.disconnectChat();
});
</script>

<style scoped>
.chat-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f8f8f8;
}
.message-scroll {
  flex: 1;
  height: 100%;
  overflow: hidden;
}
/* 增加顶部间距与消息间距 */
.message-list {
  padding: 40rpx 32rpx 32rpx;
  display: flex;
  flex-direction: column;
  gap: 48rpx;
}
.message-item {
  display: flex;
  flex-direction: column;
  margin-bottom: 8rpx; /* 控制各条消息之间的间距 */
}

/* --- 时间样式 --- */
.time-box {
  display: flex;
  justify-content: center;
  margin-bottom: 24rpx;
}
.msg-time {
  font-size: 22rpx;
  color: #bbbbbb;
}

/* --- 内容盒子：决定整行消息左对齐还是右对齐 --- */
.content-box {
  display: flex;
  flex-direction: row;
  align-items: flex-start; /* 顶部对齐 */
  width: 100%; /* 必须占满全宽才能用 justify-content 推动 */
  gap: 16rpx; /* 头像与气泡区域的间距 */
}

/* ★ 如果是自己，整个内容盒子向右靠齐 ★ */
.message-item.self .content-box {
  justify-content: flex-end;
}

/* --- 头像样式 --- */
.avatar-sm {
  width: 72rpx;
  height: 72rpx;
  border-radius: 50%; /* 圆形头像 */
  flex-shrink: 0; /* 防止消息过长时把头像挤扁 */
  background-color: #eee;
}

/* --- 消息包装区 (包含昵称和气泡) --- */
.msg-content-wrapper {
  display: flex;
  flex-direction: column;
  max-width: 70%; /* 防止气泡占满屏幕边缘 */
  /* 默认（他人）：内容在包装区内向左靠齐 */
  align-items: flex-start;
}

/* ★ 如果是自己，气泡在包装区内必须向右靠齐（否则气泡会远离自己头像） ★ */
.message-item.self .msg-content-wrapper {
  align-items: flex-end;
}

/* --- 昵称样式 --- */
.msg-header {
  margin-bottom: 8rpx;
  padding-left: 8rpx;
}
.sender-name {
  font-size: 24rpx;
  color: #888888;
}

/* --- 气泡基础样式 (默认他人：白底黑字) --- */
.msg-bubble {
  background-color: #ffffff;
  padding: 10rpx 12rpx;
  border-radius: 24rpx;
  border-top-left-radius: 4rpx; /* 他人：左上角尖角 */
  word-break: break-all; /* 保证长串英文字母能换行 */
}
.msg-text {
  font-size: 28rpx;
  color: #333333;
  line-height: 1.5;
}

/* --- ★ 己方气泡样式 (自己：蓝底白字) ★ --- */
.message-item.self .msg-bubble {
  background-color: #007aff;
  border-top-left-radius: 24rpx; /* 恢复左上角圆角 */
  border-top-right-radius: 4rpx; /* 自己：右上角尖角 */
}
.message-item.self .msg-text {
  color: #ffffff;
}
/* 底部输入区增加底部安全距离 */
.input-container {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 24rpx 24rpx calc(24rpx + env(safe-area-inset-bottom));
  background-color: #ffffff;
  border-top: 1rpx solid #eee;
}
.input-field {
  flex: 1;
  height: 80rpx;
  background-color: #f5f5f5;
  border-radius: 40rpx;
  padding: 0 24rpx;
  font-size: 28rpx;
}
.send-btn {
  padding: 16rpx 32rpx;
  background-color: #007aff;
  border-radius: 24rpx;
}
.send-text {
  color: #ffffff;
  font-size: 28rpx;
}
.system-message {
  text-align: center;
  padding: 16rpx 0;
  color: #999;
  font-size: 24rpx;
}
</style>
