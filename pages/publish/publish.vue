<template>
  <view class="publish-container">
    <CustomNavBar title="发布活动" />

    <scroll-view scroll-y class="form-scroll">
      <view class="form-content">
        <!-- 1. 活动类型 -->
        <view class="form-item">
          <text class="label">活动类型</text>
          <view class="type-grid">
            <view
              v-for="item in activityTypes"
              :key="item.id"
              :class="['type-card', form.type === item.id ? 'active' : '']"
              @click="form.type = item.id"
            >
              <image class="type-icon" :src="item.icon" mode="aspectFit" />
              <text class="type-label">{{ item.label }}</text>
            </view>
          </view>
        </view>

        <!-- 2. 活动标题 -->
        <view class="form-item">
          <text class="label">活动标题</text>
          <input
            type="text"
            v-model="form.title"
            placeholder="例如：想打羽毛球缺1人..."
            class="input-box"
            placeholder-class="placeholder"
          />
        </view>

        <!-- 3. 活动地点 -->
        <view class="form-item">
          <text class="label">活动地点</text>
          <view class="input-box" @click="chooseLocation">
            <image class="mini-icon" src="/static/location.png" mode="aspectFit" />
            <text :class="['picker-text', form.location ? '' : 'placeholder']">
              {{ form.location || "点击选择地点" }}
            </text>
          </view>
        </view>

       <!-- 4. 日期与时间 -->
	   <view class="datetime-row">
		 <!-- 左侧：日期药丸 -->
		 <view class="flex-1">
		   <text class="label">日期</text>
		   <view class="pill-selector" @click="openDatePicker">
			 <image class="mini-icon" src="/static/calendar.png" mode="aspectFit" />
			 <!-- 这里会根据 date 变量渲染，例如：2026-03-20 -->
			 <text :class="['picker-text', date ? '' : 'placeholder']">
			   {{ date || "选择日期" }}
			 </text>
		   </view>
		 </view>

		 <!-- 右侧：时间药丸 -->
		 <view class="flex-1">
		   <text class="label">时间</text>
		   <view class="pill-selector" @click="openTimePicker">
			 <image class="mini-icon" src="/static/clock.png" mode="aspectFit" />
			 <!-- 这里会根据 time 变量渲染，例如：10:32 -->
			 <text :class="['picker-text', time ? '' : 'placeholder']">
			   {{ time || "选择时间" }}
			 </text>
		   </view>
		 </view>
	   </view>


        <!-- 5. 最大参与人数 -->
        <view class="form-item">
          <text class="label">最大参与人数</text>
          <view class="stepper">
            <view class="step-btn" @click="updateParticipants(-1)">-</view>
            <text class="step-value">{{ form.maxPeople }}</text>
            <view class="step-btn" @click="updateParticipants(1)">+</view>
          </view>
        </view>

        <!-- 6. 活动描述 -->
        <view class="form-item">
          <text class="label">活动描述</text>
          <textarea
            v-model="form.description"
            placeholder="希望找到小伙伴..."
            class="textarea-box"
            placeholder-class="placeholder"
          />
        </view>

        <!-- 按钮 -->
        <view class="btn-group">
          <view class="btn-primary" @click="submit">立即发布</view>
        </view>
      </view>
    </scroll-view>
	
	<!-- 日期选择弹出层 -->
	    <uni-popup ref="datePopup" type="bottom" background-color="#fff">
	      <view class="picker-wrapper">
	        <l-date-time-picker 
	          title="选择日期"
	          :mode="1|2|4" 
	          confirm-btn="确认"
	          cancel-btn="取消"
	          @confirm="onDateConfirm"
	          @cancel="closePopups"
	        />
	      </view>
	    </uni-popup>
	
	 <!-- 日期选择弹出层 -->
	<uni-popup ref="datePopup" type="bottom" background-color="#fff">
	  <view class="picker-wrapper">
		<l-date-time-picker 
		  title="选择日期"
		  :mode="1|2|4" 
		  format="YYYY-MM-DD" 
		  confirm-btn="确认"
		  cancel-btn="取消"
		  @confirm="onDateConfirm"
		  @cancel="closePopups"
		/>
	  </view>
	</uni-popup>

	<!-- 时间选择弹出层 -->
	<uni-popup ref="timePopup" type="bottom" background-color="#fff">
	  <view class="picker-wrapper">
		<l-date-time-picker 
		  title="选择时间"
		  :mode="8|16"
		  format="HH:mm" 
		  confirm-btn="确认"
		  cancel-btn="取消"
		  @confirm="onTimeConfirm"
		  @cancel="closePopups"
		/>
	  </view>
	</uni-popup>
  </view>
