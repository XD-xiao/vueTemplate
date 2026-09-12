// 权限清单：唯一维护入口。
// ⚠ 本文件会被 vite.config.js 在 Node 侧直接加载，必须保持零依赖（不要引入任何 import）。
// 命名规范：模块:实体:操作（至少三段，全小写），如 user:demo:add。
// permType 由分组决定：pagePermissions → 1（页面），componentPermissions → 2（组件）。
// 新增权限点后无需手动同步：dev 启动会审计提示，build 会校验并导出 dist/permissions.json。

// 页面权限：对应路由 meta.permission
export const pagePermissions = [
  { name: '权限测试页', key: 'user:demo:page' }
]

// 组件权限：对应 v-permission 指令
export const componentPermissions = [
  { name: '演示-新增', key: 'user:demo:add' },
  { name: '演示-编辑', key: 'user:demo:edit' },
  { name: '演示-删除', key: 'user:demo:delete' }
]

// key -> { name, type } 索引，供指令/守卫查询
export const permissionMap = new Map([
  ...pagePermissions.map((p) => [p.key, { name: p.name, type: 1 }]),
  ...componentPermissions.map((p) => [p.key, { name: p.name, type: 2 }])
])
