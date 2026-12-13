import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores'

// 页面标题后缀（路由守卫会拼成 "页面名 - 标题"）
const APP_TITLE = '项目模板'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/test/Home.vue'),
      meta: { title: '首页' }
    },
    {
      path: '/device',
      name: 'device',
      component: () => import('@/views/test/DeviceInfo.vue'),
      meta: { title: '设备信息' }
    },
    {
      path: '/element-plus',
      name: 'elementPlus',
      component: () => import('@/views/test/ElementPlusDemo.vue'),
      meta: { title: 'ElementPlus 示例' }
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/login/index.vue'),
      meta: { title: '登录' }
    },
    // 兜底：必须放在最后
    {
      path: '/:pathMatch(.*)*',
      name: 'notFound',
      component: () => import('@/views/error/404.vue'),
      meta: { title: '页面不存在' }
    }
  ],
  scrollBehavior: () => ({ top: 0 })
})

// 全局守卫：登录校验 → 标题
// 注意：store 必须在守卫回调内获取（此时 pinia 已安装）
router.beforeEach((to) => {
  const userStore = useUserStore()

  if (to.meta.requiresAuth && !userStore.token) {
    return { path: '/login', query: { redirect: to.fullPath } }
  }
  if (to.path === '/login' && userStore.token) {
    return '/'
  }
  return true
})

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} - ${APP_TITLE}` : APP_TITLE
})

export default router
