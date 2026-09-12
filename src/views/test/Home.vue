<script setup>
import { computed, ref } from 'vue'
import { useAuth } from '@/composables/useAuth'
import { usePermission } from '@/composables/usePermission'
import { baseURL } from '@/api/request'
import { useAppStore } from '@/stores'

const { token, isAuthenticated, setAuth, clearAuth } = useAuth()
const { permissions } = usePermission()
const appStore = useAppStore()

const apiBaseUrl = computed(() => baseURL)

// 登录态测试输入
const tokenInput = ref('')
const permissionInput = ref('')

// 解析权限点输入，支持三种格式：
// 1) 逗号 / 空白分隔：user:demo:add, user:demo:page
// 2) JSON 数组：["user:demo:add", "user:demo:page"]
// 3) 完整登录返回 JSON（自动提取 token 与 permissions）
function parseAuthInput(raw) {
  const text = (raw || '').trim()
  if (!text) return { token: '', permissions: [] }

  const normalize = (list) =>
    Array.isArray(list)
      ? list.map((p) => (typeof p === 'string' ? p : p?.permKey)).filter(Boolean)
      : []

  if (text.startsWith('[')) {
    try {
      return { token: '', permissions: normalize(JSON.parse(text)) }
    } catch (e) {
      // 解析失败则回退到纯文本拆分
    }
  }

  if (text.startsWith('{')) {
    try {
      const obj = JSON.parse(text)
      const data = obj?.data ?? obj
      return {
        token: typeof data?.token === 'string' ? data.token : '',
        permissions: normalize(data?.permissions)
      }
    } catch (e) {
      // 解析失败则回退到纯文本拆分
    }
  }

  return {
    token: '',
    permissions: text
      .split(/[,，\s]+/)
      .filter(Boolean)
      .map((s) => s.replace(/^["']+|["']+$/g, ''))
  }
}

// 应用登录态：token + 权限点
function applyAuth() {
  const { token: parsedToken, permissions: parsedPermissions } = parseAuthInput(permissionInput.value)
  // 从粘贴的完整 JSON 中提取到 token 时，自动回填到 token 输入框
  if (parsedToken && !tokenInput.value) {
    tokenInput.value = parsedToken
  }
  setAuth({ token: tokenInput.value, permissions: parsedPermissions })
}
</script>

<template>
  <div class="home">
    <h1>项目模板</h1>

    <el-card shadow="never" class="block">
      <template #header>接口配置（运行时读取）</template>
      <p>当前后端接口地址：<code>{{ apiBaseUrl }}</code></p>
      <p class="tip">该地址来自 <code>public/config.js</code>，打包后修改 <code>dist/config.js</code> 即可生效。</p>
    </el-card>

    <el-card shadow="never" class="block">
      <template #header>全局配置测试（外观）</template>
      <el-form label-width="90px">
        <el-form-item label="主题模式">
          <el-radio-group v-model="appStore.theme">
            <el-radio-button value="light">亮色</el-radio-button>
            <el-radio-button value="dark">暗色</el-radio-button>
            <el-radio-button value="auto">跟随系统</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="组件尺寸">
          <el-radio-group v-model="appStore.size">
            <el-radio-button value="large">large</el-radio-button>
            <el-radio-button value="default">default</el-radio-button>
            <el-radio-button value="small">small</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="主题色">
          <el-color-picker v-model="appStore.primaryColor" />
        </el-form-item>
      </el-form>

      <el-space wrap>
        <el-button type="primary">主要按钮</el-button>
        <el-button type="primary" plain>朴素按钮</el-button>
        <el-button type="primary" disabled>禁用按钮</el-button>
        <el-tag type="primary">标签</el-tag>
        <el-switch :model-value="true" />
      </el-space>

      <p class="tip">
        当前配置：<code>{{ appStore.theme }} / {{ appStore.size }} / {{ appStore.primaryColor }}</code>，
        持久化在 localStorage 的 <code>app:config</code>，刷新后保持。
      </p>
      <el-button size="small" @click="appStore.reset()">重置外观</el-button>
    </el-card>

    <el-card shadow="never" class="block">
      <template #header>登录态测试（token + 权限点）</template>
      <el-form label-width="90px">
        <el-form-item label="Access Token">
          <el-input v-model="tokenInput" placeholder="例如：Bearer eyJhbGciOi..." clearable />
        </el-form-item>
        <el-form-item label="权限点 / 登录返回">
          <el-input
            v-model="permissionInput"
            type="textarea"
            :rows="4"
            placeholder='支持：1) 逗号分隔 user:demo:add, user:demo:page；2) JSON 数组 ["user:demo:add", "user:demo:page"]；3) 直接粘贴登录返回的完整 JSON（自动提取 token 与权限点）'
          />
        </el-form-item>
      </el-form>
      <el-space>
        <el-button type="primary" @click="applyAuth">解析并写入登录态</el-button>
        <el-button @click="clearAuth">清除登录态</el-button>
      </el-space>

      <el-divider />
      <p>
        当前登录：
        <el-tag :type="isAuthenticated ? 'success' : 'info'">{{ isAuthenticated ? '已登录' : '未登录' }}</el-tag>
      </p>
      <p>当前 token：<code>{{ token || '(空)' }}</code></p>
      <p class="tip">权限点列表（用于渲染菜单 / 按钮）：</p>
      <el-space wrap>
        <el-tag v-for="p in permissions" :key="p" type="success">{{ p }}</el-tag>
        <span v-if="!permissions.length" class="tip">(空)</span>
      </el-space>
    </el-card>

    <el-card shadow="never" class="block">
      <template #header>路由测试</template>
      <el-space wrap>
        <router-link to="/device"><el-button type="success">前往测试页 /device</el-button></router-link>
        <router-link to="/element-plus"><el-button type="primary">前往测试页 /element-plus</el-button></router-link>
        <router-link to="/perm-test"><el-button type="warning">前往权限测试页 /perm-test</el-button></router-link>
        <router-link to="/login"><el-button>前往登录页 /login</el-button></router-link>
        <router-link to="/not-exist"><el-button>访问不存在路径（404）</el-button></router-link>
      </el-space>
      <p class="tip">权限测试页需要权限点 <code>user:demo:page</code>，无权限时将跳转 403。</p>
    </el-card>
  </div>
</template>

<style scoped>
.home {
  max-width: 760px;
  margin: 0 auto;
  padding: 24px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

.block {
  margin-bottom: 16px;
}

.tip {
  color: #888;
  font-size: 13px;
}

code {
  background: #f5f5f5;
  padding: 2px 6px;
  border-radius: 4px;
}
</style>
