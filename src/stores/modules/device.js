// 设备信息仓库：应用启动时自动采集并保存设备指纹、浏览器、时区、地理位置。
// 设备指纹经 device-fingerprint-js 生成，并通过 pinia 持久化，同一浏览器多次访问保持一致。

import { defineStore } from 'pinia'
import { ref } from 'vue'
import { generateFingerprint } from 'device-fingerprint-js'

// 历史设备指纹存储键，用于兼容旧版本已生成的 device_id
const LEGACY_DEVICE_ID_KEY = 'device_id'

function getUserAgent() {
  return (typeof navigator !== 'undefined' && navigator.userAgent) || ''
}

function parseBrowser(ua = getUserAgent()) {
  const matched = [
    [/Edg\/(\d+[\d.]*)/, 'Microsoft Edge'],
    [/Edge\/(\d+[\d.]*)/, 'Microsoft Edge (Legacy)'],
    [/OPR\/(\d+[\d.]*)/, 'Opera'],
    [/Firefox\/(\d+[\d.]*)/, 'Mozilla Firefox'],
    [/Chrome\/(\d+[\d.]*)/, 'Google Chrome'],
    [/Version\/(\d+[\d.]*).*Safari/, 'Apple Safari']
  ]
  for (const [re, name] of matched) {
    const m = ua.match(re)
    if (m) return { name, version: m[1] }
  }
  return { name: '未知', version: '未知' }
}

function getTimezone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || '未知'
  } catch (e) {
    return '未知'
  }
}

function getGeolocation() {
  return new Promise((resolve) => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      resolve(null)
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
        accuracy: pos.coords.accuracy
      }),
      () => resolve(null),
      { enableHighAccuracy: true, timeout: 5000 }
    )
  })
}

export const useDeviceStore = defineStore('device', () => {
  const deviceId = ref('')
  const browser = ref({ name: '', version: '' })
  const timezone = ref('')
  const geolocation = ref(null)
  const loading = ref(false)
  const ready = ref(false)

  // 读取或生成设备指纹；未命中缓存时通过 canvas/audio 等信号生成
  async function ensureDeviceId() {
    if (deviceId.value) return deviceId.value

    const legacy = typeof localStorage !== 'undefined'
      ? localStorage.getItem(LEGACY_DEVICE_ID_KEY)
      : ''
    if (legacy) {
      deviceId.value = legacy
      return legacy
    }

    let id = ''
    try {
      const result = await generateFingerprint()
      id = result?.deviceId || ''
    } catch (e) {
      console.error('生成设备指纹失败:', e)
    }
    if (id) deviceId.value = id
    return id
  }

  // 采集全部设备信息（指纹 / 浏览器 / 时区 / 地理位置）
  async function collect() {
    loading.value = true
    try {
      deviceId.value = await ensureDeviceId()
      Object.assign(browser.value, parseBrowser())
      timezone.value = getTimezone()
      geolocation.value = await getGeolocation()
      ready.value = true
    } finally {
      loading.value = false
    }
  }

  return { deviceId, browser, timezone, geolocation, loading, ready, ensureDeviceId, collect }
}, {
  persist: {
    key: 'app:device',
    pick: ['deviceId']
  }
})
