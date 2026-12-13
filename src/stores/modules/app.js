import { defineStore } from 'pinia'
import { computed, ref, watchEffect } from 'vue'

// 全局外观：组件尺寸 / 配色方案
// 配色方案把「明暗」与「主色」合并为一级：白色底即亮色，黑色底即暗色。
// 持久化在 localStorage 的 app:config；index.html 内联脚本会在首屏前套用暗色，避免闪白。

// 配色库：每套方案包含底色调（light 白底 / dark 黑底）与主色
export const SCHEMES = [
  { id: 'light-blue', name: '白色·默认蓝', mode: 'light', primary: '#409eff' },
  { id: 'light-green', name: '白色·清新绿', mode: 'light', primary: '#67c23a' },
  { id: 'light-red', name: '白色·热情红', mode: 'light', primary: '#f56c6c' },
  { id: 'light-purple', name: '白色·典雅紫', mode: 'light', primary: '#626aef' },
  { id: 'dark-blue', name: '黑色·默认蓝', mode: 'dark', primary: '#409eff' },
  { id: 'dark-green', name: '黑色·清新绿', mode: 'dark', primary: '#67c23a' },
  { id: 'dark-red', name: '黑色·热情红', mode: 'dark', primary: '#f56c6c' },
  { id: 'dark-purple', name: '黑色·典雅紫', mode: 'dark', primary: '#626aef' }
]

// 由主色一次性生成整套 Element Plus 配色变量
function paletteVars(primary) {
  return {
    '--el-color-primary': primary,
    '--el-color-primary-light-3': mix(primary, '#ffffff', 0.3),
    '--el-color-primary-light-5': mix(primary, '#ffffff', 0.5),
    '--el-color-primary-light-7': mix(primary, '#ffffff', 0.7),
    '--el-color-primary-light-8': mix(primary, '#ffffff', 0.8),
    '--el-color-primary-light-9': mix(primary, '#ffffff', 0.9),
    '--el-color-primary-dark-2': mix(primary, '#000000', 0.2)
  }
}

const SCHEME_VARS = Object.fromEntries(SCHEMES.map((s) => [s.id, paletteVars(s.primary)]))

export const useAppStore = defineStore('app', () => {
  const size = ref('default') // large | default | small
  const schemeId = ref('light-blue')

  const scheme = computed(() => SCHEMES.find((s) => s.id === schemeId.value) || SCHEMES[0])
  const isDark = computed(() => scheme.value.mode === 'dark')

  // 明暗与主色作用于根节点
  watchEffect(() => {
    const el = document.documentElement
    el.classList.toggle('dark', isDark.value)

    const vars = SCHEME_VARS[scheme.value.id]
    Object.entries(vars).forEach(([prop, value]) => el.style.setProperty(prop, value))
  })

  const reset = () => {
    size.value = 'default'
    schemeId.value = 'light-blue'
  }

  return { size, schemeId, scheme, isDark, reset }
}, {
  persist: {
    key: 'app:config',
    pick: ['size', 'schemeId']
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
