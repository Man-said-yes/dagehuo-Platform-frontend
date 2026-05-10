// const BASE_URL = "http://81.71.119.69:8080/api";
const BASE_URL = "https://jinejie.uno/api";
// const BASE_URL = "https://api.zyanghub.cn/api";

const request = (options) => {
  return new Promise((resolve, reject) => {
    const token = uni.getStorageSync("token");

    const header = {
      "Content-Type": "application/json",
      ...options.header,
    };

    if (token) {
      header.Authorization = `Bearer ${token}`;
    }

    const authRequired = options.needAuth !== false;

    uni.request({
      url: BASE_URL + options.url,
      method: options.method || "GET",
      data: options.data || {},
      header: header,
      success: (res) => {
        if (res.statusCode === 200) {
          const { code, data, msg } = res.data;
          if (code === 200) {
            resolve(data);
          } else if (code === 401) {
            if (authRequired) {
              uni.showModal({
                title: "提示",
                content: msg || "请先登录后再操作",
                confirmText: "去登录",
                cancelText: "取消",
                success: (modalRes) => {
                  if (modalRes.confirm) {
                    uni.removeStorageSync("token");
                    uni.removeStorageSync("userInfo");
                    uni.switchTab({ url: "/pages/profile/profile" });
                  }
                },
              });
            }
            reject(res.data);
          } else {
            uni.showToast({
              title: msg || "请求失败",
              icon: "none",
            });
            reject(res.data);
          }
        } else if (res.statusCode === 401) {
          if (authRequired) {
            uni.showModal({
              title: "登录已过期",
              content: "您的登录已过期，是否重新登录？",
              confirmText: "去登录",
              cancelText: "取消",
              success: (modalRes) => {
                if (modalRes.confirm) {
                  uni.removeStorageSync("token");
                  uni.removeStorageSync("userInfo");
                  uni.switchTab({ url: "/pages/profile/profile" });
                }
              },
            });
          }
          reject(res);
        } else {
          reject(res);
        }
      },
      fail: (err) => {
        if (authRequired) {
          uni.showToast({
            title: "网络连接失败",
            icon: "none",
          });
        }
        reject(err);
      },
    });
  });
};

export default {
  get: (url, data, header, needAuth = true) => request({ url, method: "GET", data, header, needAuth }),
  post: (url, data, header, needAuth = true) => request({ url, method: "POST", data, header, needAuth }),
  put: (url, data, header, needAuth = true) => request({ url, method: "PUT", data, header, needAuth }),
  delete: (url, data, header, needAuth = true) => request({ url, method: "DELETE", data, header, needAuth }),
};
