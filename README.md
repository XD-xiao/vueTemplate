# UserSystemWeb — Vue 3 前端模板

通用后台前端模板，用于开新项目时直接拉取复用。已内置 **仓库（持久化）、路由（含权限守卫）、axios 封装、Element Plus（按需引入 + 中文）、全局外观配置、v-permission 指令、权限清单管理**，并附带一组自测页面。

> 目标：可靠、可扩展、精简有效。除测试页外，模板自身不包含任何业务代码。

## 技术栈

| 依赖 | 版本 | 说明 |
|---|---|---|
| Vue | 3.5 | `<script setup>` 组合式 API |
| Vite | 7.x | 构建工具（Node `^20.19.0 \|\| >=22.12.0`） |
| Element Plus | 2.11 | 按需引入 + 中文 locale |
| Pinia | 3.x | 状态仓库，配 `pinia-plugin-persistedstate` 持久化 |
| Vue Router | 4.x | `createWebHistory` + 全局权限守卫 |
| Axios | 1.x | 统一 `Result<T>` 解包、401 自动刷新、Blob 直通 |
| device-fingerprint-js | 1.x | 设备指纹（仅设备信息页与刷新 token 使用） |

## 快速开始

```bash
npm install
npm run dev        # 启动开发服务器，控制台会输出权限清单审计结果
npm run build      # 构建，并在 dist/permissions.json 导出权限点清单
npm run preview    # 预览构建产物
```

启动后打开 `/`，首页即模板自测索引。

## 目录结构

```
├── index.html                # 入口；含首屏应用外观配置的内联脚本（防暗色闪白）
├── vite.config.js            # 别名、按需引入、权限清单插件（审计 + 导出）
├── public/
│   └── config.js             # 运行时配置（打包后可直接改 dist/config.js）
└── src/
    ├── main.js               # 应用入口：pinia / router / 指令 / 暗色变量
    ├── App.vue               # ElConfigProvider（locale + 全局尺寸）+ 路由出口
    ├── permissions.js        # ★ 权限清单唯一维护入口（必须零依赖）
    ├── api/
    │   └── request.js        # axios 实例 + 拦截器（Result 解包 / 401 刷新 / Blob 直通）
    ├── composables/
    │   ├── useAuth.js        # 登录态统一读写入口（setAuth / clearAuth）
    │   └── usePermission.js  # 权限查询（供 v-if / 脚本逻辑使用）
    ├── directives/
    │   └── permission.js     # v-permission 指令
    ├── router/
    │   ├── index.js          # 路由实例 + 全局守卫
    │   └── routes.js         # 路由表（纯数据，constantRoutes / asyncRoutes）
    ├── stores/
    │   ├── index.js          # pinia 实例 + 持久化插件 + 统一导出
    │   └── modules/
    │       ├── app.js        # 全局配置（外观）：主题模式 / 主题色 / 组件尺寸
    │       ├── user.js       # Access Token + 用户信息
    │       └── permission.js # 当前账号权限点
    ├── utils/
    │   ├── constants.js      # 全局常量
    │   └── device.js         # 设备指纹 / 浏览器 / 时区 / 地理位置
    └── views/
        ├── error/403.vue     # 无权限
        ├── error/404.vue     # 不存在（含 catch-all 路由）
        ├── login/index.vue   # 占位登录页（接入真实接口后替换）
        └── test/             # 自测页面，正式项目可整体删除
```

## 核心能力

### 1. 运行时配置

`public/config.js` 会被原样复制到 `dist/config.js`，部署后改它即可切换环境，无需重新构建：

```js
window.__APP_CONFIG__ = {
  API_BASE_URL: 'http://localhost:8080'
}
```

`request.js` 读取 `window.__APP_CONFIG__?.API_BASE_URL`，缺失时回退 `/api`。
⚠ 该文件是公开的，**不要放密钥**。

### 2. 状态仓库与持久化

| store | persist key | 持久化内容 |
|---|---|---|
| `useAppStore` | `app:config` | 外观配置（主题 / 主题色 / 尺寸） |
| `useUserStore` | `app:user` | 仅 `token`、`userInfo`（`pick` 白名单） |
| `usePermissionStore` | `app:permission` | 权限点数组 |

- 统一从 `@/stores` 引入，`export *` 汇总。
- 持久化 key 带 `app:` 前缀，避免同域多项目互相覆盖。
- 持久化内容损坏时不影响启动（`permission` 的 state 为纯数组，无自定义序列化逻辑）。

### 3. 路由与权限守卫

