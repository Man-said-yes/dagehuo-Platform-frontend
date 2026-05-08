/**
 * 登录认证相关工具函数
 * 用于页面级别的登录拦截和权限检查
 */

/**
 * 检查用户是否已登录
 * @returns {boolean} 是否已登录
 */
export const isLoggedIn = () => {
  const token = uni.getStorageSync("token");
  return !!token;
};

/**
 * 获取本地存储的 Token
 * @returns {string} Token 字符串
 */
export const getToken = () => {
  return uni.getStorageSync("token") || "";
};

/**
 * 检查登录状态，未登录时显示提示并跳转
 * @param {Object} options - 配置选项
 * @param {boolean} options.showModal - 是否显示确认弹窗，默认为 true
 * @param {string} options.title - 弹窗标题
 * @param {string} options.content - 弹窗内容
 * @param {string} options.confirmText - 确认按钮文字
 * @param {string} options.cancelText - 取消按钮文字
 * @param {Function} options.onConfirm - 点击确认后的回调
 * @param {Function} options.onCancel - 点击取消后的回调
 * @returns {Promise<boolean>} 是否已登录
 */
export const checkAuth = (options = {}) => {
  const {
    showModal = true,
    title = "提示",
    content = "登录后即可使用完整功能，是否立即登录？",
    confirmText = "去登录",
    cancelText = "取消",
    onConfirm,
    onCancel,
  } = options;

  return new Promise((resolve) => {
    if (isLoggedIn()) {
      resolve(true);
      return;
    }

    if (showModal) {
      uni.showModal({
        title,
        content,
        confirmText,
        cancelText,
        success: (res) => {
          if (res.confirm) {
            // 跳转到登录页（我的页面）
            uni.switchTab({
              url: "/pages/profile/profile",
            });
            if (typeof onConfirm === "function") {
              onConfirm();
            }
          } else {
            if (typeof onCancel === "function") {
              onCancel();
            }
          }
          resolve(false);
        },
      });
    } else {
      // 不显示弹窗，直接跳转
      uni.switchTab({
        url: "/pages/profile/profile",
      });
      resolve(false);
    }
  });
};

/**
 * 页面级别的登录拦截 mixin
 * 可在页面的 onLoad 或 onShow 中使用
 *
 * 使用示例：
 * onLoad() {
 *   authMixin.onLoad.call(this);
 * }
 */
export const authMixin = {
  onLoad() {
    if (!isLoggedIn()) {
      checkAuth({
        onCancel: () => {
          // 用户取消登录，返回上一页或首页
          const pages = getCurrentPages();
          if (pages.length > 1) {
            uni.navigateBack();
          } else {
            uni.switchTab({ url: "/pages/home/home" });
          }
        },
      });
    }
  },

  onShow() {
    // 可在 onShow 中再次检查登录状态
    // 适用于需要实时验证登录状态的页面
  },
};

/**
 * 需要登录才能访问的页面路径列表
 * 用于全局路由拦截（如有需要）
 */
export const AUTH_REQUIRED_PAGES = [
  "/pages/activity-records/activity-records",
  "/pages/credit-evaluation/credit-evaluation",
  "/pages/credit-history/credit-history",
  "/pages/settings/settings",
  "/pages/profile-edit/profile-edit",
  "/pages/publish/publish",
  "/pages/chat-room/chat-room",
  "/pages/group-manage/group-manage",
  "/pages/report/report",
];

/**
 * 检查当前页面是否需要登录
 * @returns {boolean} 是否需要登录
 */
export const isAuthRequiredPage = () => {
  const pages = getCurrentPages();
  if (pages.length === 0) return false;

  const currentPage = pages[pages.length - 1];
  const currentRoute = `/${currentPage.route}`;

  return AUTH_REQUIRED_PAGES.includes(currentRoute);
};

export default {
  isLoggedIn,
  getToken,
  checkAuth,
  authMixin,
  isAuthRequiredPage,
  AUTH_REQUIRED_PAGES,
};