</template>

<script setup>
import { ref, reactive } from "vue";
import { onLoad, onUnload } from "@dcloudio/uni-app";
import { useEventStore } from "@/store/eventStore";
import { checkAuth } from "@/utils/auth.js";

const eventStore = useEventStore();
const date = ref(""); // 格式: YYYY-MM-DD
const time = ref(""); // 格式: HH:mm
const datePopup = ref(null);
const timePopup = ref(null);

const form = reactive({
  type: 1,
  title: "",
  description: "",
  location: "",
  eventTime: "",
  maxPeople: 3,
  eventTime: "",
});

const activityTypes = [
  { id: 1, icon: "/static/dumbbell.png", label: "运动健身" },
  { id: 2, icon: "/static/food.png", label: "约饭" },
  { id: 3, icon: "/static/book.png", label: "学习" },
  { id: 4, icon: "/static/game.png", label: "游戏" },
  { id: 5, icon: "/static/car.png", label: "出行" },
  { id: 0, icon: "/static/more.png", label: "其他" },
];

onLoad(async () => {
  await checkAuth({
    onCancel: () => uni.switchTab({ url: "/pages/home/home" }),
  });
});

// const chooseLocation = () => {
//   uni.chooseLocation({
//     success: (res) => {
//       form.location = res.name;
//       form.latitude = res.latitude;
//       form.longitude = res.longitude;
//     },
//   });
// };


const resetForm = () => {
  // 1. 重置 ref 变量
  date.value = "";
  time.value = "";
  
  // 2. 重置 reactive 表单对象
  // 使用 Object.assign 可以保持响应式引用的同时批量重置属性
  Object.assign(form, {
    type: 1,
    title: "",
    description: "",
    location: "",
    eventTime: "",
    maxPeople: 3,
    latitude: undefined, // 如果你有经纬度的话
    longitude: undefined
  });
  
  // console.log("页面已关闭，表单数据已清空");
};
const chooseLocation = () => {
  uni.chooseLocation({
    success: (res) => {
      const fuzzyNames = ["地图位置", "地图上的位置", "所在位置", "未知位置", "当前位置"];
      const isFuzzy = !res.name || fuzzyNames.includes(res.name) || /^\d+\.\d+/.test(res.name);

      if (isFuzzy) {
        form.location = simplifyAddress(res.address);
      } else {
        form.location = res.name;
      }

      form.latitude = res.latitude;
      form.longitude = res.longitude;
      
      // console.log('最终保存的地点:', form.location);
    },
    fail: (err) => {
      console.log('用户取消了选择', err);
    }
  });
};

const simplifyAddress = (address) => {
  if (!address) return "未知位置";
  const simplified = address.replace(/.*?(省|市|自治区|特别行政区|区|县|镇)/, "").trim();
  

  return simplified || address;
};

// 核心回调：处理日期
const onDateConfirm = (val) => {
  // val 受 format="YYYY-MM-DD" 控制，此时为 "2026-03-20"
  date.value = val; 
  console.log(date.value)
  updateCombinedTime();
  datePopup.value.close();
};

// 核心回调：处理时间
const onTimeConfirm = (val) => {
  // val 受 format="HH:mm" 控制，此时为 "10:32"
  time.value = val;
  console.log(time.value)
  updateCombinedTime();
  timePopup.value.close();
};

// 合并数据：将 "2026-03-20" 和 "10:32" 合并为后端需要的标准 ISO 格式
const updateCombinedTime = () => {
  if (date.value && time.value) {
    // 拼接成：2026-03-20T10:32:00
    form.eventTime = `${date.value}T${time.value}:00`;
    // console.log("提交给后端的完整时间:", form.eventTime);
  }
};

// --- 弹窗控制方法 ---

const openDatePicker = () => {
  datePopup.value.open();
};

const openTimePicker = () => {
  timePopup.value.open();
};

const closePopups = () => {
  datePopup.value.close();
  timePopup.value.close();
};

