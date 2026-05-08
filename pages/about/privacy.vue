<template>
  <view class="privacy-container">
    <!-- 自定义导航栏 -->
    <CustomNavBar title="" />

    <scroll-view scroll-y class="content">
      <view class="privacy-content">
        <h1 class="title">搭个伙隐私政策</h1>
        
        <section class="section">
          <h2 class="section-title">一、隐私政策的适用范围</h2>
          <p class="paragraph">本隐私政策适用于搭个伙小程序（以下简称"本平台"）提供的所有服务。本政策说明了本平台如何收集、使用、存储和保护您的个人信息，以及您享有的权利。</p>
        </section>

        <section class="section">
          <h2 class="section-title">二、位置信息获取</h2>
          <p class="paragraph">1. 为了向您推荐附近的活动，本平台会通过微信小程序的 getFuzzyLocation API 获取您的模糊位置信息。</p>
          <p class="paragraph">2. 当您发布活动时，本平台会通过 chooseLocation API 获取您的精确位置信息，用于活动地点的设置。</p>
          <p class="paragraph">3. 您可以在微信小程序设置中控制位置信息的授权，拒绝授权将影响相关功能的使用。</p>
        </section>

        <section class="section">
          <h2 class="section-title">三、个人信息收集</h2>
          <p class="paragraph">1. 基础信息：包括您的头像、昵称、性别、地区等微信公开信息。</p>
          <p class="paragraph">2. 身份信息：为了进行校园身份核验，本平台会收集您的学号信息。</p>
          <p class="paragraph">3. 联系方式：为了确保活动安全和及时联系，本平台会收集您的手机号码。</p>
          <p class="paragraph">4. 活动信息：包括您发布或参与的活动信息、活动时间、地点等。</p>
          <p class="paragraph">5. 使用信息：包括您的登录记录、浏览历史、操作行为等。</p>
        </section>

        <section class="section">
          <h2 class="section-title">四、数据存储</h2>
          <p class="paragraph">1. 图片存储：您上传的头像、活动图片等文件存储在阿里云 OSS 云存储服务中。</p>
          <p class="paragraph">2. 数据传输：所有数据传输采用加密方式，确保数据安全。</p>
          <p class="paragraph">3. 存储期限：您的个人信息将在您使用本平台期间及必要的合理期限内保存。</p>
          <p class="paragraph">4. 数据安全：本平台采取多种安全措施保护您的个人信息，防止信息泄露、丢失或被滥用。</p>
        </section>

        <section class="section">
          <h2 class="section-title">五、个人信息的使用</h2>
          <p class="paragraph">1. 提供服务：用于为您提供活动发布、参与、组队等核心服务。</p>
          <p class="paragraph">2. 个性化推荐：根据您的兴趣和位置信息，为您推荐相关活动。</p>
          <p class="paragraph">3. 安全保障：用于身份验证、防范欺诈行为、保护您的账号安全。</p>
          <p class="paragraph">4. 服务改进：根据您的使用情况，不断改进和优化本平台的服务。</p>
          <p class="paragraph">5. 合规要求：根据法律法规要求，配合相关部门进行信息查询。</p>
        </section>

        <section class="section">
          <h2 class="section-title">六、用户权利</h2>
          <p class="paragraph">1. 访问权：您有权访问您的个人信息，了解信息的使用情况。</p>
          <p class="paragraph">2. 更正权：如您发现个人信息有误，有权要求更正。</p>
          <p class="paragraph">3. 撤回授权：您可以在微信小程序设置中撤回对位置信息等权限的授权。</p>
          <p class="paragraph">4. 注销权：您有权申请注销账号，注销后本平台将删除您的个人信息。</p>
          <p class="paragraph">5. 投诉权：如您对个人信息处理有异议，可向本平台投诉。</p>
        </section>

        <section class="section">
          <h2 class="section-title">七、信息共享</h2>
          <p class="paragraph">1. 本平台不会向第三方共享您的个人信息，除非：</p>
          <p class="paragraph">   - 获得您的明确授权；</p>
          <p class="paragraph">   - 法律法规要求；</p>
          <p class="paragraph">   - 为了保护您或他人的合法权益；</p>
          <p class="paragraph">   - 与关联方共享，但会要求其遵守本隐私政策。</p>
        </section>

        <section class="section">
          <h2 class="section-title">八、未成年人保护</h2>
          <p class="paragraph">1. 本平台不向未成年人提供服务，如发现未成年人使用本平台，将立即删除其个人信息并终止服务。</p>
          <p class="paragraph">2. 如您是未成年人的监护人，发现未成年人使用本平台，请及时联系我们。</p>
        </section>

        <section class="section">
          <h2 class="section-title">九、隐私政策的更新</h2>
          <p class="paragraph">1. 本平台有权根据法律法规变化或业务发展需要更新本隐私政策。</p>
          <p class="paragraph">2. 更新后的隐私政策将在平台公示，您继续使用本平台服务视为接受更新后的政策。</p>
        </section>

        <section class="section">
          <h2 class="section-title">十、联系方式</h2>
          <p class="paragraph">如您对本隐私政策有任何疑问，可通过以下方式联系我们：</p>
          <p class="paragraph">- 平台客服：在小程序内联系客服</p>
          <p class="paragraph">- 邮箱：contact@dagehuo.com</p>
        </section>
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
import { onLoad } from "@dcloudio/uni-app";

onLoad(() => {
  // 页面加载逻辑
});
</script>

<style scoped>
.privacy-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #ffffff;
   
}

.content {
  flex: 1;
}

.privacy-content {
  padding: 40rpx 32rpx;
  line-height: 1.6;
}

.title {
  font-size: 36rpx;
  font-weight: 600;
  color: #333333;
  text-align: center;
  margin-bottom: 40rpx;
}

.section {
  margin-bottom: 40rpx;
}

.section-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #333333;
  margin-bottom: 20rpx;
}

.paragraph {
  font-size: 28rpx;
  color: #333333;
  margin-bottom: 16rpx;
  text-align: justify;
}
</style>