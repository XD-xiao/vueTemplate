<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { parseBrowser, getTimezone, getGeolocation, ensureDeviceId } from '@/utils/device'

const isLoading = ref(false)

const deviceInfo = reactive({
  deviceId: '',
  browser: { name: '', version: '' },
  timezone: '',
  geolocation: null
})

// 设备指纹持久化在 localStorage，同一浏览器多次访问结果一致
async function refresh() {
  isLoading.value = true
  try {
    deviceInfo.deviceId = (await ensureDeviceId()) || '生成失败'
    Object.assign(deviceInfo.browser, parseBrowser())
    deviceInfo.timezone = getTimezone()
    deviceInfo.geolocation = await getGeolocation()
    ElMessage.success('设备信息已刷新')
  } catch (error) {
    console.error(error)
    ElMessage.error('刷新失败')
  } finally {
    isLoading.value = false
  }
}

onMounted(refresh)
</script>

<template>
  <div class="device-info-demo">
    <h1>📱 设备信息</h1>

    <el-card shadow="never" class="block">
      <template #header>
        <el-space>
          <span>设备信息详情</span>
          <el-button type="primary" size="small" @click="refresh" :loading="isLoading">
            刷新
          </el-button>
        </el-space>
      </template>

      <el-descriptions :column="1" border size="small">
        <el-descriptions-item label="设备指纹">
          <el-text type="primary" style="font-family: monospace; font-size: 14px">
            {{ deviceInfo.deviceId || '未生成' }}
          </el-text>
        </el-descriptions-item>
        <el-descriptions-item label="浏览器">
          <el-tag size="small" type="primary">{{ deviceInfo.browser.name }}</el-tag>
          <span style="margin-left: 8px">{{ deviceInfo.browser.version }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="时区">
          <el-tag size="small" type="info">{{ deviceInfo.timezone }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="地理位置">
          <template v-if="deviceInfo.geolocation">
            {{ deviceInfo.geolocation.latitude }}, {{ deviceInfo.geolocation.longitude }}
          </template>
          <el-tag v-else type="danger" size="small">未授权</el-tag>
        </el-descriptions-item>
      </el-descriptions>
    </el-card>
  </div>
</template>

<style scoped>
.device-info-demo {
  max-width: 900px;
  margin: 0 auto;
  padding: 24px;
}

.block {
  margin-bottom: 16px;
}

/* 覆盖 el-descriptions 默认样式，让信息更紧凑 */
:deep(.el-descriptions) {
  margin-bottom: 0;
}
:deep(.el-descriptions__label) {
  width: 100px;
  font-weight: 500;
}
</style>
