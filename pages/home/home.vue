<template>
  <view class="home-container">
    <CustomNavBar title="首页" :showBack="false" />

    <view class="search-category-section">
      <view class="search-section">
        <view class="search-bar">
          <image
            class="icon-image"
            src="/static/search.png"
            mode="aspectFit"
            style="margin-right: 20rpx"
          ></image>
          <input
            type="text"
            v-model="searchValue"
            placeholder="搜索活动/地点/关键词"
            class="search-input"
            placeholder-class="search-placeholder"
            confirm-type="search"
            :adjust-position="true"
            @confirm="handleSearch"
          />
        </view>
      </view>

      <scroll-view
        scroll-x
        class="category-scroll"
        :show-scrollbar="false"
        :enhanced="true"
        :enable-flex="true"
      >
        <view class="category-list">
          <view
            class="comprehensive-sort-btn"
            @click="toggleDropdown"
            :class="{
              active: isDropdownShow,
              'is-sorting': sortType !== 'comprehensive',
            }"
          >
            <text
              :style="{
                color: sortType !== 'comprehensive' ? '#007aff' : '#333',
              }"
              >{{ sortText }}</text
            >
            <view class="sort-icon" :class="{ rotated: isDropdownShow }"></view>
          </view>

          <view
            v-for="(category, index) in categories"
            :key="index"
            :class="[
              'category-item',
              activeCategory === index ? 'active' : '',
            ]"
            @click="handleCategoryChange(index)"
          >
            <text>{{ category }}</text>
          </view>
        </view>
      </scroll-view>

      <!-- 下拉菜单区域 -->
      <view
        v-if="isDropdownShow"
        class="dropdown-mask"
        @click="isDropdownShow = false"
      ></view>
      <view v-if="isDropdownShow" class="dropdown-menu">
        <view
          class="dropdown-item"
          @click="selectSortOption('comprehensive', '综合')"
          ><text>综合排序</text></view
        >
        <view
          class="dropdown-item"
          @click="selectSortOption('distance_asc', '距离↑')"
          ><text>距离从近到远</text></view
        >
        <view
          class="dropdown-item"
          @click="selectSortOption('distance_desc', '距离↓')"
          ><text>距离从远到近</text></view
        >
      </view>
    </view>

    <!-- 主列表 -->
    <scroll-view
      scroll-y
      class="activity-list"
      @refresherrefresh="onRefresh"
      @scroll="handleActivityScroll"
      :refresher-enabled="true"
      :refresher-triggered="isRefreshing"
      :scroll-with-animation="true"
      refresher-background="#f8f8f8"
    >
      <view class="list-content">
        <template v-for="activity in filteredEvents" :key="activity?.id">
          <ActivityCard
            v-if="activity?.id && activity.status === 1"
            :id="activity.id"
            :title="activity.title"
            :location="activity.location"
            :time="activity.eventTime"
            :current="activity.currentPeople"
            :total="activity.maxPeople"
            :userLat="userLocation.latitude"
            :userLng="userLocation.longitude"
            :itemLat="activity.latitude"
            :itemLng="activity.longitude"
            :creatorInfo="activity.creatorInfo"
            @click="goToDetail"
            @join="handleJoin"
            @retryLocation="handleRetryLocation"
          />
        </template>

        <view v-if="isLoading" class="status-state">
          <text class="loading-text">正在加载活动...</text>
        </view>

        <view v-else-if="filteredEvents.length === 0" class="status-state">
          <text class="empty-text">暂无相关活动</text>
        </view>
      </view>
      <!-- 保证底部留白，防止被系统导航条遮挡 -->
      <view class="safe-area-bottom"></view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref, computed } from "vue";
import { onShow, onHide } from "@dcloudio/uni-app";
import { storeToRefs } from "pinia";
import ActivityCard from "@/components/ActivityCard.vue";
import { useEventStore } from "@/store/eventStore";
import { useAuthStore } from "@/store/authStore";
import { throttle } from "@/utils/optimize";
import { checkAuth } from "@/utils/auth";
import { useUserStore } from "../../store/userStore";

const eventStore = useEventStore();
const authStore = useAuthStore();
const userStore = useUserStore();
const { events, isLoading } = storeToRefs(eventStore);

const categories = [
  "全部",
  "运动健身",
  "约饭",
  "学习",
  "游戏",
  "出行",
  "其他",
];
const activeCategory = ref(0);
const isRefreshing = ref(false);
const userLocation = ref({ latitude: null, longitude: null });
const sortType = ref("comprehensive");
const sortText = ref("综合");
const isDropdownShow = ref(false);
const searchValue = ref("");

const filteredEvents = computed(() => {
  const sourceData = events.value || [];
  return Array.isArray(sourceData) ? sourceData : [];
});

const toggleDropdown = () => {
  isDropdownShow.value = !isDropdownShow.value;
};

