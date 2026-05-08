<template>
  <view class="detail-container">
    <!-- 自定义导航栏 -->
    <CustomNavBar title="">
      <template #right>
        <view class="share-btn" @click="handleShare">
          <image
            class="icon-image"
            src="/static/share.png"
            mode="aspectFit"
          ></image>
        </view>
      </template>
    </CustomNavBar>

    <scroll-view scroll-y class="detail-scroll">
      <view class="detail-content" v-if="currentEvent">
        <!-- Title & Status -->
        <view class="section card title-section">
          <view class="title-row">
            <text class="activity-title">{{
              currentEvent?.activity?.title || "加载活动中..."
            }}</text>
            <view class="status-tag">
              <text class="status-text">{{ statusText }}</text>
            </view>
          </view>
          <view v-if="currentEvent?.activity?.countdown" class="countdown-box">
            <text class="countdown-text"
              >⏰ {{ currentEvent.activity.countdown }}</text
            >
          </view>
        </view>

        <!-- Basic Info -->
        <view class="section card info-section">
          <view class="info-item">
            <image
              class="icon-image"
              src="/static/location.png"
              mode="aspectFit"
            ></image>
            <view class="info-right">
              <text class="info-text">{{
                currentEvent?.activity?.location || '未知地点'
              }}</text>
              <!-- 动态距离 -->
              <text class="distance-text">{{ calculatedDistanceStr }}</text>
            </view>
          </view>

          <view class="info-item">
            <image
              class="icon-image"
              src="/static/time.png"
              mode="aspectFit"
            ></image>
            <text class="info-text">{{
              formatEventTime(currentEvent?.activity?.eventTime)
            }}</text>
          </view>

          <view class="info-item">
            <image
              class="icon-image"
              src="/static/users.png"
              mode="aspectFit"
            ></image>
            <view class="info-right">
              <text class="info-text"
                >{{
                  (currentEvent?.activity?.currentPeople || 0) +
                  "/" +
                  (currentEvent?.activity?.maxPeople || 0)
                }}人</text
              >
              <view class="progress-bar">
                <view
                  class="progress-inner"
                  :style="{
                    width:
                      ((currentEvent?.activity?.currentPeople || 0) /
                        (currentEvent?.activity?.maxPeople || 1)) *
                        100 +
                      '%',
                  }"
                ></view>
              </view>
            </view>
          </view>
        </view>

        <!-- Creator Info -->
        <view class="section card creator-section">
          <text class="section-label">发起人</text>
          <view class="creator-box">
            <image
              :src="creatorInfo?.avatar || defaultAvatar"
              class="avatar-lg"
              mode="aspectFill"
              @click="viewProfile(currentEvent?.activity?.creatorId)"
            />
            <view class="creator-info">
              <view class="member-name-container">
                <text class="creator-name">{{
                  creatorInfo?.nickname || "未知用户"
                }}</text>
                <image
                  v-if="
                    creatorInfo?.highCredit &&
                    Number(creatorInfo.highCredit) === 1
                  "
                  class="credit-badge"
                  src="/static/medal.png"
                  mode="aspectFit"
                ></image>
              </view>
            </view>
            <view class="btn-sm" @click="viewProfile(currentEvent?.activity?.creatorId)">
              <text>查看资料</text>
            </view>
          </view>
        </view>

        <!-- Members Info -->
        <view class="section card member-section">
          <text class="section-label">参与成员</text>
          <view class="member-list">
            <view
              v-for="(member, index) in participantInfos"
              :key="index"
              class="member-item"
            >
              <image
                :src="member.avatar || defaultAvatar"
                class="avatar-md"
                mode="aspectFill"
                @click="viewProfile(member.id || member.userId)"
              />
              <view class="member-name-container">
                <text class="member-name">{{
                  member.nickname || "未知用户"
                }}</text>
                <image
                  v-if="member.highCredit && Number(member.highCredit) === 1"
                  class="credit-badge"
                  src="/static/medal.png"
                  mode="aspectFit"
                ></image>
              </view>
            </view>

            <view
              v-for="n in Math.max(0, (currentEvent?.activity?.maxPeople || 0) -
              (currentEvent?.activity?.currentPeople || 0))"
              :key="'empty-' + n"
              class="member-item empty"
            >
              <view class="avatar-empty">
                <image
                  class="icon-image"
                  src="/static/users.png"
                  mode="aspectFit"
                ></image>
              </view>
              <text class="member-name empty">待加入</text>
            </view>
          </view>
        </view>

        <!-- Description -->
        <view class="section card desc-section">
          <text class="section-label">活动说明</text>
          <text class="desc-text">{{
            currentEvent?.activity?.description || "暂无说明"
          }}</text>
        </view>

        <view class="pb-safe"></view>
      </view>
      <view v-else class="loading-state">
        <view class="loading-spinner"></view>
        <text class="loading-text">加载活动中...</text>
      </view>
    </scroll-view>

    <!-- Bottom Action Bar -->
    <view class="bottom-bar">
      <template
        v-if="
          fromPage === 'records' &&
          currentEvent &&
          (currentEvent?.activity?.status === 1 ||
            currentEvent?.activity?.status === 2)
        "
      >
        <template v-if="isCreator">
          <view
            v-if="
              currentEvent?.activity?.status !== 3 &&
              currentEvent?.activity?.status !== 4
            "
            class="btn-secondary-action"
            @click="cancelActivity"
          >
            <text>取消活动</text>
          </view>
          <view class="btn-join" @click="endActivity">
            <text>结束活动</text>
          </view>
        </template>
        <view v-else class="btn-join btn-exit" @click="exitActivity">
          <text>退出活动</text>
        </view>
      </template>

      <!-- 举报与加入按钮 -->
      <template
        v-else-if="
          fromPage === 'home' &&
          !isCreator  &&
          (currentEvent?.activity?.status === 1 || currentEvent?.activity?.status === 2)
        "
      >
        <view class="btn-secondary-action" @click="openReportModal">
          <text>举报</text>
        </view>
        <view class="btn-join" @click="joinActivity">
          <text>加入活动</text>
        </view>
      </template>

      <template v-else-if="isCreator">
        <view
          v-if="
            currentEvent &&
            currentEvent?.activity?.status !== 3 &&
            currentEvent?.activity?.status !== 4
          "
          class="btn-secondary-action"
          @click="cancelActivity"
        >
          <text>取消活动</text>
        </view>
        <view
          v-if="
            currentEvent &&
            (currentEvent?.activity?.status === 1 ||
              currentEvent?.activity?.status === 2)
          "
          class="btn-join"
          @click="endActivity"
        >
          <text>结束活动</text>
        </view>
      </template>

      <view v-else class="btn-disabled">
        <text>{{ statusText }}</text>
      </view>
    </view>

    <!-- ================= 自定义精细化举报弹窗 ================= -->
    <view class="custom-modal-mask" v-if="showReportPopup" @click="closeReportModal">
      <!-- @click.stop 阻止点击半透明遮罩时关闭弹窗的事件冒泡 -->
      <view class="custom-modal-box" @click.stop>
        <text class="modal-title">举报活动</text>
        <view class="modal-input-wrap">
          <textarea
            class="report-textarea"
            v-model="reportReason"
            placeholder="请输入举报原因(必填)，核实后我们将严肃处理"
            placeholder-class="textarea-placeholder"
            :maxlength="200"
            :show-confirm-bar="false"
            cursor-spacing="80"
          />
          <text class="word-count">{{ reportReason.length }}/200</text>
        </view>
        <view class="modal-footer">
          <view class="btn-modal btn-modal-cancel" @click="closeReportModal">取消</view>
          <view class="btn-modal btn-modal-confirm" @click="submitReport">确定</view>
        </view>
      </view>
    </view>
    <!-- ================= 弹窗结束 ================= -->

  </view>
