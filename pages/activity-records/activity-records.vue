<template>
  <view class="records-container">
    <!-- 自定义导航栏 -->
    <CustomNavBar title="" />

    <!-- Activity List -->
    <scroll-view
      scroll-y
      class="list-scroll"
      @refresherrefresh="onRefresh"
      :refresher-enabled="true"
      :refresher-triggered="isRefreshing"
    >
      <view class="activity-list">
        <!-- 我参与的列表 -->
        <ActivityCard
          v-for="activity in sortedParticipatedEvents"
          :key="activity.id"
          :id="activity.id"
          :title="activity.title"
          :location="activity.location"
          :time="activity.eventTime"
          :current="activity.currentPeople"
          :total="activity.maxPeople"
          :status="activity.status"
          :userLat="userLocation.latitude"
          :userLng="userLocation.longitude"
          :itemLat="activity.latitude"
          :itemLng="activity.longitude"
          :creator="{
            name: activity.creatorNickname || '匿名',
            avatar: activity.creatorAvatar || defaultAvatar,
          }"
          :creatorInfo="activity.creatorInfo"
          @click="goToDetail"
        />

        <view
          v-if="participatedEvents.length === 0 && !isLoading"
          class="empty-box"
        >
          <text class="empty-text">暂无记录</text>
        </view>
      </view>
      <view class="pb-safe"></view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref, onMounted, computed } from "vue";
import { storeToRefs } from "pinia";
import { onLoad, onShow } from "@dcloudio/uni-app";
import ActivityCard from "@/components/ActivityCard.vue";
import { useEventStore } from "@/store/eventStore";
import { checkAuth } from "@/utils/auth.js";

const eventStore = useEventStore();
const { participatedEvents, isLoading } = storeToRefs(eventStore);

const isRefreshing = ref(false);
const defaultAvatar = "/static/default-avatar.png";
const userLocation = ref({ latitude: null, longitude: null });

const getUserLocation = () => {
  return new Promise((resolve) => {
    if (userLocation.value.latitude) {
      return resolve(userLocation.value);
    }

    uni.getLocation({
      type: "gcj02",
      success: (res) => {
        userLocation.value = {
          latitude: res.latitude,
          longitude: res.longitude,
        };
        resolve(userLocation.value);
      },
      fail: () => {
        console.warn("获取定位失败");
        resolve(null);
      },
    });
  });
};

const sortedParticipatedEvents = computed(() => {
  if (!participatedEvents.value) return [];
  
  // 使用 slice() 复制数组，避免直接修改源数组引发警告
  return [...participatedEvents.value].sort((a, b) => {
    // 假设后端返回的时间字段是 createTime，或者 eventTime
    // 请根据实际情况修改下面的字段名
    return new Date(b.createTime || b.eventTime) - new Date(a.createTime || a.eventTime);
  });
});

const fetchRecords = async () => {
  try {
    await eventStore.fetchParticipatedEvents();
  } catch (err) {
    console.error("Fetch records failed:", err);
  } finally {
    isRefreshing.value = false;
  }
};

onShow(async () => {
  await getUserLocation();
});

onLoad(async (options) => {
  const isAuthed = await checkAuth({
    onCancel: () => {
      uni.navigateBack();
    },
  });

  if (!isAuthed) return;

  await getUserLocation();
  fetchRecords();
});

const onRefresh = () => {
  isRefreshing.value = true;
  fetchRecords();
};

const goToDetail = (id) => {
  uni.navigateTo({
    url: `/pages/activity-detail/activity-detail?id=${id}&from=records`,
  });
};
</script>

<style scoped>
.records-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f8f8f8;

}

.list-scroll {
  flex: 1;
  height: 100%;
  min-height: 0;
  overflow: hidden;
}

.activity-list {
  padding: 32rpx;
}

.empty-box {
  padding-top: 200rpx;
  display: flex;
  justify-content: center;
}

.empty-text {
  font-size: 28rpx;
  color: #999999;
}
</style>
