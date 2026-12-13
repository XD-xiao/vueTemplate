import { createApp } from 'vue'
import pinia, { useDeviceStore } from '@/stores'
import App from '@/App.vue'
import router from '@/router'

// Element Plus 暗色主题 CSS 变量（配合 html.dark 类切换夜间模式）
import 'element-plus/theme-chalk/dark/css-vars.css'

const app = createApp(App)

app.use(pinia)
app.use(router)

// 启动即采集设备信息（指纹 / 浏览器 / 时区 / 地理位置）
useDeviceStore().collect()

app.mount('#app')