</template>

<script setup>
import { ref, computed } from "vue";
import { onLoad } from "@dcloudio/uni-app";
import { storeToRefs } from "pinia";
import { useEventStore } from "@/store/eventStore";
import { useAuthStore } from "@/store/authStore";
import { useUserStore } from '@/store/userStore.js'
import { getTargetUserInfo } from "@/api/user";
import { formatEventTime } from "@/utils/date";
import { endEvent, cancelEvent } from '@/api/event.js'
import { checkAuth } from "@/utils/auth";

const eventStore = useEventStore();
const authStore = useAuthStore();
const userStore = useUserStore()
const { currentEvent, currentParticipants, isLoading } = storeToRefs(eventStore);


const activityId = ref("");
const defaultAvatar = "/static/default-avatar.png";
const creatorInfo = ref(null);
const participantInfos = ref([]);
const fromPage = ref(""); 
const calculatedDistanceStr = ref("计算距离中...");
const showReportPopup = ref(false); 
const reportReason = ref("");       

const isCreator = computed(() => {
  return currentEvent.value?.activity?.creatorId === userStore.currentUser?.id;
});

const statusText = computed(() => {
  if (!currentEvent.value?.activity) return "进行中";
  const statusMap = {
    1: "进行中",
    2: "进行中",
    3: "已结束",
    4: "已取消",
  };
  return statusMap[currentEvent.value.activity.status] || "进行中";
});

