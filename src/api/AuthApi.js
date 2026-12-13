import { refreshClient } from '@/utils/request'
import { useDeviceStore } from '@/stores'

// 公开刷新接口：无 Access Token，靠 HttpOnly RefreshToken Cookie 鉴权。
// 使用无拦截器的 refreshClient，避免刷新接口自身 401 时再次触发刷新。
export const refreshTokenApi = (deviceId) =>
  refreshClient.post('/refreshToken', { deviceId })

// 刷新 token：自动补齐设备指纹并校验响应，成功返回 LoginResultVO
export async function refreshToken() {
  const deviceId = await useDeviceStore().ensureDeviceId()
  if (!deviceId) {
    throw new Error('缺少设备指纹，无法刷新 token')
  }
  const { data } = await refreshTokenApi(deviceId)
  if (data?.code === 200 && data.data) return data.data
  throw data || new Error('刷新 token 失败')
}
