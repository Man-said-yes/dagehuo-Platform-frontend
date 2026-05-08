<template>
  <view class="group-manage-container" >
    <!-- 自定义导航栏 -->
    <CustomNavBar title="" />

    <view class="content">
      <!-- Members Card -->
      <view class="members-card card">
        <view class="members-grid">
          <view
            v-for="member in currentGroupMembers"
            :key="member.id"
            class="member-item"
            @click="goToUserDetail(member.userId)"
          >
            <image
              :src="member.avatar || defaultAvatar"
              class="avatar-box"
              mode="aspectFill"
            />
            <text class="member-name">{{ member.nickname }}</text>
          </view>

          <!-- Add Member (Optional, if supported by API) -->
          <view v-if="isCreator" class="member-item action" @click="addMember">
            <view class="action-box">
              <image
                class="icon-image"
                src="/static/plus.png"
                mode="aspectFit"
              ></image>
            </view>
            <text class="action-label">添加</text>
          </view>
        </view>
      </view>

      <!-- Menu List -->
      <view class="menu-list card">
        <!-- 活动群显示举报活动 -->
        <view v-if="isEventGroup" class="menu-item" @click="goToReport">
          <text class="menu-label">举报活动</text>
          <image
            class="icon-image"
            src="/static/chevron-right.png"
            mode="aspectFit"
          ></image>
        </view>

        <view v-if="!isCreator" class="menu-item last" @click="exitGroup">
          <text class="menu-label text-danger">退出群聊并退出活动</text>
          <image
            class="icon-image"
            src="/static/chevron-right.png"
            mode="aspectFit"
          ></image>
        </view>

        <view v-if="isCreator" class="menu-item last" @click="dissolveGroup">
          <text class="menu-label text-danger">解散群聊</text>
          <image
            class="icon-image"
            src="/static/chevron-right.png"
            mode="aspectFit"
          ></image>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from "vue";
import { onLoad } from "@dcloudio/uni-app";
import { storeToRefs } from "pinia";
import { useChatStore } from "@/store/chatStore";
import { useAuthStore } from "@/store/authStore";
import { useUserStore } from "@/store/userStore";
import { useEventStore } from "@/store/eventStore";
import { checkAuth } from "@/utils/auth.js";
import { getTargetUserInfo } from "@/api/user";


const chatStore = useChatStore();
const authStore = useAuthStore();
const userStore = useUserStore();
const eventStore = useEventStore();
const { currentGroupMembers, currentGroupDetail } = storeToRefs(chatStore);
const { currentUser } = storeToRefs(userStore);

const chatId = ref("");
const isCreator = ref(false)


// 判断是否为活动群 (type === 1)
const isEventGroup = computed(() => {
  return currentGroupDetail.value?.type === 1;
});

const defaultAvatar = "/static/default-avatar.png";

const fetchMembers = async () => {
  if (!chatId.value) return;
  try {
    await chatStore.fetchGroupMembers(chatId.value);
    
    // 为每个成员获取详细信息
    const members = chatStore.currentGroupMembers;
    if (members && members.length > 0) {
      const memberDetails = await Promise.all(
        members.map(async (member) => {
          try {
            // 如果member是对象且有userId属性
            const userId = typeof member === "object" && member
              ? member.userId || member.id
              : member;
            if (userId) {
              const userInfo = await getTargetUserInfo(userId);
              return {
                id: userId,
                userId: userId,
                avatar: userInfo.avatar,
                nickname: userInfo.nickname,
                highCredit: userInfo.highCredit,
              };
            }
            return null;
          } catch (err) {
            console.error(`获取用户 ${member} 信息失败:`, err);
            return null;
          }
        })
      );
      
      // 过滤掉null值并更新成员列表
      chatStore.currentGroupMembers = memberDetails.filter(Boolean);
    }
  } catch (err) {
    console.error("Fetch members failed:", err);
  }
};

const fetchGroupInfo = async () => {
  try {
    await chatStore.fetchGroupDetail(chatId.value);
  } catch (err) {
    console.error("Fetch group info failed:", err);
  }
};