`router/index.js` 的 `beforeEach` 顺序：

1. `meta.requiresAuth` 为真且无 token → `/login?redirect=原路径`
2. 已登录访问 `/login` → 回首页
3. `meta.permission` 存在且当前账号无该权限点 → `/403`
4. `afterEach` 设置 `document.title`（`页面名 - APP_TITLE`），并配置了 `scrollBehavior`

路由 meta 字段：

| 字段 | 类型 | 说明 |
|---|---|---|
| `title` | string | 页面标题 |
| `permission` | string | 访问所需权限点（页面权限） |
| `requiresAuth` | boolean | 是否要求登录（默认不要求） |

`routes.js` 保持纯数据、不引入 store；`constantRoutes` 末尾的 `/:pathMatch(.*)*` 是 404 兜底。
需要"按权限过滤菜单 + `addRoute` 动态注册"时，把 `asyncRoutes` 的注册时机移到登录成功之后即可。

### 4. axios 封装

- **统一约定**：后端返回 `{ code, message, data }`；`code === 200` 时拦截器返回**整个 Result 对象**，因此 `const res = await api(); res.data` 才是业务数据。
- **401 自动刷新**：单例 promise，多个并发 401 只发起一次刷新；刷新成功后重试原请求，失败则清登录态并跳 `/login?redirect=`（并发失败只提示一次）。
- **刷新接口**：`POST {API_PREFIX}/public/refresh?deviceId=xxx`，走独立实例（无拦截器，避免循环），成功后用 `useAuth().setAuth()` 回写 token 与权限。
- **Blob 直通**：`responseType` 为 `blob` / `arraybuffer` 时原样返回 `AxiosResponse`，文件下载不会被 Result 解包破坏。
- **凭证**：`withCredentials: true`，用于携带 HttpOnly 的 RefreshToken Cookie。

### 5. Element Plus

- `unplugin-vue-components` + `unplugin-auto-import` 按需引入，模板里直接写 `<el-button>` 即可，无全量引入。
- `App.vue` 用 `ElConfigProvider` 下发 **中文 locale** 与**全局组件尺寸**。
- 在 `.js` 中使用函数式 API 时，显式 import 并引入样式（参见 `src/api/request.js` 的 `ElMessage`）。

### 6. 全局配置（外观）

由 `useAppStore` 统一管理，作用于根节点 CSS 变量，全局即时生效并持久化：

| 字段 | 取值 | 效果 |
|---|---|---|
| `theme` | `light` / `dark` / `auto` | 切换 `html.dark`；`auto` 跟随系统并监听变化 |
| `size` | `large` / `default` / `small` | 经 `ElConfigProvider` 下发为全局组件尺寸 |
| `primaryColor` | `#RRGGBB` | 覆盖 `--el-color-primary`，并派生 `light-3/5/7/8/9`、`dark-2`（算法与 Element Plus 的 SCSS 规则一致） |

`index.html` 中有一段内联脚本，在首屏渲染前读取 `app:config` 套用主题，避免暗色模式闪白。

### 7. v-permission 指令

```vue
<!-- 拥有该权限点才显示 -->
<el-button v-permission="'user:demo:add'">新增</el-button>

<!-- 任一满足即显示 -->
<el-button v-permission="['user:demo:add', 'user:demo:edit']">编辑</el-button>

<!-- 需全部满足 -->
<el-button v-permission.all="['a:b:c', 'd:e:f']">操作</el-button>

<!-- 无权限时禁用而非隐藏（表单类元素直接置 disabled） -->
<el-button v-permission.disable="'user:demo:delete'">删除</el-button>
```

- 内部用 `watchEffect` 订阅权限仓库，**登录 / 登出 / 刷新 token 后实时重算**，且隐藏是可逆的（`display: none`，不销毁 DOM）。
- 开发期遇到未登记的权限点会在控制台告警。

### 8. 权限清单管理

`src/permissions.js` 是唯一维护入口，分为两组，`permType` 由分组决定：

```js
// 页面权限：对应路由 meta.permission（permType = 1）
export const pagePermissions = [
  { name: '权限测试页', key: 'user:demo:page' }
]

// 组件权限：对应 v-permission 指令（permType = 2）
export const componentPermissions = [
  { name: '演示-新增', key: 'user:demo:add' }
]
```

**命名规范**：`模块:实体:操作`，至少三段、全小写（如 `user:demo:add`）。格式不符或重复登记会直接报错。

`vite.config.js` 的 `permissions` 插件负责审计与导出：

