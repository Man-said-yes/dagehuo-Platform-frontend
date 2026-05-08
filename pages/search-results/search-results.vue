<template>
  <view class="search-results-container">
    <!-- 自定义导航栏 -->
    <CustomNavBar title="" :showBack="true" />

    <!-- 搜索头部 -->
    <view class="search-header">
      <view class="search-bar">
        <image
          class="icon-image"
          src="/static/search.png"
          mode="aspectFit"
        ></image>
        <input
          type="text"
          v-model="searchKeyword"
          placeholder="搜索活动/地点/关键词"
          class="search-input"
          placeholder-class="search-placeholder"
          @confirm="handleSearch"
        />
        <view class="search-btn" @click="handleSearch">
          <text>搜索</text>
        </view>
      </view>

      <!-- 搜索模式标签 -->
      <!-- <view class="mode-tag" :class="searchMode">
        <text>{{ searchMode === "ai" ? "AI智能搜索" : "普通搜索" }}</text>
      </view> -->
    </view>

    <!-- 活动列表 -->
    <scroll-view
      scroll-y
      class="activity-list"
      @refresherrefresh="onRefresh"
      :refresher-enabled="true"
      :refresher-triggered="isRefreshing"
    >
      <view class="list-content">
        <ActivityCard
          v-for="activity in activities"
          :key="activity.id"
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
          :creator="{
            name: activity.creatorNickname || '匿名',
            avatar: activity.creatorAvatar || defaultAvatar,
            highCredit: activity.creatorHighCredit === 1,
          }"
          :creatorInfo="activity.creatorInfo"
          :status="activity.status"
          @click="goToDetail"
          @join="handleJoin"
        />

        <!-- 加载中状态 -->
        <view v-if="isLoading" class="loading-state">
          <text class="loading-text">加载中...</text>
        </view>

        <!-- 空状态 -->
        <view
          v-else-if="activities.length === 0 && !isLoading"
          class="empty-state"
        >
          <image
            class="empty-icon"
            src="/static/empty.png"
            mode="aspectFit"
          ></image>
          <text class="empty-text">暂无相关活动</text>
        </view>
      </view>
      <view class="pb-safe"></view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { onLoad } from "@dcloudio/uni-app";
import ActivityCard from "@/components/ActivityCard.vue";
import { searchEvents, aiSearchEvents, joinEvent } from "@/api/event";
import { useEventStore } from "@/store/eventStore";

const activities = ref([]);
const isLoading = ref(false);
const isRefreshing = ref(false);
const searchKeyword = ref("");
const userLocation = ref({})
const searchMode = ref("standard"); // 'standard' | 'ai'
const defaultAvatar = "/static/default-avatar";
const eventStore = useEventStore();

onLoad((options) => {
  if (options.keyword) {
    searchKeyword.value = decodeURIComponent(options.keyword);
  }
  if (options.mode) {
    searchMode.value = options.mode;
  }
  handleSearch();
  getUserLocation();
});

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
		// console.log(userLocation.value)
        resolve(userLocation.value);
      },
      fail: () => {
        console.warn("获取定位失败");
        resolve(null);
      },
    });
  });
};

const handleSearch = async () => {
  if (!searchKeyword.value.trim()) {
    return;
  }

  isLoading.value = true;
  try {
    let res;
	let list = [];
    if (searchMode.value === "ai") {
       const location = await new Promise((resolve, reject) => {
             uni.getLocation({
               type: "gcj02",
               success: resolve,
               fail: reject,
             });
           });
     
           
           res = await aiSearchEvents({ 
             query: searchKeyword.value,
             longitude: location.longitude,
             latitude: location.latitude 
           });
			console.log(list)
			list = res.recommendedActivities
    } else {
      res = await searchEvents({ keyword: searchKeyword.value });
	  list = res
	  // console.log(list)
    }
	// console.log(res)
	// console.log(list)
    activities.value = await eventStore.fetchAndMergeUserInfo(list);
	// console.log(activities.value)
  } catch (err) {
    console.error("Search failed:", err);
    uni.showToast({ title: "搜索失败", icon: "none" });
    activities.value = [];
  } finally {
    isLoading.value = false;
  }
};

const onRefresh = () => {
  isRefreshing.value = true;
  handleSearch().finally(() => {
    isRefreshing.value = false;
  });
};

const goToDetail = (id) => {
  uni.navigateTo({
    url: `/pages/activity-detail/activity-detail?id=${id}&from=home`,
  });
};

const handleJoin = async (id) => {
  try {
    uni.showLoading({ title: "申请中..." });
    await joinEvent(id);
    uni.hideLoading();
    uni.showToast({ title: "申请已发送", icon: "success" });
    onRefresh(); // 刷新列表
  } catch (err) {
    uni.hideLoading();
    console.error("Join event failed:", err);
    uni.showToast({ title: "申请失败", icon: "none" });
  }
};
</script>

<style scoped>
.search-results-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f8f8f8;

}

.search-header {
  background-color: #ffffff;
  padding: 32rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);
}

.search-bar {
  display: flex;
  align-items: center;
  background-color: #f3f3f5;
  border-radius: 44rpx;
  padding: 0 24rpx;
  height: 88rpx;
  margin-bottom: 16rpx;
}

.icon-image {
  width: 40rpx;
  height: 40rpx;
  vertical-align: middle;
  margin-right: 20rpx;
}

.search-input {
  flex: 1;
  height: 100%;
  font-size: 28rpx;
}

.search-placeholder {
  color: #999999;
}

.search-btn {
  background-color: #007aff;
  color: #ffffff;
  font-size: 28rpx;
  padding: 12rpx 32rpx;
  border-radius: 32rpx;
  font-weight: 600;
}

.mode-tag {
  display: inline-flex;
  align-items: center;
  padding: 8rpx 24rpx;
  border-radius: 20rpx;
  font-size: 24rpx;
  font-weight: 600;
}

.mode-tag.standard {
  background-color: #f3f3f5;
  color: #666666;
}

.mode-tag.ai {
  background-color: #e3f2fd;
  color: #007aff;
}

.activity-list {
  flex: 1;
}

.list-content {
  padding: 32rpx;
}

.empty-state {
  padding-top: 200rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24rpx;
}

.empty-icon {
  width: 200rpx;
  height: 200rpx;
  opacity: 0.5;
}

.empty-text {
  font-size: 28rpx;
  color: #999999;
}

.loading-state {
  padding-top: 200rpx;
  display: flex;
  justify-content: center;
}

.loading-text {
  font-size: 28rpx;
  color: #007aff;
}
</style>