// 提取经纬度计算公式 (Haversine formula)
const calculateExactDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // 地球半径，单位为公里
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; 
};

// 获取用户当前位置并计算距离
const computeDistance = () => {
  const targetLat = currentEvent.value?.activity?.latitude;
  const targetLon = currentEvent.value?.activity?.longitude;

  if (!targetLat || !targetLon) {
    calculatedDistanceStr.value = "距离未知";
    return;
  }

  uni.getLocation({
    type: 'gcj02', 
    success: (res) => {
      const distance = calculateExactDistance(
        res.latitude,
        res.longitude,
        targetLat,
        targetLon
      );
      if (distance < 1) calculatedDistanceStr.value = "1km内";
      else if (distance < 5) calculatedDistanceStr.value = "5km内";
      else if (distance < 10) calculatedDistanceStr.value = "10km内";
      else calculatedDistanceStr.value = distance.toFixed(1) + "km";
    },
    fail: (err) => {
      console.error("获取位置失败，请检查定位权限", err);
      calculatedDistanceStr.value = "未授权位置";
    }
  });
};

const fetchParticipantInfos = async () => {
  if (!currentEvent.value) return;

  creatorInfo.value = currentEvent.value.creatorInfo || null;

  const participants = currentParticipants.value ||[];
  const creatorId = currentEvent.value?.activity?.creatorId;
  const infos =[];

  for (const participant of participants) {
    let userId;
    if (typeof participant === "string" || typeof participant === "number") {
      userId = participant;
    } else if (participant && participant.userId) {
      userId = participant.userId;
    } else if (participant && participant.id) {
      userId = participant.id;
    } else {
      continue;
    }

    if (userId === creatorId) continue;

    try {
      const info = await getTargetUserInfo(userId);
      if (info) {
        infos.push(info);
      }
    } catch (err) {
      console.error(`获取用户 ${userId} 信息失败:`, err);
    }
  }

  participantInfos.value = infos;
};

onLoad(async (options) => {
	// console.log(options)
  if (options.id) {
    activityId.value = options.id;
    fromPage.value = options.from || "";

    try {
      await eventStore.fetchEventDetail(options.id);
      await eventStore.fetchParticipants(options.id);
      
      fetchParticipantInfos();
      computeDistance(); 
	  // console.log(userStore.currentUser.id)
    } catch (error) {
      console.error("加载失败", error);
    }
  }
});

const goBack = () => uni.navigateBack();

const handleShare = () => {
  uni.showActionSheet({
    itemList: ["发送给朋友", "生成海报", "复制链接"],
    success: (res) => {
      uni.showToast({ title: "已选择：" + res.tapIndex, icon: "none" });
    },
  });
};

const joinActivity = async () => {
  const authed = await checkAuth();
  if (!authed) return;

  uni.showModal({
    title: "确认加入",
    content: "确认要申请加入该活动吗？",
    success: async (res) => {
      if (res.confirm) {
        try {
          await eventStore.joinEvent(activityId.value);
          uni.showToast({ title: "申请已发送", icon: "success" });
        } catch (err) {
          console.error("Join event failed:", err);
        }
      }
    },
  });
};

const cancelActivity = () => {
  uni.showModal({
    title: "取消活动",
    content: "确定要取消该活动吗？",
    success: async (res) => {
      if (res.confirm) {
        try {
          await cancelEvent(activityId.value);
          uni.showToast({ title: "已取消", icon: "success" });
          eventStore.fetchEventDetail(activityId.value);
        } catch (err) {
          console.error("Cancel event failed:", err);
        }
      }
    },
  });
};