| 时机 | 行为 |
|---|---|
| `npm run dev` 启动 | 扫描 `src` 并与清单比对，输出"使用 N 个 / 已登记 M 个"；**未登记**与**已登记但源码未使用**都会告警（带 `文件:行号`） |
| 保存被监听到的源文件 | 重新审计，只输出问题项，不刷屏 |
| `npm run build` | 未登记权限点 → **构建失败**并列出位置；否则导出 `<outDir>/permissions.json` |

扫描规则（避免误报）：只认**带引号**的完整权限点（`localhost:8080` 这类两段串不会误判）、跳过注释行、跳过清单文件自身（否则登记项会被当成"已使用"，死权限永远查不出来）。

导出格式（供后端初始化权限表）：

```json
[
  { "permName": "权限测试页", "permType": 1, "permKey": "user:demo:page" },
  { "permName": "演示-新增", "permType": 2, "permKey": "user:demo:add" }
]
```

## 内置工具

`src/utils/device.js`：

| 函数 | 说明 |
|---|---|
| `ensureDeviceId()` | 生成或读取 16 位设备指纹，持久化在 `localStorage['device_id']` |
| `getStoredDeviceId()` / `setStoredDeviceId(id)` | 读写设备指纹 |
| `parseBrowser(ua?)` | 浏览器名称 + 版本 |
| `getTimezone()` | IANA 时区（如 `Asia/Shanghai`） |
| `getGeolocation()` | 异步定位，未授权返回 `null`，不阻塞主流程 |

## 自测页面

| 路径 | 验证点 |
|---|---|
| `/` | 运行时配置、全局外观配置（主题 / 尺寸 / 主题色）、登录态写入、路由跳转入口 |
| `/device` | 设备指纹、浏览器、时区、地理位置 |
| `/element-plus` | Element Plus 按需引入是否生效 |
| `/perm-test` | 页面权限（需 `user:demo:page`，无权限跳 `/403`）+ `v-permission` 按钮 |
| `/login` | 占位登录页，写入本地登录态以验证守卫 |
| 任意不存在路径 | 404 兜底 |

## 拉取后改造成自己的项目

- [ ] `package.json` 的 `name` / `version`
- [ ] `src/utils/constants.js` 的 `APP_TITLE`（同步改 `index.html` 的 `<title>`）
- [ ] `src/utils/constants.js` 的 `API_PREFIX`、`REQUEST_TIMEOUT_MS`
- [ ] `public/config.js` 的 `API_BASE_URL`
- [ ] 删除 `src/views/test/`，并移除 `router/routes.js` 中对应路由（保留 403 / 404 / login）
- [ ] 重写 `src/permissions.js`，登记自己的权限点
- [ ] 把 `src/views/login/index.vue` 换成真实登录（建议新增 `src/api/modules/auth.js`，成功后调用 `useAuth().setAuth(登录结果)`）
- [ ] 按需调整 `main.js`、`App.vue`、`request.js` 中与具体后端耦合的部分（刷新接口路径、`withCredentials`）

## 约定

- 一律使用 `@/` 别名引入 `src` 内模块。
- 支持权限的页面放 `asyncRoutes` 并标注 `meta.permission`；其余放 `constantRoutes`。
- 登录态只通过 `useAuth()` 读写，不要在业务里直接操作 store 字段。
- 新增权限点必须登记到 `src/permissions.js`，否则构建会失败。
- 新增 store 时在 `stores/index.js` 统一导出，持久化 key 用 `app:` 前缀。

## 已知限制

以下为当前版本的边界，使用前请知悉：

- **无 dev 代理**：`public/config.js` 指向绝对地址，开发时跨域依赖后端 CORS 配置（需允许 credentials 与精确 origin）。建议按需在 `vite.config.js` 增加 `server.proxy`。
- **无 layout 与菜单**：未内置侧边栏 / 顶栏 / 面包屑，权限路由尚未做"按权限动态注册 + 菜单派生"。
- **Access Token 存 localStorage**：存在 XSS 风险。若安全要求高，建议改为仅内存保存（从 `user.js` 的 `pick` 中去掉 `token`）并依赖 HttpOnly Cookie 刷新。
- **仅支持根路径部署**：`index.html` 中 `/config.js`、`/favicon.ico` 为绝对路径，部署到子路径需改为 `%BASE_URL%config.js` 等并配置 `build.base`。
- **未内置 lint / 单测 / 分包**：正式项目建议补充 ESLint + Vitest，并为 Element Plus 配置 `build.rollupOptions.output.manualChunks`。
