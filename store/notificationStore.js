import { defineStore } from "pinia";
import { ref } from "vue";
import {
  getNotificationList,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
} from "@/api/notification";

export const useNotificationStore = defineStore("notification", () => {
  const notifications = ref([]);
  const unreadCount = ref(0);
  const isLoading = ref(false);

  const fetchNotifications = async () => {
    isLoading.value = true;
    try {
      const res = await getNotificationList();
      notifications.value = res || [];
      await fetchUnreadCount();
      return res;
    } catch (err) {
      console.error("Fetch notifications failed:", err);
      throw err;
    } finally {
      isLoading.value = false;
    }
  };

  const fetchUnreadCount = async () => {
    try {
      const res = await getUnreadCount();
      unreadCount.value = res || 0;
	  // console.log(unreadCount.value)
	  // console.log(res)
      return res;
    } catch (err) {
      console.error("Fetch unread count failed:", err);
      throw err;
    }
  };

  const markRead = async (id) => {
    try {
      await markAsRead(id);
      // 更新本地状态
      const index = notifications.value.findIndex((n) => n.id === id);
      if (index !== -1) {
        notifications.value[index].read = true;
        notifications.value[index].isRead = 1;
      }
      await fetchUnreadCount();
    } catch (err) {
      console.error("Mark as read failed:", err);
      throw err;
    }
  };

  const markAllRead = async () => {
    const unreadIds = notifications.value
      .filter((n) => n.isRead === 0 || !n.read)
      .map((n) => n.id);

    if (unreadIds.length === 0) return;

    try {
      await markAllAsRead(unreadIds);
      notifications.value.forEach((n) => {
        n.read = true;
        n.isRead = 1;
      });
      unreadCount.value = 0;
    } catch (err) {
      console.error("Mark all as read failed:", err);
      throw err;
    }
  };

  return {
    notifications,
    unreadCount,
    isLoading,
    fetchNotifications,
    fetchUnreadCount,
    markRead,
    markAllRead,
  };
});
