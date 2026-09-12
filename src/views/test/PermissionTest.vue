<script setup>
import { usePermission } from '@/composables/usePermission'

const { permissions, hasPermission } = usePermission()
</script>

<template>
  <div class="perm-test">
    <h1>权限测试页</h1>
    <el-alert
      title="本页面路由需要权限点 user:demo:page 才能访问（无权限会跳转 403）"
      type="warning"
      :closable="false"
      show-icon
    />

    <el-card shadow="never" class="block">
      <template #header>当前权限点列表</template>
      <el-space wrap>
        <el-tag v-for="p in permissions" :key="p" type="success">{{ p }}</el-tag>
        <span v-if="!permissions.length" class="tip">(空)</span>
      </el-space>
    </el-card>

    <el-card shadow="never" class="block">
      <template #header>v-permission 指令测试</template>
      <el-space wrap>
        <el-button type="primary" v-permission="'user:demo:add'">新增（需 user:demo:add）</el-button>
        <el-button type="success" v-permission="'user:demo:edit'">编辑（需 user:demo:edit）</el-button>
        <el-button type="danger" v-permission="'user:demo:delete'">删除（需 user:demo:delete）</el-button>
      </el-space>
      <p class="tip">上述按钮仅在拥有对应权限点时显示。</p>
    </el-card>

    <el-card shadow="never" class="block">
      <template #header>usePermission 组合式函数测试</template>
      <p v-if="hasPermission('user:demo:add')" class="ok">✅ 你拥有 user:demo:add 权限</p>
      <p v-else class="no">❌ 你没有 user:demo:add 权限</p>
    </el-card>
  </div>
</template>

<style scoped>
.perm-test {
  max-width: 760px;
  margin: 0 auto;
  padding: 24px;
}

.block {
  margin-bottom: 16px;
}

.tip {
  color: #888;
  font-size: 13px;
}

.ok {
  color: #67c23a;
}

.no {
  color: #f56c6c;
}
</style>
