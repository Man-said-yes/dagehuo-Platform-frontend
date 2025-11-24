<template>
	<view class="page">
		<view class="title">账号绑定</view>
		
		<view class="container">
			<view class="inputGroup">
				<label>学号</label>
				<input type="number" placeholder="请输入学号" placeholder-class="placeholderStyle" class="inputField"/>
			</view>
			
			<view class="inputGroup">
				<label>密码</label>
				<input type="password" placeholder="请输入密码" placeholder-class="placeholderStyle" class="inputField"/>
			</view>
			
			<button class="bindingBtn">绑定账号</button>
		</view>
		
	</view>
</template>

<script setup>
	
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
		background: radial-gradient(70% 55% at center, rgba(155, 226, 93, 0.3) 0%, transparent 100%);
		
		display: flex;
		flex-direction: column;
		align-items: center;
		
		.title {
			margin-top: 180rpx;
			font-size: 44rpx;
			color: #333;
		}
		
		.container {
			width: 616rpx;
			min-height: 620rpx;
			margin-top: 52rpx;
			
			display: flex;
			flex-direction: column;
			.inputGroup {
				min-height: 190rpx;
				margin-bottom: 24rpx;
				font-size: 30rpx;
				color: #333;
			}
			
			.inputField {
				height: 98rpx;
				margin-top: 27rpx;
				padding-left: 20rpx;
				border-radius: 24rpx;
				background-color: #fff;
				border: 2rpx solid #eee;
			}
			
			.placeholderStyle {
				font-size: 32rpx;
				color: #A0B1C0;
			}
			
			.bindingBtn {
				width: 100%;
				height: 110rpx;
				background: linear-gradient(to right bottom, #09BB07, #9BE15D);
				margin-top: 24rpx;
				border-radius: 50rpx;
				
				line-height: 110rpx;
				font-size: 36rpx;
				color: #fff;
			}
			
		}
		
	}      
</style>
