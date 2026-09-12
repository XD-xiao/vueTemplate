// 路由表（纯数据，不引入任何 store，避免与 request.js 形成循环依赖）

// 静态路由：无需权限点，始终注册
export const constantRoutes = [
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
  {
    path: '/403',
    name: 'forbidden',
    component: () => import('@/views/error/403.vue'),
    meta: { title: '无访问权限' }
  },
  // 兜底：必须放在最后
  {
    path: '/:pathMatch(.*)*',
    name: 'notFound',
    component: () => import('@/views/error/404.vue'),
    meta: { title: '页面不存在' }
  }
]

// 权限路由：由守卫按 meta.permission 控制访问
// 需要按权限动态注册（addRoute + 菜单派生）时，改为在登录后调用 router.addRoute。
export const asyncRoutes = [
  {
    path: '/perm-test',
    name: 'permTest',
    component: () => import('@/views/test/PermissionTest.vue'),
    meta: { title: '权限测试', permission: 'user:demo:page' }
  }
]
