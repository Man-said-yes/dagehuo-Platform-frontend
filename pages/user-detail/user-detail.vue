<template>
  <view class="user-detail-container">
    <!-- 自定义导航栏 -->
    <CustomNavBar title="" />

    <view class="content">
      <!-- User Info Card -->
      <view class="user-card card">
        <view class="avatar-section">
          <image
            :src="userInfo.avatar || defaultAvatar"
            class="avatar-lg"
            mode="aspectFill"
          />
          <view v-if="userInfo.highCredit" class="high-credit-badge">
            <image src="/static/medal.png" mode="aspectFit"></image>
          </view>
        </view>

        <view class="info-section">
          <text class="nickname">{{ userInfo.nickname || "未知用户" }}</text>
         <text class="student-credit">
           信誉分: <text class="score-num">{{ userInfo.creditScore }}</text>
         </text>
        </view>
      </view>

      <!-- Action Buttons -->
      <!-- <view class="action-section card">
        <view class="action-item" @click="reportUser">
          <image
            class="icon-image"
            src="/static/alert-circle.png"
            mode="aspectFit"
          ></image>
          <text class="action-text">举报用户</text>
        </view>
      </view> -->
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from "vue";
import { onLoad } from "@dcloudio/uni-app";
import { checkAuth } from "@/utils/auth.js";
import { getTargetUserInfo } from "@/api/user";

const userInfo = ref({});
const userId = ref("");
const isLoading = ref(false);

const defaultAvatar = "/static/default-avatar.png";

// 脱敏处理学号，只显示前四位
// const maskedStudentId = computed(() => {
//   if (!userInfo.value.studentId) return "未绑定学号";
//   const studentId = userInfo.value.studentId.toString();
//   if (studentId.length <= 4) return studentId;
//   return studentId.slice(0, 4) + "*".repeat(studentId.length - 4);
// });

const fetchUserInfo = async () => {
  if (!userId.value) return;

  isLoading.value = true;
  try {
	// console.log(userId.value)
    const res = await getTargetUserInfo(userId.value);
    userInfo.value = res;
	// console.log(userInfo.value)
  } catch (err) {
    console.error("Fetch user info failed:", err);
    uni.showToast({ title: "获取用户信息失败", icon: "none" });
  } finally {
    isLoading.value = false;
  }
};

onLoad(async (options) => {
  // 登录拦截检查
  console.log(options)
  const isAuthed = await checkAuth({
    onCancel: () => {
      uni.navigateBack();
    },
  });

  if (!isAuthed) return;

  if (options.id) {
    userId.value = options.id;
    fetchUserInfo();
  }
});

const reportUser = () => {
  uni.showModal({
    title: "举报用户",
    content: "确定要举报该用户吗？",
    success: (res) => {
      if (res.confirm) {
        // 这里可以添加举报逻辑
        uni.showToast({ title: "举报成功", icon: "success" });
      }
    },
  });
};
</script>

<style scoped>
.user-detail-container {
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

.user-card {
  padding: 60rpx 40rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 32rpx;
}

.avatar-section {
  position: relative;
  margin-bottom: 16rpx;
}

.avatar-lg {
  width: 160rpx;
  height: 160rpx;
  border-radius: 80rpx;
  border: 4rpx solid #ffffff;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.1);
}

.high-credit-badge {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 48rpx;
  height: 48rpx;
  background-color: #ffffff;
  border-radius: 50%;
  padding: 4rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.1);
}

.high-credit-badge  image{
  width: 48rpx;
  height: 48rpx;
}

.info-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16rpx;
}

.nickname {
  font-size: 36rpx;
  font-weight: 600;
  color: #333333;
}

.student-credit {
  font-size: 28rpx;
  font-weight: 500;
  color: #333333;
}
.score-num {
  font-size: 28rpx;
  color: #007aff;
}

.action-section {
  padding: 32rpx 40rpx;
}

.action-item {
  display: flex;
  align-items: center;
  gap: 24rpx;
  padding: 24rpx 0;
}

.action-text {
  font-size: 30rpx;
  color: #333333;
}

.icon-image {
  width: 48rpx;
  height: 48rpx;
  vertical-align: middle;
}
</style>
