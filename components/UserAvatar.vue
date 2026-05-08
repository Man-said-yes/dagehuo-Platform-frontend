<template>
  <view class="user-avatar" :style="containerStyle" @click="$emit('click')">
    <image 
      :src="src || defaultAvatar" 
      class="avatar-image" 
      mode="aspectFill"
      :style="imageStyle"
    />
    <view v-if="showName" class="user-info">
      <text class="user-name" :style="nameStyle">{{ name }}</text>
      <view v-if="highCredit" class="credit-badge">
        <text class="credit-text">高信用</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  src: String,
  name: String,
  size: {
    type: [Number, String],
    default: 48
  },
  showName: {
    type: Boolean,
    default: false
  },
  highCredit: {
    type: Boolean,
    default: false
  },
  nameSize: {
    type: [Number, String],
    default: 28
  },
  nameColor: {
    type: String,
    default: '#333333'
  }
});

defineEmits(['click']);

const defaultAvatar = '/static/default-avatar.png';

const containerStyle = computed(() => ({
  display: 'flex',
  alignItems: 'center',
  gap: '12rpx'
}));

const imageStyle = computed(() => ({
  width: `${props.size}rpx`,
  height: `${props.size}rpx`,
  borderRadius: '50%'
}));

const nameStyle = computed(() => ({
  fontSize: `${props.nameSize}rpx`,
  color: props.nameColor
}));
</script>

<style scoped>
.user-avatar {
  display: flex;
  align-items: center;
}

.avatar-image {
  background-color: #F0F0F0;
}

.user-info {
  display: flex;
  flex-direction: column;
}

.user-name {
  font-weight: 500;
}

.credit-badge {
  display: flex;
  align-items: center;
  gap: 4rpx;
  background-color: #FFF3E0;
  color: #EF6C00;
  padding: 2rpx 8rpx;
  border-radius: 8rpx;
  font-size: 20rpx;
  margin-top: 4rpx;
}
</style>