const updateParticipants = (delta) => {
  const newVal = form.maxPeople + delta;
  if (newVal >= 1 && newVal <= 20) form.maxPeople = newVal;
};

const submit = async () => {
  const authed = await checkAuth();
  if (!authed) return;

  if (!form.title || !form.location || !form.eventTime) {
    uni.showToast({ title: "请填写完整必填项", icon: "none" });
    return;
  }
  uni.showLoading({ title: "发布中..." });
  try {
    await eventStore.createEvent(form);
    uni.hideLoading();
    uni.showToast({ title: "发布成功", icon: "success" });
	resetForm()
    setTimeout(() => uni.switchTab({ url: "/pages/home/home" }), 1500);
  } catch (err) {
    uni.hideLoading();
    uni.showToast({ title: "发布失败", icon: "none" });
  }
};
</script>

<style scoped>
.publish-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f8f9fb;
}

.form-scroll {
  flex: 1;
  overflow: hidden;
}

.form-content {
  padding: 30rpx 40rpx;
  padding-bottom: 100rpx;
}

.form-item {
  margin-bottom: 40rpx;
}

.label {
  font-size: 28rpx;
  color: #333;
  margin-bottom: 16rpx;
  display: block;
  font-weight: bold;
}

.datetime-row {
  display: flex;
  gap: 20rpx;
  margin-bottom: 40rpx;
}

.flex-1 {
  flex: 1;
}

/* 药丸样式 */
.pill-selector {
  background-color: #ffffff;
  border: 1rpx solid #eef0f2;
  border-radius: 60rpx;
  height: 88rpx;
  display: flex;
  align-items: center;
  padding: 0 30rpx;
  box-sizing: border-box;
}
.pill-selector:active {
  background-color: #f5f5f5;
}

/* 弹出层内的包装，确保圆角和背景 */
.picker-wrapper {
  background-color: #fff;
  border-top-left-radius: 30rpx;
  border-top-right-radius: 30rpx;
  padding-bottom: safe-area-inset-bottom; /* 适配 iPhone 底部安全区 */
}

.pill-selector:active {
  background-color: #f0f0f0; /* 点击反馈 */
}

.input-box {
  background: #fff;
  border: 1rpx solid #eef0f2;
  border-radius: 20rpx;
  height: 88rpx;
  padding: 0 24rpx;
  display: flex;
  align-items: center;
  width: 100%;
  box-sizing: border-box;
}

.mini-icon {
  width: 32rpx;
  height: 32rpx;
  margin-right: 12rpx;
  flex-shrink: 0;
}

.picker-text {
  font-size: 26rpx;
  color: #333;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.placeholder {
  color: #ccc;
}

.type-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16rpx;
}

.type-card {
  background: #fff;
  border: 1rpx solid #f0f0f0;
  border-radius: 20rpx;
  padding: 24rpx 10rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  transition: all 0.2s;
}

.type-card.active {
  border-color: #007aff;
  background-color: #f0f7ff;
}

.type-icon {
  width: 56rpx;
  height: 56rpx;
  margin-bottom: 12rpx;
}

.type-label {
  font-size: 24rpx;
  color: #666;
}

.stepper {
  display: flex;
  align-items: center;
  background: #fff;
  border-radius: 20rpx;
  width: fit-content;
  border: 1rpx solid #eee;
  overflow: hidden;
}

.step-btn {
  width: 80rpx;
  height: 80rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40rpx;
  color: #007aff;
}

.step-btn:active {
  background-color: #f5f5f5;
}

.step-value {
  width: 80rpx;
  text-align: center;
  font-weight: bold;
  border-left: 1rpx solid #eee;
  border-right: 1rpx solid #eee;
}

.textarea-box {
  width: 100%;
  height: 200rpx;
  background: #fff;
  border: 1rpx solid #eef0f2;
  border-radius: 20rpx;
  padding: 24rpx;
  box-sizing: border-box;
  font-size: 28rpx;
}

.btn-group {
  margin-top: 40rpx;
  padding-bottom: 60rpx;
}

.btn-primary {
  background: #007aff;
  color: #fff;
  height: 90rpx;
  border-radius: 45rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  box-shadow: 0 10rpx 20rpx rgba(0, 122, 255, 0.2);
}

.btn-primary:active {
  opacity: 0.8;
}
</style>