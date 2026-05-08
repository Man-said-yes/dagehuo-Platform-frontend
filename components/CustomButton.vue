<template>
  <view 
    :class="['custom-button', type, size, disabled ? 'disabled' : '']" 
    :style="customStyle"
    @click="handleClick"
  >
    <slot></slot>
    <text v-if="text">{{ text }}</text>
  </view>
</template>

<script setup>
const props = defineProps({
  text: String,
  type: {
    type: String,
    default: 'primary' // primary, outline, secondary, danger
  },
  size: {
    type: String,
    default: 'medium' // small, medium, large
  },
  disabled: {
    type: Boolean,
    default: false
  },
  customStyle: {
    type: Object,
    default: () => ({})
  }
});

const emit = defineEmits(['click']);

const handleClick = () => {
  if (!props.disabled) {
    emit('click');
  }
};
</script>

<style scoped>
.custom-button {
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 48rpx;
  font-weight: 500;
  transition: opacity 0.2s;
}

.custom-button:active {
  opacity: 0.8;
}

.primary {
  background-color: #030213;
  color: #ffffff;
}

.secondary {
  background-color: #007AFF;
  color: #ffffff;
}

.outline {
  background-color: transparent;
  border: 2rpx solid #EEEEEE;
  color: #333333;
}

.danger {
  background-color: #D4183D;
  color: #ffffff;
}

/* Sizes */
.small {
  padding: 12rpx 24rpx;
  font-size: 24rpx;
}

.medium {
  padding: 24rpx 48rpx;
  font-size: 28rpx;
}

.large {
  padding: 32rpx 64rpx;
  font-size: 32rpx;
  width: 100%;
}

.disabled {
  opacity: 0.5;
  pointer-events: none;
}
</style>
