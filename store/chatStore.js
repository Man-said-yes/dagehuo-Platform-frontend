import { defineStore } from "pinia";
import { ref } from "vue";
import { useUserStore } from "@/store/userStore";
import {
  getChatGroups,
  getGroupMessages,
  getGroupMembers,
  getGroupDetail as apiGetGroupDetail,
  dissolveGroup as apiDissolveGroup,
  markGroupRead as apiMarkGroupRead,
} from "@/api/chat";
import wsManager from "@/utils/websocket";

export const useChatStore = defineStore("chat", () => {
  const chatGroups = ref([]);
  const currentMessages = ref([]);
  const currentGroupMembers = ref([]);
  const currentGroupDetail = ref(null);
  const isLoading = ref(false);
  const isConnected = ref(false);

  const connectChat = (groupId) => {
    if (!wsManager.isConnected()) {
      wsManager.connect();
    }
    wsManager.sendMessage({ type: "join_group", groupId: Number(groupId) });
  };

  const disconnectChat = () => {
    // 可以在这里发送离开群组的消息
    // wsManager.sendMessage({ type: "leave_group", groupId });
    // 不主动关闭WebSocket连接，由App.vue管理
  };

  const fetchChatGroups = async () => {
    isLoading.value = true;
    try {
      const res = await getChatGroups();
      chatGroups.value = res || [];
      return res;
    } catch (err) {
      console.error("Fetch chat groups failed:", err);
      throw err;
    } finally {
      isLoading.value = false;
    }
  };

  const fetchGroupDetail = async (groupId) => {
    try {
      const res = await apiGetGroupDetail(groupId);
      currentGroupDetail.value = res || null;
      // console.log(currentGroupDetail.value)
      return res;
    } catch (err) {
      console.error("Fetch group detail failed:", err);
      throw err;
    }
  };

  const fetchGroupMessages = async (groupId) => {
    try {
      const res = await getGroupMessages(groupId);
      currentMessages.value = res || [];
      // console.log(currentMessages.value)
      return res;
    } catch (err) {
      console.error("Fetch group messages failed:", err);
      throw err;
    }
  };

  const fetchGroupMembers = async (groupId) => {
    try {
      const res = await getGroupMembers(groupId);
      currentGroupMembers.value = res || [];
      // console.log(currentGroupMembers.value,currentGroupMembers.value.length)
      return res;
    } catch (err) {
      console.error("Fetch group members failed:", err);
      throw err;
    }
  };

  const sendMessage = async (groupId, content) => {
    const userStore = useUserStore();
    const tempId = Date.now().toString();

    const optimisticMessage = {
      id: tempId,
      messageId: tempId,
      groupId: Number(groupId),
      userId: userStore.currentUser?.id,
      nickname: userStore.currentUser?.nickname,
      avatar: userStore.currentUser?.avatar,
      content: content,
      sendTime: new Date().toISOString(),
      _isOptimistic: true,
    };

    currentMessages.value.push(optimisticMessage);

    const sent = wsManager.sendChatMessage(groupId, content);
    if (!sent) {
      currentMessages.value = currentMessages.value.filter(
        (m) => !(m._isOptimistic && m.messageId === tempId),
      );
      throw new Error("WebSocket 未连接，消息发送失败");
    }
  };

  const dissolveGroup = async (groupId) => {
    try {
      await apiDissolveGroup(groupId);
    } catch (err) {
      console.error("Dissolve group failed:", err);
      throw err;
    }
  };

  const markAsRead = async (groupId) => {
    try {
      await apiMarkGroupRead(groupId);
      // 更新本地状态
      const index = chatGroups.value.findIndex(
        (group) => group.groupId === groupId,
      );
      if (index !== -1) {
        chatGroups.value[index].unreadCount = 0;
      }
    } catch (err) {
      console.error("Mark group as read failed:", err);
      // 不抛出错误，避免影响其他初始化步骤
    }
  };

  return {
    chatGroups,
    currentMessages,
    currentGroupMembers,
    currentGroupDetail,
    isLoading,
    isConnected,
    fetchChatGroups,
    fetchGroupDetail,
    fetchGroupMessages,
    fetchGroupMembers,
    sendMessage,
    dissolveGroup,
    markAsRead,
    connectChat,
    disconnectChat,
  };
});
