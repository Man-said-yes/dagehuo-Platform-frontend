<template>
  <view class="edit-container">
    <CustomNavBar title="" />

    <view class="content">
      <view class="avatar-section" @click="uploadAvatar">
        <image
          :src="form.avatar || defaultAvatar"
          class="avatar-lg"
          mode="aspectFill"
        />
        <view class="camera-icon">
          <image
            class="icon-image"
            src="/static/camera.png"
            mode="aspectFit"
          ></image>
        </view>
        <text class="avatar-tip">点击更换头像</text>
      </view>

      <view class="form-list card">
        <view class="form-item">
          <text class="label">昵称</text>
          <input
            v-model="form.nickname"
            placeholder="请输入昵称"
            class="input-box"
            placeholder-class="placeholder"
          />
        </view>

        <view class="form-item">
          <text class="label">性别</text>
          <picker
            :range="genderOptions"
            range-key="label"
            @change="onGenderChange"
            class="flex-1"
          >
            <view class="picker-box">
              <text :class="['picker-text', form.gender ? '' : 'placeholder']">
                {{ genderLabel || "选择性别" }}
              </text>
            </view>
          </picker>
        </view>

        <view class="form-item">
          <text class="label">手机号</text>
          <input
            v-model="form.phone"
            type="number"
            placeholder="请输入手机号"
            class="input-box"
            placeholder-class="placeholder"
          />
        </view>

        <view class="form-item last">
          <text class="label">学号</text>
          <text class="value disabled">{{ currentUser?.studentId || "未绑定" }}</text>
        </view>
      </view>

      <view class="save-btn" @click="handleSave">
        <text class="save-text">保存</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, reactive, computed } from "vue";
import { storeToRefs } from "pinia";
import { onLoad } from "@dcloudio/uni-app";
import { useUserStore } from "@/store/userStore";
import { checkAuth } from "@/utils/auth.js";

const userStore = useUserStore();
const { currentUser } = storeToRefs(userStore);

const defaultAvatar = "https://images.unsplash.com/photo-1633332755192-727a05c4013d?w=100&h=100&fit=crop";
const genderOptions = [
  { value: 0, label: "未知" },
  { value: 1, label: "男" },
  { value: 2, label: "女" },
];

const form = reactive({
  nickname: "",
  avatar: "",
  gender: 0,
  phone: "",
});

const genderLabel = computed(() => {
  const option = genderOptions.find((o) => o.value === form.gender);
  return option ? option.label : "";
});

onLoad(async () => {
  const isAuthed = await checkAuth({
    onCancel: () => {
      const pages = getCurrentPages();
      if (pages.length > 1) {
        uni.navigateBack();
      } else {
        uni.switchTab({ url: '/pages/home/home' });
      }
    },
  });
  if (!isAuthed) return;

  if (currentUser.value) {
    form.nickname = currentUser.value.nickname || "";
    form.avatar = currentUser.value.avatar || "";
    form.gender = currentUser.value.gender || 0;
    form.phone = currentUser.value.phone || "";
  }
});

const goBack = () => {
  uni.navigateBack();
};

const onGenderChange = (e) => {
  form.gender = genderOptions[e.detail.value].value;
};

const uploadAvatar = () => {
  uni.chooseImage({
    count: 1,
    success: (res) => {
      const tempFilePath = res.tempFilePaths[0];
      uni.showLoading({ title: "上传中..." });

      uni.uploadFile({
        url: "http://81.71.119.69:8080/api/user/avatar",
        filePath: tempFilePath,
        name: "file",
        header: { Authorization: "Bearer " + uni.getStorageSync("token") },
        success: (uploadRes) => {
          uni.hideLoading();
          console.log("后端返回原始数据:", uploadRes.data);
          console.log("HTTP 状态码:", uploadRes.statusCode);
          try {
            const data = JSON.parse(uploadRes.data);
            if (data.success || data.code === 200) {
              form.avatar = data.data.avatarUrl || data.data;
              uni.showToast({ title: "上传成功", icon: "success" });
            } else {
              uni.showToast({ title: data.msg || data.message || "上传失败", icon: "none" });
            }
          } catch (err) {
            console.error("JSON解析失败:", err);
            uni.showToast({ title: "返回数据格式错误", icon: "none" });
          }
        },
        fail: (err) => {
          uni.hideLoading();
          uni.showToast({ title: "上传失败", icon: "none" });
          console.error("Upload avatar failed:", err);
        },
      });
    },
  });
};

const handleSave = async () => {
  if (!form.nickname.trim()) {
    uni.showToast({ title: "昵称不能为空", icon: "none" });
    return;
  }

  uni.showLoading({ title: "保存中..." });
  try {
    const updateData = {
      nickname: form.nickname,
      gender: Number(form.gender),
      phone: form.phone,
      avatar: form.avatar,
    };

    await userStore.updateUserInfo(updateData);

    uni.hideLoading();
    uni.showToast({ title: "保存成功", icon: "success" });
    setTimeout(() => {
      uni.navigateBack();
    }, 1500);
  } catch (err) {
    uni.hideLoading();
    uni.showToast({ title: "保存失败", icon: "none" });
  }
};
</script>

<style scoped>
.edit-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f8f8f8;
}

.content {
  padding: 40rpx 32rpx;
}

.avatar-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 60rpx;
  position: relative;
}

.avatar-lg {
  width: 160rpx;
  height: 160rpx;
  border-radius: 80rpx;
  border: 4rpx solid #ffffff;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.1);
}

.camera-icon {
  position: absolute;
  bottom: 40rpx;
  right: calc(50% - 80rpx);
  width: 48rpx;
  height: 48rpx;
  background-color: #007aff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 4rpx solid #ffffff;
}

.avatar-tip {
  font-size: 24rpx;
  color: #999999;
  margin-top: 16rpx;
}

.card {
  background-color: #ffffff;
  border-radius: 32rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);
  overflow: hidden;
}

.form-item {
  display: flex;
  align-items: center;
  padding: 32rpx 40rpx;
  border-bottom: 2rpx solid #f5f5f5;
}

.form-item.last {
  border-bottom: none;
}

.label {
  width: 160rpx;
  font-size: 30rpx;
  color: #333333;
}

.input-box {
  flex: 1;
  font-size: 30rpx;
  color: #333333;
}

.value {
  flex: 1;
  font-size: 30rpx;
  color: #333333;
}

.value.disabled {
  color: #999999;
}

.picker-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.picker-text {
  font-size: 30rpx;
  color: #333333;
}

.placeholder {
  color: #cccccc;
}

.icon-image {
  width: 40rpx;
  height: 40rpx;
  vertical-align: middle;
}

.save-btn {
  width: 100%;
  height: 96rpx;
  background-color: #007aff;
  border-radius: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 40rpx;
}

.save-text {
  font-size: 32rpx;
  color: #ffffff;
  font-weight: 600;
}
</style>
