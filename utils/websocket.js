import { useAuthStore } from "@/store/authStore";
import { useChatStore } from "@/store/chatStore";
import { useNotificationStore } from "@/store/notificationStore";

class WebSocketManager {
  constructor() {
    this.socketTask = null;
    this.isSocketConnected = false;
    this.isConnecting = false;
    this.heartbeatTimer = null;
    this.reconnectTimer = null;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 10;
    this.heartbeatInterval = 30000;
    this.reconnectDelay = 3000;
    this.messageQueue = [];
    this.maxQueueSize = 100;
  }

  connect() {
    if (this.socketTask || this.isConnecting) return;

    const authStore = useAuthStore();
    const token = authStore.token;

    if (!token) {
      console.error("WebSocket 连接失败: 无有效 Token");
      return;
    }

    this.isConnecting = true;
    const wsUrl = `ws://81.71.119.69:8080/ws/chat?token=${token}`;

    this.socketTask = uni.connectSocket({
      url: wsUrl,
      success: () => {
        console.log("WebSocket 正在连接...");
      },
      fail: (err) => {
        console.error("WebSocket 连接失败:", err);
        this.isConnecting = false;
        this.socketTask = null;
        this.handleReconnect();
      }
    });

    uni.onSocketOpen((res) => {
      console.log("WebSocket 连接已打开");
      this.isSocketConnected = true;
      this.isConnecting = false;
      this.reconnectAttempts = 0;
      this.startHeartbeat();
      this.flushMessageQueue();
    });

    uni.onSocketError((err) => {
      console.error("WebSocket 连接错误:", err);
      this.isSocketConnected = false;
      this.isConnecting = false;
      this.handleReconnect();
    });

    uni.onSocketClose(() => {
      console.log("WebSocket 连接已关闭");
      this.isSocketConnected = false;
      this.isConnecting = false;
      this.socketTask = null;
      this.stopHeartbeat();
      this.handleReconnect();
    });

    uni.onSocketMessage((res) => {
      console.log("收到 WebSocket 消息:", res.data);
      try {
        const data = JSON.parse(res.data);
        this.handleMessage(data);
      } catch (err) {
        console.error("解析 WebSocket 消息失败:", err, "原始数据:", res.data);
      }
    });
  }

  sendChatMessage(groupId, content) {
    const message = {
      groupId: Number(groupId),
      content: content
    };
    return this.sendMessage(message);
  }

  sendMessage(message) {
    if (!this.isSocketConnected) {
      if (this.messageQueue.length < this.maxQueueSize) {
        this.messageQueue.push(message);
        console.log("WebSocket 未连接，消息已加入队列");
      }
      if (!this.isConnecting) {
        this.connect();
      }
      return false;
    }

    try {
      const messageStr = JSON.stringify(message);
      console.log("发送 WebSocket 消息:", messageStr);
      uni.sendSocketMessage({
        data: messageStr,
        success: () => {
          console.log("消息发送成功");
        },
        fail: (err) => {
          console.error("消息发送失败:", err);
          this.isSocketConnected = false;
          if (this.messageQueue.length < this.maxQueueSize) {
            this.messageQueue.push(message);
          }
          this.handleReconnect();
        }
      });
      return true;
    } catch (err) {
      console.error("发送消息异常:", err);
      return false;
    }
  }

  flushMessageQueue() {
    if (this.messageQueue.length === 0) return;
    console.log(`发送队列中的 ${this.messageQueue.length} 条消息`);
    const queue = [...this.messageQueue];
    this.messageQueue = [];
    queue.forEach((msg) => {
      this.sendMessage(msg);
    });
  }

  handleMessage(data) {
    if (!data || !data.type) return;
    switch (data.type) {
      case "chat_message":
        this.handleChatMessage(data);
        break;
      case "user_status":
        this.handleUserStatus(data);
        break;
      case "system_notification":
        this.handleSystemNotification(data);
        break;
      case "pong":
        break;
      default:
        console.warn("未知的消息类型:", data.type, data);
    }
  }

  handleChatMessage(data) {
    const chatStore = useChatStore();
    if (!data.messageId) return;

    const filteredMessages = chatStore.currentMessages.filter(m => !m._isOptimistic);
    
    const exists = filteredMessages.some(m => 
      (m.messageId && m.messageId === data.messageId) || 
      (m.id && m.id === data.messageId)
    );

    if (!exists) {
      let nickname = data.nickname;
      let avatar = data.avatar;

      if (!nickname || !avatar) {
        const member = chatStore.currentGroupMembers?.find(
          m => m.userId === data.userId
        );
        if (member) {
          nickname = nickname || member.nickname || member.userName;
          avatar = avatar || member.avatar;
        }
      }

      filteredMessages.push({
        id: data.messageId, 
        messageId: data.messageId,
        groupId: data.groupId,
        userId: data.userId,
        nickname: nickname,
        avatar: avatar,
        content: data.content,
        sendTime: data.sendTime
      });
      chatStore.currentMessages = filteredMessages;
    } else {
      chatStore.currentMessages = filteredMessages;
    }
  }

  handleUserStatus(data) {
    const chatStore = useChatStore();
    if (chatStore.updateMemberOnlineStatus) {
        chatStore.updateMemberOnlineStatus(data.groupId, data.userId, data.isOnline);
    }
  }

  handleSystemNotification(data) {
    const notificationStore = useNotificationStore();
    const newNotif = {
      id: data.notificationId,
      title: data.title,
      content: data.content,
      type: data.notificationType,
      createTime: data.createTime,
      isRead: 0
    };
    notificationStore.notifications.unshift(newNotif);
    notificationStore.unreadCount++;
  }

  startHeartbeat() {
    this.stopHeartbeat();
    this.heartbeatTimer = setInterval(() => {
      if (this.isSocketConnected) {
        uni.sendSocketMessage({
          data: JSON.stringify({ type: "ping" }),
          fail: (err) => {
            console.error("心跳发送失败:", err);
            this.isSocketConnected = false;
            this.handleReconnect();
          }
        });
      }
    }, this.heartbeatInterval);
  }

  stopHeartbeat() {
    if (this.heartbeatTimer) clearInterval(this.heartbeatTimer);
  }

  handleReconnect() {
    const authStore = useAuthStore();
    if (!authStore.token || this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.log("已达到最大重连次数或无token，停止重连");
      return;
    }
    this.stopReconnect();
    this.reconnectAttempts++;
    const delay = this.reconnectDelay * Math.min(this.reconnectAttempts, 5);
    console.log(`第 ${this.reconnectAttempts} 次重连，${delay}ms 后执行`);
    this.reconnectTimer = setTimeout(() => {
      this.socketTask = null;
      this.connect();
    }, delay);
  }

  stopReconnect() {
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
  }

  close() {
    this.stopHeartbeat();
    this.stopReconnect();
    this.messageQueue = [];
    this.reconnectAttempts = 0;
    this.isSocketConnected = false;
    this.isConnecting = false;
    if (this.socketTask) {
      uni.closeSocket();
      this.socketTask = null;
    }
    console.log("WebSocket 连接已断开");
  }

  isConnected() {
    return this.isSocketConnected;
  }

  getQueueLength() {
    return this.messageQueue.length;
  }
}

const wsManager = new WebSocketManager();
export default wsManager;
