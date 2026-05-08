<template>
  <view class="activity-card" @click="$emit('click', id)">
    <!-- 状态标签 -->
    <view v-if="status" :class="['status-tag', getStatusConfig(status).class]">
      <text>{{ getStatusConfig(status).text }}</text>
    </view>

    <text class="title">{{ title }}</text>

    <view class="info-section">
      <view class="info-item">
        <image
          class="icon-image"
          src="/static/location.png"
          mode="aspectFit"
        ></image>
        <text class="info-text">{{ formatLocationStr(location) }}</text>
        <text v-if="formatLocationText()" class="distance-text"
          >· {{ formatLocationText() }}</text
        >
        <view v-else class="location-failed-tag" @click="handleRetryLocation">
          <text class="location-failed-text">定位失败</text>
        </view>
      </view>

      <view class="info-item" v-if="time">
        <image
          class="icon-image"
          src="/static/time.png"
          mode="aspectFit"
        ></image>
        <text class="info-text">{{ formatEventTime(time) }}</text>
      </view>

      <view class="info-item">
        <image
          class="icon-image"
          src="/static/users.png"
          mode="aspectFit"
        ></image>
        <text class="info-text">{{ current }}/{{ total }}人</text>
        <view class="progress-bar">
          <view
            class="progress-inner"
            :style="{ width: (current / total) * 100 + '%' }"
          ></view>
        </view>
      </view>
    </view>

    <view class="footer">
      <view class="creator-info">
        <image
          :src="creatorData.avatar"
          class="avatar"
          mode="aspectFill"
        ></image>
        <text class="creator-name">{{ creatorData.name }}</text>
        <image v-if="creatorData.highCredit" class="credit-badge" src="/static/medal.png" mode="aspectFit"></image>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed } from "vue";
import { formatEventTime } from "@/utils/date";

const props = defineProps({
  id: Number,
  title: String,
  location: String,
  time: String,
  current: Number,
  total: Number,
  distance: String,
  userLat: Number,
  userLng: Number,
  userCity: String,
  itemLat: Number,
  itemLng: Number,
  itemCity: String,
  creator: {
    type: Object,
    default: () => ({ avatar: "", name: "", highCredit: false }),
  },
  creatorInfo: {
    type: Object,
    default: null,
  },
  status: [String, Number],
});

// 计算发起人信息，优先使用creatorInfo
const creatorData = computed(() => {
  // 辅助函数：判断是否为高信用用户
  const checkHighCredit = (userInfo) => {
    if (!userInfo) return false;
    
    // 只使用highCredit属性判断
    if (userInfo?.highCredit !== undefined) {
      const highCredit = Number(userInfo.highCredit);
      // highCredit为1表示高信用
      return highCredit === 1;
    }
    
    // 如果没有highCredit，返回false
    return false;
  };

  let result;
  if (props.creatorInfo) {
    result = {
      avatar: props.creatorInfo.avatar || "/static/default-avatar.png",
      name: props.creatorInfo.nickname || "未知用户",
      highCredit: checkHighCredit(props.creatorInfo),
    };
  } else {
    // 处理props.creator的情况（兼容旧数据）
    result = {
      avatar: props.creator.avatar || "/static/default-avatar.png",
      name: props.creator.name || "未知用户",
      highCredit: checkHighCredit(props.creator),
    };
  }
  
  return result;
});

const emit = defineEmits(["click", "join", "report", "retryLocation"]);

// 状态配置：1-进行中，2-进行中，3-已结束，4-已取消
const statusConfig = {
  1: { text: "进行中", class: "status-ongoing" },
  2: { text: "进行中", class: "status-ongoing" },
  3: { text: "已结束", class: "status-ended" },
  4: { text: "已取消", class: "status-cancelled" },
};

// 获取状态配置的安全方法
const getStatusConfig = (status) => {
  return statusConfig[status] || { text: "", class: "" };
};

