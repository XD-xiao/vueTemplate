import { defineStore } from 'pinia'
import { computed, ref, watchEffect } from 'vue'

// 全局配置（外观）：主题模式 / 组件尺寸 / 主题色
// 持久化在 localStorage 的 app:config；index.html 的内联脚本会在首屏前套用暗色，避免闪白。

const DEFAULT_PRIMARY = '#409eff'
const DARK_QUERY = '(prefers-color-scheme: dark)'

export const useAppStore = defineStore('app', () => {
  const theme = ref('light') // light | dark | auto
  const size = ref('default') // large | default | small
  const primaryColor = ref(DEFAULT_PRIMARY)

  // auto 模式跟随系统
  const prefersDark = ref(false)
  const media = window.matchMedia?.(DARK_QUERY)
  if (media) {
    prefersDark.value = media.matches
    media.addEventListener('change', (e) => {
      prefersDark.value = e.matches
    })
  }

  const isDark = computed(() => theme.value === 'dark' || (theme.value === 'auto' && prefersDark.value))

  // 主题作用于根节点；主题色按 Element Plus 的变量规则派生
  watchEffect(() => {
    const el = document.documentElement
    el.classList.toggle('dark', isDark.value)

    const color = /^#[0-9a-f]{6}$/i.test(primaryColor.value) ? primaryColor.value : DEFAULT_PRIMARY
    el.style.setProperty('--el-color-primary', color)
    for (const level of [3, 5, 7, 8, 9]) {
      el.style.setProperty(`--el-color-primary-light-${level}`, mix(color, '#ffffff', level / 10))
    }
    el.style.setProperty('--el-color-primary-dark-2', mix(color, '#000000', 0.2))
  })

  const reset = () => {
    theme.value = 'light'
    size.value = 'default'
    primaryColor.value = DEFAULT_PRIMARY
  }

  return { theme, size, primaryColor, isDark, reset }
}, {
  persist: {
    key: 'app:config'
  }
})

// 两个十六进制颜色按比例混合（weight 为 to 的占比）
function mix(from, to, weight) {
  const parse = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
  const [r1, g1, b1] = parse(from)
  const [r2, g2, b2] = parse(to)
  const channel = (a, b) => Math.round(a * (1 - weight) + b * weight).toString(16).padStart(2, '0')
  return `#${channel(r1, r2)}${channel(g1, g2)}${channel(b1, b2)}`
}
