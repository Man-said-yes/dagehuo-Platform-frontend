import { defineStore } from "pinia";
import { ref } from "vue";
import {
  getEventList,
  getEventDetail,
  getMyEvents,
  getParticipatedEvents,
  getReportList,
  joinEvent as apiJoinEvent,
  createEvent as apiCreateEvent,
  getEventParticipants,
  reportEvent as apiReportEvent,
  aiSearchEvents as apiAiSearchEvents,
  cancelEvent as apiCancelEvent,
  endEvent as apiEndEvent,
  exitEvent as apiExitEvent,
  getNearbyEvents,
  getDistantEvents,
  getAIRecommendedEvents,
} from "@/api/event";
import { dissolveGroup as apiDissolveGroup } from "@/api/chat"; // 新增导入
import { getTargetUserInfo } from "@/api/user";

export const useEventStore = defineStore("event", () => {
  const events = ref([]);
  const currentEvent = ref(null);
  const myEvents = ref([]);
  const participatedEvents = ref([]);
  const reportList = ref([]);
  const currentParticipants = ref([]);
  const isLoading = ref(false);
  const aiRecommendedEvents = ref([]);
  
  // 新增：记录已解散的群聊ID
  const dissolvedGroups = ref(new Set());
  let pollTimer = null;

  // ========== 群聊解散相关方法 ==========
  
  // 检查并解散单个活动的群聊
  const checkAndDissolveGroup = async (event) => {
    if (!event) return;
    
    // 状态 3=已结束, 4=已取消
    const shouldDissolve = event.status === 3 || event.status === 4;
    if (!shouldDissolve) return;
    
    // 获取群聊ID（根据你的实际数据结构调整字段名）
    const groupId = event.groupId || event.chatGroupId || event.chatGroup?.id;
    if (!groupId) return;
    
    // 避免重复解散
    if (dissolvedGroups.value.has(groupId)) return;

    try {
      console.log(`[EventStore] 活动 ${event.id} 已结束/取消，解散群聊 ${groupId}`);
      await apiDissolveGroup(groupId);
      dissolvedGroups.value.add(groupId);
    } catch (err) {
      console.error(`[EventStore] 解散群聊 ${groupId} 失败:`, err);
      // 如果群聊已不存在，也标记为已处理
      if (err?.response?.status === 400 || err?.message?.includes('已解散')) {
        dissolvedGroups.value.add(groupId);
      }
    }
  };

  // 批量检查活动列表并解散群聊
  const checkEventsAndDissolveGroups = async (eventList) => {
    if (!Array.isArray(eventList) || eventList.length === 0) return;
    
    const endedEvents = eventList.filter(
      event => event?.status === 3 || event?.status === 4
    );
    
    await Promise.allSettled(
      endedEvents.map(event => checkAndDissolveGroup(event))
    );
  };

  // 开始轮询监听活动状态
  const startEventStatusPolling = (interval = 60000) => {
    stopEventStatusPolling(); // 先清除旧的
    checkMyEventsStatus(); // 立即执行一次
    
    pollTimer = setInterval(() => {
      checkMyEventsStatus();
    }, interval);
  };

  // 停止轮询
  const stopEventStatusPolling = () => {
    if (pollTimer) {
      clearInterval(pollTimer);
      pollTimer = null;
    }
  };

  // 检查我的活动和参与的活动状态
  const checkMyEventsStatus = async () => {
    try {
      const [myList, participatedList] = await Promise.all([
        getMyEvents().catch(() => []),
        getParticipatedEvents().catch(() => [])
      ]);
      
      await checkEventsAndDissolveGroups([...myList, ...participatedList]);
    } catch (err) {
      console.error("[EventStore] 检查活动状态失败:", err);
    }
  };

  // ========== 原有方法（添加解散逻辑） ==========

  const fetchAndMergeUserInfo = async (eventList) => {
    const validList = Array.isArray(eventList)
      ? eventList.filter((item) => item && item.id && item.title)
      : [];

    if (validList.length === 0) return validList;

    const creatorIds = [
      ...new Set(validList.map((item) => item.creatorId).filter((id) => id)),
    ];
    const creatorInfoMap = {};

    if (creatorIds.length > 0) {
      await Promise.all(
        creatorIds.map(async (creatorId) => {
          try {
            const userInfo = await getTargetUserInfo(creatorId);
            creatorInfoMap[creatorId] = userInfo;
          } catch (err) {
            console.error(`Fetch creator ${creatorId} info failed:`, err);
            creatorInfoMap[creatorId] = null;
          }
        }),
      );
    }
    return validList.map((item) => ({
      ...item,
      creatorInfo: creatorInfoMap[item.creatorId] || null,
    }));
  };

  const fetchEventList = async (params) => {
    isLoading.value = true;
    events.value = [];
    try {
      const res = await getEventList(params);
      const list = Array.isArray(res) ? res : res?.list || res?.data || [];
      console.log(`[DEBUG] 全量活动列表 (${list.length}条):`, list);
      
      const statusStats = {};
      list.forEach(item => {
        const status = item?.status;
        statusStats[status] = (statusStats[status] || 0) + 1;
      });
      console.log(`[DEBUG] 活动状态分布:`, statusStats);
      
      events.value = await fetchAndMergeUserInfo(list);
      return res;
    } catch (err) {
      console.error("Fetch event list failed:", err);
      events.value = [];
      throw err;
    } finally {
      isLoading.value = false;
    }
  };

  const fetchEventDetail = async (eventId) => {
    isLoading.value = true;
    try {
      const res = await getEventDetail(eventId);

      if (res?.activity?.creatorId) {
        try {
          const creatorInfo = await getTargetUserInfo(res.activity.creatorId);
          currentEvent.value = {
            ...res,
            creatorInfo: creatorInfo,
          };
        } catch (err) {
          console.error("Fetch creator info failed:", err);
          currentEvent.value = res || null;
        }
      } else {
        currentEvent.value = res || null;
      }

      // 检查活动状态，如已结束则解散群聊
      if (currentEvent.value?.activity) {
        await checkAndDissolveGroup(currentEvent.value.activity);
      }

      return res;
    } catch (err) {
      console.error("Fetch event detail failed:", err);
      throw err;
    } finally {
      isLoading.value = false;
    }
  };

  const fetchParticipants = async (eventId) => {
    try {
      const res = await getEventParticipants(eventId);
      currentParticipants.value = res || [];
      return res;
    } catch (err) {
      console.error("Fetch participants failed:", err);
      throw err;
    }
  };

  const fetchMyEvents = async () => {
    isLoading.value = true;
    try {
      const res = await getMyEvents();
      const list = res || [];
      myEvents.value = await fetchAndMergeUserInfo(list);
      
      // 检查已结束活动并解散群聊
      await checkEventsAndDissolveGroups(myEvents.value);
      
      return res;
    } catch (err) {
      console.error("Fetch my events failed:", err);
      throw err;
    } finally {
      isLoading.value = false;
    }
  };

  const fetchParticipatedEvents = async () => {
    isLoading.value = true;
    try {
      const res = await getParticipatedEvents();
      const list = res || [];
      participatedEvents.value = await fetchAndMergeUserInfo(list);
      
      // 检查已结束活动并解散群聊
      await checkEventsAndDissolveGroups(participatedEvents.value);
      
      return res;
    } catch (err) {
      console.error("Fetch participated events failed:", err);
      throw err;
    } finally {
      isLoading.value = false;
    }
  };

  const fetchReportList = async (status) => {
    isLoading.value = true;
    reportList.value = [];
    try {
      const res = await getReportList(status);
      const list = res || [];
      reportList.value = await fetchAndMergeUserInfo(list);
      return res;
    } catch (err) {
      console.error("Fetch report list failed:", err);
      reportList.value = [];
      throw err;
    } finally {
      isLoading.value = false;
    }
  };

  const joinEvent = async (eventId) => {
    try {
      await apiJoinEvent(eventId);
      await fetchEventDetail(eventId);
    } catch (err) {
      console.error("Join event failed:", err);
      throw err;
    }
  };

  const exitEvent = async (eventId) => {
    try {
      await apiExitEvent(eventId);
    } catch (err) {
      console.error("Exit event failed:", err);
      throw err;
    }
  };

  const createEvent = async (data) => {
    try {
      const res = await apiCreateEvent(data);
      return res;
    } catch (err) {
      console.error("Create event failed:", err);
      throw err;
    }
  };

  const reportEvent = async (eventId, reportReason) => {
    try {
      console.log(eventId, reportReason);
      await apiReportEvent(eventId, { reportReason });
    } catch (err) {
      console.error("Report event failed:", err);
      throw err;
    }
  };

  const aiSearch = async (query) => {
    try {
      const res = await apiAiSearchEvents({ query });
      return res;
    } catch (err) {
      console.error("AI search failed:", err);
      throw err;
    }
  };

  const fetchNearbyEvents = async (data) => {
    isLoading.value = true;
    events.value = [];
    try {
      const res = await getNearbyEvents(data);
      const list = Array.isArray(res) ? res : res?.list || res?.data || [];
      events.value = await fetchAndMergeUserInfo(list);
      return res;
    } catch (err) {
      console.error("Fetch nearby events failed:", err);
      events.value = [];
      throw err;
    } finally {
      isLoading.value = false;
    }
  };

  const fetchDistantEvents = async (data) => {
    isLoading.value = true;
    events.value = [];
    try {
      const res = await getDistantEvents(data);
      const list = Array.isArray(res) ? res : res?.list || res?.data || [];
      events.value = await fetchAndMergeUserInfo(list);
      return res;
    } catch (err) {
      console.error("Fetch distant events failed:", err);
      events.value = [];
      throw err;
    } finally {
      isLoading.value = false;
    }
  };

  const fetchAIRecommendedEvents = async (data) => {
    isLoading.value = true;
    events.value = [];
    try {
      const res = await getAIRecommendedEvents(data);
      aiRecommendedEvents.value = res.recommendedActivities;
      console.log(aiRecommendedEvents.value);
      const list = Array.isArray(res.recommendedActivities) 
        ? res.recommendedActivities 
        : res.recommendedActivities?.list || res.recommendedActivities?.data || [];
      aiRecommendedEvents.value = await fetchAndMergeUserInfo(list);
      return res;
    } catch (err) {
      console.error("Fetch AI recommended events failed:", err);
      events.value = [];
      throw err;
    } finally {
      isLoading.value = false;
    }
  };

  // 手动触发结束活动并解散群聊
  const endEventAndDissolveGroup = async (eventId) => {
    try {
      await apiEndEvent(eventId);
      // 重新获取活动详情，触发群聊解散
      await fetchEventDetail(eventId);
    } catch (err) {
      console.error("End event and dissolve group failed:", err);
      throw err;
    }
  };

  return {
    events,
    currentEvent,
    myEvents,
    aiRecommendedEvents,
    participatedEvents,
    reportList,
    currentParticipants,
    isLoading,
    dissolvedGroups, // 导出以便查看状态
    fetchAndMergeUserInfo,
    fetchEventList,
    fetchEventDetail,
    fetchParticipants,
    fetchMyEvents,
    fetchParticipatedEvents,
    fetchReportList,
    joinEvent,
    exitEvent,
    createEvent,
    reportEvent,
    aiSearch,
    fetchNearbyEvents,
    fetchDistantEvents,
    fetchAIRecommendedEvents,
    // 新增导出
    startEventStatusPolling,
    stopEventStatusPolling,
    checkAndDissolveGroup,
    endEventAndDissolveGroup,
  };
});