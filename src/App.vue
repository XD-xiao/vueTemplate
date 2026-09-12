<script setup>
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import { useAppStore } from '@/stores'

// 全局配置：语言与组件尺寸经 ElConfigProvider 下发；
// 主题模式与主题色由 app store 直接作用于根节点 CSS 变量。
const appStore = useAppStore()
</script>

<template>
  <el-config-provider :locale="zhCn" :size="appStore.size">
    <router-view />
  </el-config-provider>
</template>
