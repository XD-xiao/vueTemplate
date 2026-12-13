<script setup>
import { ElMessage } from 'element-plus'
import { useDeviceStore } from '@/stores'

const deviceStore = useDeviceStore()

// 设备信息由 device store 在应用启动时自动采集，此处仅提供手动刷新
async function refresh() {
  try {
    await deviceStore.collect()
    ElMessage.success('设备信息已刷新')
  } catch (error) {
    console.error(error)
    ElMessage.error('刷新失败')
  }
}
</script>

<template>
  <div class="device-info-demo">
    <h1>📱 设备信息</h1>

    <el-card shadow="never" class="block">
      <template #header>
        <el-space>
          <span>设备信息详情</span>
          <el-button type="primary" size="small" @click="refresh" :loading="deviceStore.loading">
            刷新
          </el-button>
        </el-space>
      </template>

      <el-descriptions :column="1" border size="small">
        <el-descriptions-item label="设备指纹">
          <el-text type="primary" style="font-family: monospace; font-size: 14px">
            {{ deviceStore.deviceId || '未生成' }}
          </el-text>
        </el-descriptions-item>
        <el-descriptions-item label="浏览器">
          <el-tag size="small" type="primary">{{ deviceStore.browser.name || '未知' }}</el-tag>
          <span style="margin-left: 8px">{{ deviceStore.browser.version }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="时区">
          <el-tag size="small" type="info">{{ deviceStore.timezone }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="地理位置">
          <template v-if="deviceStore.geolocation">
            {{ deviceStore.geolocation.latitude }}, {{ deviceStore.geolocation.longitude }}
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