const selectSortOption = (type, text) => {
  sortType.value = type;
  sortText.value = text;
  isDropdownShow.value = false;
  fetchActivities();
};

const handleSearch = () => {
  if (searchValue.value.trim()) {
    uni.navigateTo({
      url: `/pages/search-results/search-results?keyword=${encodeURIComponent(searchValue.value)}`,
    });
  }
};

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

const fetchActivities = async () => {
  const typeMap = { 0: null, 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 0 };
  const typeValue = typeMap[activeCategory.value];

  try {
    if (sortType.value !== "comprehensive") {
      const loc = await getUserLocation();
      const params = {
        latitude: loc?.latitude,
        longitude: loc?.longitude,
      };
      if (sortType.value === "distance_asc") {
        await eventStore.fetchNearbyEvents(params);
      } else {
        await eventStore.fetchDistantEvents(params);
      }
    } else {
      await eventStore.fetchEventList(typeValue !== null ? { type: typeValue } : {});
    }
  } finally {
    isRefreshing.value = false;
  }
};

onShow(async () => {
  await getUserLocation();
  await fetchActivities();
});

onHide(() => {
  searchValue.value = "";
});

const handleCategoryChange = (index) => {
  activeCategory.value = index;
  fetchActivities();
};

const onRefresh = () => {
  isRefreshing.value = true;
  fetchActivities();
};

const goToDetail = (id) =>
  uni.navigateTo({ url: `/pages/activity-detail/activity-detail?id=${id}&from=home` });

const handleJoin = async (id) => {
  const authed = await checkAuth();
  if (!authed) return;

  await eventStore.joinEvent(id);
  uni.showToast({ title: "已申请" });
};

const handleRetryLocation = () =>
  uni.chooseLocation({
    success: (res) => {
      userLocation.value = { latitude: res.latitude, longitude: res.longitude };
      fetchActivities();
    },
  });

const handleActivityScroll = throttle(() => {}, 100);
</script>

<style scoped>
.home-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f8f8f8;
  box-sizing: border-box;
}

.search-category-section {
  position: relative;
  background-color: #ffffff;
  padding: 20rpx 32rpx 10rpx;
  box-shadow: 0 2rpx 15rpx rgba(0, 0, 0, 0.08);
  z-index: 100;
  display: flex;
  flex-direction: column;
}

.search-bar {
  display: flex;
  align-items: center;
  background-color: #f3f3f5;
  border-radius: 44rpx;
  padding: 0 28rpx;
  height: 88rpx;
}
.search-input {
  flex: 1;
  height: 100%;
  font-size: 28rpx;
}

.icon-image {
  width: 36rpx;
  height: 36rpx;
  flex-shrink: 0;
}

.category-scroll {
  white-space: nowrap;
  padding: 24rpx 0;
  margin-top: 10rpx;
  width: 100%;
}
.category-list {
  display: flex;
  align-items: center;
}
.category-item {
  padding: 12rpx 36rpx;
  background-color: #f3f3f5;
  border-radius: 32rpx;
  margin-right: 20rpx;
  font-size: 28rpx;
  color: #666;
  flex-shrink: 0;
}
.category-item.active {
  background-color: #007aff;
  color: #fff;
}
.comprehensive-sort-btn {
  display: flex;
  align-items: center;
  font-size: 28rpx;
  margin-right: 30rpx;
  flex-shrink: 0;
}
.sort-icon {
  width: 0;
  height: 0;
  margin-left: 10rpx;
  border-left: 8rpx solid transparent;
  border-right: 8rpx solid transparent;
  border-top: 10rpx solid #999;
}
.sort-icon.rotated {
  transform: rotate(180deg);
}

.dropdown-mask {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(0, 0, 0, 0.3);
  z-index: 90;
}
.dropdown-menu {
  position: absolute;
  top: 100%;
  left: 32rpx;
  right: 32rpx;
  background: #fff;
  border-radius: 16rpx;
  box-shadow: 0 10rpx 40rpx rgba(0, 0, 0, 0.15);
  z-index: 110;
  overflow: hidden;
}
.dropdown-item {
  padding: 32rpx;
  text-align: center;
  border-bottom: 1rpx solid #f0f0f0;
  font-size: 30rpx;
  color: #333;
}
.dropdown-item:active {
  background-color: #f9f9f9;
}

.cancel-item {
  border-top: 12rpx solid #f3f3f5;
  color: #999;
  border-bottom: none;
}

.activity-list {
  flex: 1;
  min-height: 0;
}
.list-content {
  padding: 20rpx 32rpx;
}

.status-state {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 40rpx 0;
}
.loading-text, .empty-text {
  font-size: 28rpx;
  color: #999;
}

.safe-area-bottom {
  height: calc(env(safe-area-inset-bottom) + 120rpx);
  width: 100%;
}
</style>