const exitActivity = () => {
  uni.showModal({
    title: "退出活动",
    content: "确定要退出该活动吗？",
    success: async (res) => {
      if (res.confirm) {
        try {
          await eventStore.exitEvent(activityId.value);
          uni.showToast({ title: "已退出活动", icon: "success" });
          setTimeout(() => uni.navigateBack(), 1500);
        } catch (err) {
          console.error("Exit event failed:", err);
          uni.showToast({ title: "退出失败", icon: "none" });
        }
      }
    },
  });
};

const openReportModal = async () => {
  const authed = await checkAuth();
  if (!authed) return;

  reportReason.value = ""; 
  showReportPopup.value = true;
};

const closeReportModal = () => {
  showReportPopup.value = false;
};

const submitReport = async () => {
  console.log( reportReason.value)
  const reason = reportReason.value.trim();
  console.log(reason)
  if (reason === '') {
    uni.showToast({ title: "举报原因不能为空", icon: "none" });
    return;
  }
  
  try {
    uni.showLoading({ title: "提交中..." });
    await eventStore.reportEvent(activityId.value, reason);
    uni.hideLoading();
    uni.showToast({ title: "举报成功", icon: "success" });
    closeReportModal(); 
  } catch (err) {
    uni.hideLoading();
    console.error("Report event failed:", err);
    uni.showToast({ title: "举报失败，请重试", icon: "none" });
  }
};

const endActivity = () => {
  uni.showModal({
    title: "结束活动",
    content: "活动结束后将进入评价阶段，确定吗？",
    success: async (res) => {
      if (res.confirm) {
        try {
		  // console.log(activityId.value)
          const res = await endEvent(activityId.value);
		  console.log(res)
          uni.showToast({ title: "已结束", icon: "success" });
          eventStore.fetchEventDetail(activityId.value);
        } catch (err) {
          console.error("End event failed:", err);
        }
      }
    },
  });
};

// ================= 重构跳转方法：支持传入ID并捕获异常 =================
const viewProfile = (targetId) => {
  // console.log('正在尝试跳转资料页，目标ID:', targetId);
  
  if (!targetId) {
    uni.showToast({ title: "无法获取用户信息", icon: "none" });
    return;
  }

  uni.navigateTo({
    url: `/pages/user-detail/user-detail?id=${targetId}`,
    fail: (err) => {
      console.error('navigateTo跳转失败，原因:', err);
      // 如果跳转目标被配置在了 tabBar 中，navigateTo 会失效，此时尝试 switchTab 兜底
      uni.switchTab({
        url: `/pages/profile/profile`,
        fail: (err2) => {
          console.error('switchTab跳转也失败，原因:', err2);
          uni.showToast({ title: "页面跳转失败，请检查路径配置", icon: "none" });
        }
      });
    }
  });
};
</script>

<style scoped>
.detail-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f8f8f8;

}

.share-btn { padding: 10rpx; }
.detail-scroll { flex: 1; }
.detail-content { padding: 32rpx; }

.loading-state {
  padding-top: 200rpx;
  text-align: center;
  color: #999999;
}

.loading-spinner {
  width: 60rpx;
  height: 60rpx;
  border: 6rpx solid #f3f3f3;
  border-top: 6rpx solid #007aff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 20rpx;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.loading-text { font-size: 28rpx; color: #999999; }

.card {
  background-color: #ffffff;
  border-radius: 32rpx;
  padding: 32rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);
}

