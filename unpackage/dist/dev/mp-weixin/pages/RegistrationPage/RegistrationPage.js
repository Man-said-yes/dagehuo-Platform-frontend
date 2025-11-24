"use strict";
const common_vendor = require("../../common/vendor.js");
const common_assets = require("../../common/assets.js");
const _sfc_main = {
  __name: "RegistrationPage",
  setup(__props) {
    const showAlert = function() {
      common_vendor.index.showModal({
        content: "是否允许获取用户信息",
        success: (res) => {
          if (res.confirm) {
            common_vendor.index.login({
              success: (data) => {
                common_vendor.index.__f__("log", "at pages/RegistrationPage/RegistrationPage.vue:35", data);
              }
            });
          }
        }
      });
    };
    return (_ctx, _cache) => {
      return {
        a: common_assets._imports_0,
        b: common_vendor.o(showAlert)
      };
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-0f6037f0"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/RegistrationPage/RegistrationPage.js.map
