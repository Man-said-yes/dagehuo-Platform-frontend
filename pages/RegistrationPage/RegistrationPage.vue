<template>
	<view class="page">
		<view class="container">
			<image src="/static/logo.png" mode="aspectFit" class="logo"></image>
			
			<view class="welcomeText">欢迎登录</view>
			
			<button class="login wechatLogin" @click="showAlert">微信一键登录</button>
			
			<button class="login passwordLogin">账号密码登录</button>
		</view>
		
		<view class="agreement">
		      <checkbox class="checkbox"/>
		      <text class="agreementText">
		        点击阅读并同意
		        <text class="agreementLink" >《业务开展协议》</text>
		        和
		        <text class="agreementLink">《隐私协议》</text>
		      </text>
		  </view>
	</view>
</template>

<script setup>
	const showAlert = function() {
		uni.showModal({
			content:"是否允许获取用户信息",
			
			success:(res) => {
				// console.log(res);
				if(res.confirm) {
					uni.login({
						success: (data) => {
							console.log(data);
						}
					})
				}
			}
		})
	}
</script>

<style lang="scss" scoped>
	// * {
	//   margin: 0;
	//   padding: 0;
	// }
	button, input {
	  border: none;
	  outline: none;
	  background: none;
	  font-family: inherit;
	  font-size: inherit;
	}
	
	 .page {
		width: 100%;
		height: 100vh;
		/* background-color: blue; */
		background: radial-gradient(70% 55% at center, rgba(155, 226, 93, 0.3) 0%, transparent 100%);
		
		display: flex;
		flex-direction: column; 
		align-items: center;
		

		font-family: Arial;
		font-weight: 500;
			.container {
				flex: 1;
				display: flex;
				flex-direction: column; 
				align-items: center;
				.logo {
					width: 240rpx;
					height: 240rpx;
					margin-top: 126rpx;
				}
				
				.welcomeText {
					margin-top: 52rpx;
					font-size: 56rpx;
					color: #222;
				}
				
				.login {
					width: 660rpx;;
					height: 106rpx;
					border-radius: 50rpx;
					line-height: 106rpx;
						&.wechatLogin {
							margin-top: 74rpx;
							background: linear-gradient(to right bottom, #09BB07, #9BE15D);
							color: #fff;
							font-size: 36rpx;
						}
						&.passwordLogin {
							margin-top: 60rpx;
							background-color: #F9FBFD;
							border: 2rpx solid #E1E8ED;
							color: #A0B1C0;
							font-size: 36rpx;
						}
				}
			}
			
			.agreement {
				display: flex;
				align-items: center; /* 垂直居中 */
				justify-content: center; /* 水平居中 */
				margin-bottom: 30rpx;
				font-size: 24rpx;
					.checkbox {
					transform: scale(0.7);
				}
				
					.agreementText {
					font-size: 24rpx;
					color: #95A5AB;
						
				}
					.agreementLink {
						color: #39B385;
					}
			}
	 }      
</style>
