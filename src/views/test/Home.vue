<script setup>
import { ref } from 'vue'
import { useAuth } from '@/composables/useAuth'
import { baseURL } from '@/utils/request'
import { useAppStore, SCHEMES } from '@/stores'

const { token, isAuthenticated, setAuth, clearAuth } = useAuth()
const appStore = useAppStore()

// 登录态测试输入
const tokenInput = ref('')

// 应用登录态：token
function applyAuth() {
  setAuth({ token: tokenInput.value })
}
</script>

<template>
  <div class="home">
    <h1>项目模板</h1>

    <el-card shadow="never" class="block">
      <template #header>接口配置（运行时读取）</template>
      <p>当前后端接口地址：<code>{{ baseURL }}</code></p>
      <p class="tip">该地址来自 <code>public/config.js</code>，打包后修改 <code>dist/config.js</code> 即可生效。</p>
    </el-card>

    <el-card shadow="never" class="block">
      <template #header>全局配置测试（外观）</template>
      <el-form label-width="90px">
        <el-form-item label="配色方案">
          <el-radio-group v-model="appStore.schemeId">
            <el-radio-button v-for="s in SCHEMES" :key="s.id" :value="s.id">
              {{ s.name }}
            </el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="组件尺寸">
          <el-radio-group v-model="appStore.size">
            <el-radio-button value="large">large</el-radio-button>
            <el-radio-button value="default">default</el-radio-button>
            <el-radio-button value="small">small</el-radio-button>
          </el-radio-group>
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
        当前配置：<code>{{ appStore.schemeId }} / {{ appStore.size }}</code>，
        持久化在 localStorage 的 <code>app:config</code>，刷新后保持。
      </p>
      <el-button size="small" @click="appStore.reset()">重置外观</el-button>
    </el-card>

    <el-card shadow="never" class="block">
      <template #header>登录态测试（token）</template>
      <el-form label-width="90px">
        <el-form-item label="Access Token">
          <el-input v-model="tokenInput" placeholder="例如：Bearer eyJhbGciOi..." clearable />
        </el-form-item>
      </el-form>
      <el-space>
        <el-button type="primary" @click="applyAuth">写入登录态</el-button>
        <el-button @click="clearAuth">清除登录态</el-button>
      </el-space>

      <el-divider />
      <p>
        当前登录：
        <el-tag :type="isAuthenticated ? 'success' : 'info'">{{ isAuthenticated ? '已登录' : '未登录' }}</el-tag>
      </p>
      <p>当前 token：<code>{{ token || '(空)' }}</code></p>
    </el-card>

    <el-card shadow="never" class="block">
      <template #header>路由测试</template>
      <el-space wrap>
        <router-link to="/device"><el-button type="success">前往测试页 /device</el-button></router-link>
        <router-link to="/element-plus"><el-button type="primary">前往测试页 /element-plus</el-button></router-link>
        <router-link to="/login"><el-button>前往登录页 /login</el-button></router-link>
        <router-link to="/not-exist"><el-button>访问不存在路径（404）</el-button></router-link>
      </el-space>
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