onLoad(async (options) => {
  // 登录拦截检查
    // console.log("上个页面传来的参数对象:", options);
    
  const isAuthed = await checkAuth({
    onCancel: () => {
      uni.navigateBack();
    },
  });

  if (!isAuthed) return;

  if (options.chatId) {
    chatId.value = options.chatId;
    await fetchMembers();
    await fetchGroupInfo();
    await userStore.fetchUserInfo(); // 获取用户信息
    
    // 重新判断是否为群主，确保权限正确
    if (currentGroupDetail.value && currentGroupDetail.value.owner && currentUser.value) {
      isCreator.value = currentGroupDetail.value.owner.userId === currentUser.value.id;
    } else {
      // 如果无法获取群聊信息，默认不是群主
      isCreator.value = false;
    }
  }
});

const goBack = () => {
  uni.navigateBack();
};

const addMember = () => {
  uni.showToast({ title: "功能开发中", icon: "none" });
};

const goToReport = () => {
  uni.navigateTo({ url: `/pages/report/report?chatId=${chatId.value}` });
};

const exitGroup = () => {
  uni.showModal({
    title: "提示",
    content: "确定要退出该群聊吗？",
    success: async (res) => {
      if (res.confirm) {
        try {
          // 获取关联的活动ID
          const activityId = currentGroupDetail.value?.activityId;
          if (activityId) {
            // 调用退出活动的接口（会自动从群聊中移除）
            await eventStore.exitEvent(activityId);
            uni.showToast({ title: "已退出", icon: "success" });
            setTimeout(() => {
              uni.switchTab({ url: "/pages/messages/messages" });
            }, 1500);
          } else {
            uni.showToast({ title: "无法获取活动信息", icon: "none" });
          }
        } catch (err) {
          console.error("Exit group failed:", err);
          uni.showToast({ title: "退出失败", icon: "none" });
        }
      }
    },
  });
};

const dissolveGroup = () => {
  uni.showModal({
    title: "危险操作",
    content: "确定要解散该群聊吗？此操作不可撤销。",
    success: async (res) => {
      if (res.confirm) {
        try {
          await chatStore.dissolveGroup(chatId.value);
          uni.showToast({ title: "群聊已解散", icon: "success" });
          setTimeout(() => {
            uni.switchTab({ url: "/pages/messages/messages" });
          }, 1500);
        } catch (err) {
          console.error("Dissolve group failed:", err);
        }
      }
    },
  });
};

const goToUserDetail = (userId) => {
	console.log('点击用户ID:', userId)
  uni.navigateTo({ url: `/pages/user-detail/user-detail?id=${userId}` });
};
</script>

<style scoped>
.group-manage-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f8f8f8;

}

.content {
  padding: 40rpx 32rpx;
}

.card {
  background-color: #ffffff;
  border-radius: 32rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);
  margin-bottom: 40rpx;
  overflow: hidden;
}

.members-card {
  padding: 32rpx;
}

.members-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 32rpx;
}

.member-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16rpx;
}

.avatar-box {
  width: 96rpx;
  height: 96rpx;
  border-radius: 24rpx;
  background-color: #f0f0f0;
}

.member-name {
  font-size: 24rpx;
  color: #666666;
  text-align: center;
  width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.action-box {
  width: 96rpx;
  height: 96rpx;
  border-radius: 24rpx;
  border: 2rpx dashed #cccccc;
  display: flex;
  align-items: center;
  justify-content: center;
}

.action-label {
  font-size: 24rpx;
  color: #999999;
}

.menu-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 32rpx 40rpx;
  border-bottom: 2rpx solid #f5f5f5;
}

.menu-item:active {
  background-color: #f9f9f9;
}

.menu-item.last {
  border-bottom: none;
}

.menu-label {
  font-size: 30rpx;
  color: #333333;
}

.text-danger {
  color: #ff3b30;
}

.icon-image {
  width: 40rpx;
  height: 40rpx;
  vertical-align: middle;
}
</style>
