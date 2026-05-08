<template>
  <view class="agreement-container">
    <!-- 自定义导航栏 -->
    <CustomNavBar title="" />

    <scroll-view scroll-y class="content">
      <view class="agreement-content">
        <h1 class="title">搭个伙用户协议</h1>
        
        <section class="section">
          <h2 class="section-title">一、协议的接受</h2>
          <p class="paragraph">欢迎使用搭个伙小程序（以下简称"本平台"）。本协议是您与本平台之间关于使用本平台服务所达成的协议。请您务必审慎阅读、充分理解本协议各条款内容，特别是涉及限制或免除责任的条款、法律适用和争议解决条款。如您不同意本协议的任何内容，您应立即停止使用本平台服务。</p>
        </section>

        <section class="section">
          <h2 class="section-title">二、身份认证</h2>
          <p class="paragraph">1. 您在使用本平台服务前，必须使用真实、有效的学号进行身份绑定，确保提供的个人信息真实、准确、完整。</p>
          <p class="paragraph">2. 严禁冒用他人身份信息注册或使用本平台服务，否则本平台有权立即终止为您提供服务，并保留追究法律责任的权利。</p>
          <p class="paragraph">3. 您应妥善保管您的账号和密码，对使用您账号进行的所有操作负全部责任。</p>
        </section>

        <section class="section">
          <h2 class="section-title">三、组队规范</h2>
          <p class="paragraph">1. 用户在本平台发布的活动必须真实、合法，严禁发布违规、虚假或欺诈性的社交信息。</p>
          <p class="paragraph">2. 活动内容不得违反法律法规、社会公德，不得侵犯他人合法权益，不得包含淫秽、暴力、恐怖等不良信息。</p>
          <p class="paragraph">3. 本平台有权对发布的活动内容进行审核，对违规内容有权予以删除或下架。</p>
        </section>

        <section class="section">
          <h2 class="section-title">四、信誉分体系</h2>
          <p class="paragraph">1. 本平台建立了完善的信誉分体系，用于评估用户的守约行为。</p>
          <p class="paragraph">2. 守约率与信誉分直接关联，用户按时参加活动将提高信誉分，"鸽子（爽约）"行为将导致信誉分降低。</p>
          <p class="paragraph">3. 信誉分过低的用户可能会被限制使用部分功能，严重者将被封号处理。</p>
          <p class="paragraph">4. 用户应珍惜个人信誉，积极维护良好的平台生态。</p>
        </section>

        <section class="section">
          <h2 class="section-title">五、行为责任</h2>
          <p class="paragraph">1. 用户通过本平台线下见面组队的风险由用户自行承担，本平台仅提供信息撮合服务。</p>
          <p class="paragraph">2. 用户应遵守法律法规和社会公德，文明交流，不得从事违法或违背公序良俗的行为。</p>
          <p class="paragraph">3. 本平台提供举报机制，用户发现违规行为可及时向平台举报，平台将及时处理。</p>
          <p class="paragraph">4. 用户因违反本协议或法律法规给他人造成损失的，应自行承担全部责任。</p>
        </section>

        <section class="section">
          <h2 class="section-title">六、服务变更与终止</h2>
          <p class="paragraph">1. 本平台有权根据业务发展需要调整服务内容或方式，无需提前通知用户。</p>
          <p class="paragraph">2. 如用户违反本协议或法律法规，本平台有权终止为用户提供服务。</p>
          <p class="paragraph">3. 用户可随时申请注销账号，注销后本平台将删除用户相关信息。</p>
        </section>

        <section class="section">
          <h2 class="section-title">七、免责声明</h2>
          <p class="paragraph">1. 本平台不对用户之间因线下活动产生的纠纷承担任何责任。</p>
          <p class="paragraph">2. 本平台不保证服务的不间断性和无错误性，因网络故障、系统维护等原因导致服务中断的，本平台不承担责任。</p>
          <p class="paragraph">3. 本平台对因不可抗力、政府行为等非平台原因导致的服务异常不承担责任。</p>
        </section>

        <section class="section">
          <h2 class="section-title">八、协议修改</h2>
          <p class="paragraph">1. 本平台有权根据法律法规变化或业务发展需要修改本协议，修改后的协议将在平台公示。</p>
          <p class="paragraph">2. 如您继续使用本平台服务，视为您接受修改后的协议。</p>
        </section>

        <section class="section">
          <h2 class="section-title">九、法律适用与争议解决</h2>
          <p class="paragraph">1. 本协议的订立、执行、解释及争议的解决均适用中华人民共和国法律。</p>
          <p class="paragraph">2. 如双方发生争议，应首先通过友好协商解决；协商不成的，任何一方均有权向有管辖权的人民法院提起诉讼。</p>
        </section>

        <section class="section">
          <h2 class="section-title">十、其他条款</h2>
          <p class="paragraph">1. 本协议构成双方之间关于使用本平台服务的完整协议，取代之前的所有口头或书面协议。</p>
          <p class="paragraph">2. 如本协议的任何条款被认定为无效或不可执行，不影响其他条款的效力。</p>
          <p class="paragraph">3. 本平台保留对本协议的最终解释权。</p>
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
.agreement-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #ffffff;
   
}

.content {
  flex: 1;
}

.agreement-content {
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