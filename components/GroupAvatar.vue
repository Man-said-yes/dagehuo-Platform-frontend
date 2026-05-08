<template>
  <view
    class="group-avatar-container"
    :class="[gridClass, 'count-' + displayAvatars.length]"
  >
    <image
      v-for="(avatar, index) in displayAvatars"
      :key="index"
      :src="avatar"
      class="avatar-item"
      mode="aspectFill"
    ></image>
  </view>
</template>

<script setup>
import { computed } from "vue";

// 定义Props
const props = defineProps({
  avatars: {
    type: Array,
    default: () => [],
  },
});

// 截取前九个头像
const displayAvatars = computed(() => {
  return props.avatars.slice(0, 9);
});

// 计算网格类型
const gridClass = computed(() => {
  const length = displayAvatars.value.length;
  if (length === 1) {
    return "grid-1";
  } else if (length >= 2 && length <= 4) {
    return "grid-2";
  } else if (length >= 5) {
    return "grid-3";
  }
  return "";
});
</script>

<style scoped>
/* 最外层大容器：浅灰背景，整体水平+垂直居中 */
.group-avatar-container {
  width: 96rpx;
  height: 96rpx;
  background-color: #eeeeee; /* 微信经典浅灰色底 */
  border-radius: 12rpx;
  padding: 4rpx;
  box-sizing: border-box;

  /* 核心 Flex 魔法：允许换行，把多出来的元素挤到中间，上下整体居中 */
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-content: center;
  align-items: center;
}

/* 内部小头像通用样式 */
.avatar-item {
  border-radius: 6rpx;
}

/* 1个人：占满全屏 */
.grid-1 .avatar-item {
  width: 100%;
  height: 100%;
}

/* 2-4个人：2x2 田字格排列，每个占 46%，留出间距 */
.grid-2 .avatar-item {
  width: 46%;
  height: 46%;
  margin: 2%;
}

/* 5-9个人：3x3 九宫格排列，每个占 30%，留出间距 */
.grid-3 .avatar-item {
  width: 30%;
  height: 30%;
  margin: 1.5%;
}

/* --- 针对 3 人群的微信专属排版（上1下2） --- */
.count-3 .avatar-item:first-child {
  /* 46% 宽度 + 左右各 27% 的 margin = 100%，强制独占一行并居中 */
  margin-left: 27% !important;
  margin-right: 27% !important;
}
</style>