const formatLocationStr = (location) => {
  if (!location) return "";
  
  let result = location;
  
  const patterns = [
    /^[\u4e00-\u9fa5]{2,3}省/i,
    /^[\u4e00-\u9fa5]{2,3}市/i,
    /^[\u4e00-\u9fa5]{2,3}自治区/i,
    /^[\u4e00-\u9fa5]{2,3}特别行政区/i,
  ];
  
  for (const pattern of patterns) {
    if (pattern.test(result)) {
      result = result.replace(pattern, "");
      break;
    }
  }
  
  const maxLength = 12;
  if (result.length > maxLength) {
    result = result.slice(0, maxLength) + "...";
  }
  
  return result;
};

// 格式化距离文本
const formatLocationText = () => {
  const { userLat, userLng, userCity, itemLat, itemLng, itemCity } = props;

  // 如果城市不一致，直接显示"距离较远"
  if (userCity && itemCity && userCity !== itemCity) {
    return "距离较远";
  }

  // 如果城市一致，计算距离
  if (userLat && userLng && itemLat && itemLng) {
    const R = 6371; // 地球半径（km）
    const dLat = ((itemLat - userLat) * Math.PI) / 180;
    const dLng = ((itemLng - userLng) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((userLat * Math.PI) / 180) *
        Math.cos((itemLat * Math.PI) / 180) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;

    if (distance < 1) {
      return "1km内";
    } else if (distance < 5) {
      return "5km内";
    } else if (distance < 30) {
      return "同城";
    } else {
      return "距离较远";
    }
  }

  // 如果没有位置信息，返回"距离未知"
  return "距离未知";
};

// 处理重新定位
const handleRetryLocation = () => {
  emit("retryLocation");
};
</script>

<style scoped>
.activity-card {
  background-color: #ffffff;
  border-radius: 24rpx;
  padding: 32rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.06);
  position: relative;
  transition: all 0.3s ease;
}

.activity-card:active {
  transform: translateY(2rpx);
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.06);
}

.status-tag {
  position: absolute;
  top: 32rpx;
  right: 32rpx;
  padding: 4rpx 16rpx;
  border-radius: 32rpx;
  font-size: 22rpx;
  font-weight: 500;
}

.status-ongoing {
  background-color: #e8f5e9;
  color: #34c759;
}

.status-ended {
  background-color: #f5f5f5;
  color: #999999;
}

.status-cancelled {
  background-color: #ffebee;
  color: #ff3b30;
}

.title {
  font-size: 32rpx;
  font-weight: 600;
  color: #1d1d1f;
  margin-bottom: 24rpx;
  padding-right: 120rpx;
  display: block;
  letter-spacing: 1rpx;
  line-height: 1.4;
}

.info-section {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  margin-bottom: 24rpx;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.info-text {
  font-size: 26rpx;
  color: #666666;
  flex-shrink: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.distance-text {
  font-size: 22rpx;
  color: #999999;
}

.location-failed-tag {
  background-color: #fff1f0;
  border-radius: 8rpx;
  padding: 4rpx 8rpx;
  margin-left: 12rpx;
  display: flex;
  align-items: center;
  cursor: pointer;
  transition: background-color 0.3s ease;
}

.location-failed-tag:active {
  background-color: #ffccc7;
}

.location-failed-text {
  font-size: 22rpx;
  color: #ff3b30;
  font-weight: 400;
}

.progress-bar {
  flex: 1;
  max-width: 160rpx;
  height: 8rpx;
  background-color: #f5f5f5;
  border-radius: 4rpx;
  overflow: hidden;
  margin-left: 12rpx;
}

.progress-inner {
  height: 100%;
  background-color: #007aff;
  border-radius: 4rpx;
  transition: width 0.3s ease;
}

.footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 24rpx;
  border-top: 1rpx solid #f0f0f0;
}

.creator-info {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.avatar {
  width: 48rpx;
  height: 48rpx;
  border-radius: 50%;
  background-color: #f5f5f5;
}

.creator-name {
  font-size: 26rpx;
  color: #666666;
  font-weight: 500;
}

.credit-badge {
  width: 32rpx;
  height: 32rpx;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
  100% {
    transform: scale(1);
  }
}

.icon-image {
  width: 40rpx;
  height: 40rpx;
  vertical-align: middle;
  flex-shrink: 0;
}
</style>