.title-section { display: flex; flex-direction: column; gap: 20rpx; }
.title-row { display: flex; justify-content: space-between; align-items: flex-start; }
.activity-title { font-size: 36rpx; font-weight: 600; color: #1a1a1a; flex: 1; padding-right: 20rpx; }
.status-tag { background-color: #e8f5e9; padding: 8rpx 24rpx; border-radius: 24rpx; align-self: flex-start; margin-top: 4rpx; }
.status-text { font-size: 24rpx; color: #2e7d32; font-weight: 500; }
.countdown-box { background-color: #fff3e0; padding: 12rpx 24rpx; border-radius: 12rpx; align-self: flex-start; }
.countdown-text { font-size: 26rpx; color: #ef6c00; }

.info-section { display: flex; flex-direction: column; gap: 32rpx; }
.info-item { display: flex; gap: 24rpx; }
.info-right { flex: 1; }
.info-text { font-size: 28rpx; color: #333333; }
.distance-text { font-size: 22rpx; color: #999999; margin-top: 4rpx; display: block; background-color: #f5f5f5; padding: 4rpx 12rpx; border-radius: 16rpx; width: fit-content; }

.progress-bar { margin-top: 16rpx; height: 8rpx; background-color: #f0f0f0; border-radius: 4rpx; overflow: hidden; }
.progress-inner { height: 100%; background-color: #007aff; border-radius: 4rpx; }

.section-label { font-size: 26rpx; color: #999999; margin-bottom: 24rpx; display: block; }
.creator-box { display: flex; align-items: center; gap: 24rpx; }
.avatar-lg { width: 96rpx; height: 96rpx; border-radius: 48rpx; border: 2rpx solid #e0e0e0; }
.creator-info { flex: 1; }
.creator-name { font-size: 30rpx; font-weight: 500; color: #333333; }
.credit-badge { width: 32rpx; height: 32rpx; }
.btn-sm { background-color: #f3f3f5; padding: 12rpx 32rpx; border-radius: 32rpx; font-size: 26rpx; color: #666666; }

.member-list { display: flex; flex-wrap: wrap; gap: 32rpx; }
.member-item { display: flex; flex-direction: column; align-items: center; gap: 8rpx; }
.avatar-md { width: 96rpx; height: 96rpx; border-radius: 48rpx; border: 2rpx solid #e0e0e0; }
.avatar-empty { width: 96rpx; height: 96rpx; border-radius: 48rpx; border: 2rpx dashed #e0e0e0; display: flex; align-items: center; justify-content: center; }
.member-name-container { display: flex; align-items: center; gap: 8rpx; }
.member-name { font-size: 24rpx; color: #666666; }
.member-name.empty { color: #cccccc; }

.desc-text { font-size: 28rpx; color: #333333; line-height: 1.6; }

.bottom-bar { background-color: #ffffff; padding: 24rpx 32rpx; display: flex; gap: 24rpx; border-top: 2rpx solid #eeeeee; }
.btn-join { flex: 1; background-color: #007aff; color: #ffffff; border-radius: 48rpx; display: flex; align-items: center; justify-content: center; font-size: 32rpx; font-weight: 600; box-shadow: 0 8rpx 24rpx rgba(0, 122, 255, 0.2); height: 96rpx; }
.btn-join.btn-exit { background-color: #ff6b6b; box-shadow: 0 8rpx 24rpx rgba(255, 107, 107, 0.2); }
.btn-secondary-action { background-color: #f3f3f5; color: #666666; padding: 0 40rpx; border-radius: 48rpx; display: flex; align-items: center; justify-content: center; font-size: 28rpx; font-weight: 500; height: 96rpx; }
.btn-disabled { flex: 1; background-color: #eeeeee; color: #999999; border-radius: 48rpx; display: flex; align-items: center; justify-content: center; font-size: 32rpx; height: 96rpx; }
.icon-image { width: 40rpx; height: 40rpx; vertical-align: middle; }

/* ================= 缺失的弹窗样式补充 ================= */
.custom-modal-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5); /* 黑色半透明背景 */
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
}

.custom-modal-box {
  width: 600rpx;
  background-color: #ffffff;
  border-radius: 24rpx;
  padding: 40rpx; /* 控制内边距让标题与输入框统一对齐 */
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
}

.modal-title {
  font-size: 34rpx;
  font-weight: 600;
  color: #333333;
  margin-bottom: 24rpx;
  text-align: left;
}

.modal-input-wrap {
  position: relative;
  width: 100%;
  margin-bottom: 40rpx;
}

.report-textarea {
  width: 100%;
  height: 200rpx;
  background-color: #f7f8fa;
  border-radius: 16rpx;
  padding: 24rpx;
  box-sizing: border-box;
  font-size: 28rpx;
  color: #333333;
  line-height: 1.5;
}

.textarea-placeholder {
  color: #b2b2b2;
  font-size: 28rpx;
}

.word-count {
  position: absolute;
  right: 20rpx;
  bottom: 20rpx;
  font-size: 22rpx;
  color: #cccccc;
}

.modal-footer {
  display: flex;
  justify-content: space-between;
  gap: 24rpx;
}

.btn-modal {
  flex: 1;
  height: 80rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 40rpx;
  font-size: 30rpx;
  font-weight: 500;
}

.btn-modal-cancel {
  background-color: #f3f3f5;
  color: #666666;
}

.btn-modal-confirm {
  background-color: #007aff;
  color: #ffffff;
  box-shadow: 0 4rpx 12rpx rgba(0, 122, 255, 0.2);
}
</style>