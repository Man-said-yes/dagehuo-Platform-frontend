<script setup>
import { onLaunch, onShow, onHide } from "@dcloudio/uni-app";
import { useAppStore } from "@/store/appStore";
import wsManager from "@/utils/websocket";
import { useAuthStore } from "@/store/authStore";
import { useUserStore } from "@/store/userStore.js";
import { useEventStore } from "@/store/eventStore"; // 新增

const appStore = useAppStore();
const authStore = useAuthStore();
const userStore = useUserStore();
const eventStore = useEventStore(); // 新增

onLaunch(async () => {
  console.log("App Launch");
  // 1. 立即初始化系统信息，防止导航栏高度计算为 0
  appStore.setSystemInfo();
  
  // 2. 如果已登录，自动连接 WebSocket 并启动活动监听
  if (authStore.token) {
    await userStore.fetchUserInfo();
    
    // 连接 WebSocket
    wsManager.connect();
    
    // 启动活动状态监听（检查已结束活动并解散群聊）
    startEventMonitoring();
  }
});

onShow(() => {
  console.log("App Show");
  // 切回前台检查连接
  if (authStore.token) {
    if (!wsManager.isConnected()) {
      wsManager.connect();
    }
    // 切回前台时立即检查一次活动状态
    eventStore.checkMyEventsStatus?.();
  }
});

onHide(() => {
  console.log("App Hide");
  // 切到后台时停止轮询，节省资源
  eventStore.stopEventStatusPolling?.();
});

// 启动活动监听的方法
const startEventMonitoring = () => {
  // 先立即执行一次检查
  eventStore.checkMyEventsStatus?.();
  
  // 启动轮询（每60秒检查一次）
  // 注意：小程序在后台时，setInterval 会暂停，切回前台后继续
  eventStore.startEventStatusPolling?.(60000);
  
  console.log("[App] 活动状态监听已启动");
};

// 监听登录状态变化（处理登录/登出）
uni.$on("userLogin", () => {
  console.log("[App] 用户登录，启动监听");
  wsManager.connect();
  startEventMonitoring();
});

uni.$on("userLogout", () => {
  console.log("[App] 用户登出，停止监听");
  wsManager.close();
  eventStore.stopEventStatusPolling?.();
});
</script>

<style>
page, view, text, scroll-view, input, button, image, navigator {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

page {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  font-size: 32rpx;
  color: #333333;
  background-color: #f8f8f8;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

.container {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background-color: #f8f8f8;
}

.card {
  background-color: #ffffff;
  border-radius: 24rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.08);
  padding: 32rpx;
  margin-bottom: 24rpx;
}

.card:active {
  transform: translateY(2rpx);
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 16rpx 32rpx;
  border-radius: 16rpx;
  font-size: 28rpx;
  font-weight: 500;
}

.btn-primary {
  background-color: #007aff;
  color: #ffffff;
}

.btn-primary:active {
  background-color: #0056b3;
  transform: scale(0.98);
}

.btn-secondary {
  background-color: #f0f0f0;
  color: #666666;
  border: 1rpx solid #e8e8e8;
}

.btn-secondary:active {
  background-color: #e8e8e8;
}

.input {
  width: 100%;
  padding: 24rpx;
  border: 1rpx solid #e8e8e8;
  border-radius: 16rpx;
  font-size: 28rpx;
  background-color: #ffffff;
}

.text-primary {
  color: #333333;
}

.text-secondary {
  color: #666666;
}

.text-tertiary {
  color: #999999;
}

.text-center {
  text-align: center;
}

.text-right {
  text-align: right;
}

.mt-1 { margin-top: 8rpx; }
.mt-2 { margin-top: 16rpx; }
.mt-3 { margin-top: 24rpx; }
.mt-4 { margin-top: 32rpx; }

.mb-1 { margin-bottom: 8rpx; }
.mb-2 { margin-bottom: 16rpx; }
.mb-3 { margin-bottom: 24rpx; }
.mb-4 { margin-bottom: 32rpx; }

.ml-1 { margin-left: 8rpx; }
.ml-2 { margin-left: 16rpx; }
.ml-3 { margin-left: 24rpx; }
.ml-4 { margin-left: 32rpx; }

.mr-1 { margin-right: 8rpx; }
.mr-2 { margin-right: 16rpx; }
.mr-3 { margin-right: 24rpx; }
.mr-4 { margin-right: 32rpx; }

.p-1 { padding: 8rpx; }
.p-2 { padding: 16rpx; }
.p-3 { padding: 24rpx; }
.p-4 { padding: 32rpx; }

.flex { display: flex; }
.flex-col { flex-direction: column; }
.items-center { align-items: center; }
.justify-center { justify-content: center; }
.justify-between { justify-content: space-between; }
.flex-1 { flex: 1; }

.safe-area-top {
  padding-top: calc(var(--status-bar-height) + 44px);
}

.safe-area-bottom {
  padding-bottom: calc(env(safe-area-inset-bottom) + 24rpx);
}

.loading {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 48rpx;
}

.loading-text {
  font-size: 28rpx;
  color: #999999;
  margin-left: 16rpx;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48rpx;
  text-align: center;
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
  margin-bottom: 16rpx;
}

.empty-subtext {
  font-size: 24rpx;
  color: #cccccc;
}

.divider {
  height: 1rpx;
  background-color: #e8e8e8;
  margin: 24rpx 0;
}

.badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 36rpx;
  height: 36rpx;
  padding: 0 16rpx;
  border-radius: 9999rpx;
  font-size: 24rpx;
  font-weight: 500;
}

.badge-primary {
  background-color: #e3f2fd;
  color: #007aff;
}

.badge-success {
  background-color: #f6ffed;
  color: #52c41a;
}

.badge-warning {
  background-color: #fffbe6;
  color: #faad14;
}

.badge-error {
  background-color: #fff2f0;
  color: #ff4d4f;
}
</style>