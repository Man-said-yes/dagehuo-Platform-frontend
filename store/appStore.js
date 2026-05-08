import { defineStore } from 'pinia';

export const useAppStore = defineStore('app', {
  state: () => ({
    systemInfo: {},
    menuButtonInfo: {},
    navBarHeight: 0,
  }),
  actions: {
    setSystemInfo() {
      try {
        const info = uni.getSystemInfoSync();
        this.systemInfo = info;

        // #ifdef MP-WEIXIN
        const menuButtonInfo = uni.getMenuButtonBoundingClientRect();
        this.menuButtonInfo = menuButtonInfo;
        this.navBarHeight = info.statusBarHeight + menuButtonInfo.height + (menuButtonInfo.top - info.statusBarHeight) * 2;
        // #endif

        // #ifndef MP-WEIXIN
        this.menuButtonInfo = {
          width: 87,
          height: 32,
          top: info.statusBarHeight + 4,
          right: info.screenWidth - 7,
        };
        this.navBarHeight = info.statusBarHeight + 44;
        // #endif
      } catch (e) {
        console.error('获取系统信息失败', e);
      }
    },
  },
});
