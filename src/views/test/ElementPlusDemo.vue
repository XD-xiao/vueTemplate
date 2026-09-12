<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import 'element-plus/es/components/message/style/css'

// 测试页：验证 Element Plus 按需导入是否正常，正式使用时删除
const input = ref('')
const select = ref('')
const switchVal = ref(true)
const radio = ref('A')
const checked = ref([])
const rate = ref(3)
const slider = ref(30)
const dialogVisible = ref(false)

const tableData = [
  { id: 1, name: '张三', role: 'admin' },
  { id: 2, name: '李四', role: 'user' },
  { id: 3, name: '王五', role: 'user' }
]

const showMessage = () => ElMessage.success('这是一条成功提示')


const generateData = () => {
  const data = []
  const states = [
    'California',
    'Illinois',
    'Maryland',
    'Texas',
    'Florida',
    'Colorado',
    'Connecticut ',
  ]
  const initials = ['CA', 'IL', 'MD', 'TX', 'FL', 'CO', 'CT']
  states.forEach((city, index) => {
    data.push({
      label: city,
      key: index,
      initial: initials[index],
    })
  })
  return data
}
const data = ref(generateData())
const value = ref([])
const filterMethod = (query, item) => {
  return item.initial.toLowerCase().includes(query.toLowerCase())
}





</script>

<template>
  <div class="demo">
    <h1>Element Plus 组件测试页</h1>

    <el-card shadow="never" class="block">
      <template #header>基础组件</template>
      <el-space wrap>
        <el-button type="primary">主要按钮</el-button>
        <el-button type="success">成功按钮</el-button>
        <el-button type="warning">警告按钮</el-button>
        <el-button type="danger">危险按钮</el-button>
        <el-button @click="showMessage">触发 Message</el-button>
      </el-space>

      <el-divider />

      <el-space wrap>
        <el-input v-model="input" placeholder="请输入内容" clearable />
        <el-select v-model="select" placeholder="请选择" style="width: 160px">
          <el-option label="选项一" value="1" />
          <el-option label="选项二" value="2" />
        </el-select>
        <el-switch v-model="switchVal" />
        <el-slider v-model="slider" style="width: 160px" />
        <el-rate v-model="rate" />
      </el-space>
    </el-card>

    <el-card shadow="never" class="block">
      <template #header>选择与表单</template>
      <el-radio-group v-model="radio">
        <el-radio value="A">选项 A</el-radio>
        <el-radio value="B">选项 B</el-radio>
      </el-radio-group>

      <el-divider />

      <el-checkbox-group v-model="checked">
        <el-checkbox value="a">A</el-checkbox>
        <el-checkbox value="b">B</el-checkbox>
        <el-checkbox value="c">C</el-checkbox>
      </el-checkbox-group>

      <el-divider />

      <el-alert title="提示信息" type="info" :closable="false" show-icon />
    </el-card>

    <el-card shadow="never" class="block">
      <template #header>数据展示</template>
      <el-table :data="tableData" border>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="姓名" />
        <el-table-column prop="role" label="角色" />
      </el-table>

      <el-divider />

      <el-space wrap>
        <el-tag type="success">成功标签</el-tag>
        <el-tag type="warning">警告标签</el-tag>
        <el-badge :value="3">
          <el-button>消息</el-button>
        </el-badge>
        <el-progress :percentage="60" style="width: 160px" />
      </el-space>

      <el-divider />

      <el-pagination background layout="prev, pager, next" :total="50" />
    </el-card>

    <el-card shadow="never" class="block">
      <template #header>弹窗</template>
      <el-button type="primary" @click="dialogVisible = true">打开对话框</el-button>
      <el-dialog v-model="dialogVisible" title="对话框">
        <p>这是一个对话框内容</p>
      </el-dialog>
    </el-card>

    <el-card shadow="never" class="block">
      <el-transfer
          v-model="value"
          filterable
          :filter-method="filterMethod"
          filter-placeholder="State Abbreviations"
          :data="data"
      />
    </el-card>

  </div>
</template>

<style scoped>
.demo {
  max-width: 720px;
  margin: 0 auto;
  padding: 24px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

.block {
  margin-bottom: 16px;
}
</style>
