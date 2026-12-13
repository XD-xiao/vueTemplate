import { computed } from 'vue'
import { useUserStore } from '@/stores'

// 认证组合式函数：登录态的统一读写入口（request.js 刷新 token 也走这里）
export function useAuth() {
  const userStore = useUserStore()

  const token = computed(() => userStore.token)
  const userInfo = computed(() => userStore.userInfo)
  const loginResult = computed(() => userStore.loginResult)
  const isAuthenticated = computed(() => Boolean(userStore.token))

  // 登录/刷新成功回写（token 已由后端拼好 `Bearer ` 前缀）
  const setAuth = (result = {}) => {
    userStore.setLoginResult(result)
    userStore.setUserInfo(result?.userInfo ?? null)
  }

  const clearAuth = () => {
    userStore.reset()
  }

  return { token, userInfo, loginResult, isAuthenticated, setAuth, clearAuth }
}
