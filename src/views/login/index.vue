<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuth } from '@/composables/useAuth'

// 模板占位登录页：接入真实登录接口后，把 submit 换成 API 调用 + setAuth(登录结果) 即可。
const route = useRoute()
const router = useRouter()
const { setAuth } = useAuth()

const token = ref('')
const permissions = ref('')

function submit() {
  setAuth({
    token: token.value.trim(),
    permissions: permissions.value.split(/[,，\s]+/).filter(Boolean)
  })
  const { redirect } = route.query
  router.replace(typeof redirect === 'string' ? redirect : '/')
}
</script>

<template>
  <div class="login">
    <el-card shadow="never">
      <template #header>登录</template>
      <el-form label-width="90px" @submit.prevent="submit">
        <el-form-item label="Access Token">
          <el-input v-model="token" placeholder="例如：Bearer eyJhbGciOi..." clearable />
        </el-form-item>
        <el-form-item label="权限点">
          <el-input
            v-model="permissions"
            type="textarea"
            :rows="3"
            placeholder="逗号或空格分隔，例如：user:demo:page, user:demo:add"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" native-type="submit">登录</el-button>
        </el-form-item>
      </el-form>
      <p class="tip">占位页面，仅写入本地登录态以便验证守卫与 v-permission 指令。</p>
    </el-card>
  </div>
</template>

<style scoped>
.login {
  max-width: 560px;
  margin: 0 auto;
  padding: 48px 24px;
}

.tip {
  color: #888;
  font-size: 13px;
  margin: 0;
}
</style>
