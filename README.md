# vueTemplate — Vue 3 前端模板

通用后台前端模板，开新项目时直接拉取复用。已内置 **Pinia（持久化）、Vue Router（登录守卫）、axios 封装、Element Plus（按需引入 + 中文）、全局外观配置、设备信息采集**，并附带一组自测页面。

> 目标：可靠、可扩展、精简有效。除 `src/views/test/` 外，模板自身不包含任何业务代码。

## 技术栈

| 依赖 | 版本 | 说明 |
|---|---|---|
| Vue | 3.5 | `<script setup>` 组合式 API |
| Vite | 7.x | 构建工具（Node `^20.19.0 \|\| >=22.12.0`） |
| Element Plus | 2.14 | 按需引入 + 中文 locale |
| Pinia | 3.x | 状态仓库，配 `pinia-plugin-persistedstate` 持久化 |
| Vue Router | 4.6 | `createWebHistory` + 全局登录守卫 |
| Axios | 1.x | 统一 `Result<T>` 解包、401 自动刷新、Blob 直通 |
| device-fingerprint-js | 1.x | 设备指纹（启动时采集，用于刷新 token） |

## 快速开始

```bash
npm install
npm run dev        # 启动开发服务器
npm run build      # 构建
npm run preview    # 预览构建产物
```

启动后打开 `/`，首页即模板自测索引。

## 目录结构

```
├── index.html                # 入口；含首屏应用外观配置的内联脚本（防暗色闪白）
├── vite.config.js            # @ 别名、Element Plus 按需引入
├── jsconfig.json             # @/* 路径映射（编辑器提示）
├── public/
│   └── config.js             # 运行时配置（打包后可直接改 dist/config.js）
└── src/
    ├── main.js               # 应用入口：pinia / router / 暗色变量 / 启动采集设备信息
    ├── App.vue               # ElConfigProvider（locale + 全局尺寸）+ 路由出口
    ├── api/
    │   └── AuthApi.js        # 刷新 token 接口（refreshClient + 设备指纹）
    ├── composables/
    │   └── useAuth.js        # 登录态统一读写入口（setAuth / clearAuth）
    ├── router/
    │   └── index.js          # 路由表 + 全局守卫 + 页面标题
    ├── stores/
    │   ├── index.js          # pinia 实例 + 持久化插件 + 统一导出
    │   └── modules/
    │       ├── app.js        # 全局配置（外观）：配色方案 / 组件尺寸
    │       ├── device.js     # 设备指纹 / 浏览器 / 时区 / 地理位置
    │       └── user.js       # Access Token + 用户信息
    ├── utils/
    │   └── request.js        # axios 实例 + 拦截器（Result 解包 / 401 刷新 / Blob 直通）
    └── views/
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

`utils/request.js` 读取 `window.__APP_CONFIG__?.API_BASE_URL`，缺失时回退 `/api`。
⚠ 该文件是公开的，**不要放密钥**。

### 2. 状态仓库与持久化

| store | persist key | 持久化内容 |
|---|---|---|
| `useAppStore` | `app:config` | 外观配置（`size`、`schemeId`） |
| `useDeviceStore` | `app:device` | 仅 `deviceId` |
| `useUserStore` | `app:user` | 仅 `token`、`userInfo`（`pick` 白名单） |

- 统一从 `@/stores` 引入，`stores/index.js` 用 `export *` 汇总。
- 持久化 key 带 `app:` 前缀，避免同域多项目互相覆盖。

### 3. 路由与登录守卫

路由表直接写在 `router/index.js` 中，`/` 为首页，末尾 `/:pathMatch(.*)*` 为 404 兜底。`beforeEach` 顺序：

1. `meta.requiresAuth` 为真且无 token → `/login?redirect=原路径`
2. 已登录访问 `/login` → 回首页

`afterEach` 设置 `document.title`（`页面名 - APP_TITLE`），并配置了 `scrollBehavior`。页面标题后缀 `APP_TITLE` 定义在 `router/index.js` 顶部，修改时同步改 `index.html` 的 `<title>`。

路由 meta 字段：

| 字段 | 类型 | 说明 |
|---|---|---|
| `title` | string | 页面标题 |
| `requiresAuth` | boolean | 是否要求登录（默认不要求） |

### 4. axios 封装

- **统一约定**：后端返回 `{ code, message, data }`；`code === 200` 时拦截器返回**整个 Result 对象**，因此 `const res = await api(); res.data` 才是业务数据。
- **401 自动刷新**：单例 promise，多个并发 401 只发起一次刷新；刷新成功后重试原请求，失败则清登录态并跳 `/login?redirect=`（并发失败只提示一次）。
- **刷新接口**：`POST /refreshToken`（body `{ deviceId }`），由 `api/AuthApi.js` 使用独立实例 `refreshClient`（无拦截器，避免循环）发起，成功后通过 `useAuth().setAuth()` 回写 token。
- **Blob 直通**：`responseType` 为 `blob` / `arraybuffer` 时原样返回 `AxiosResponse`，文件下载不会被 Result 解包破坏。
- **凭证**：`withCredentials: true`，用于携带 HttpOnly 的 RefreshToken Cookie。
- **超时**：`REQUEST_TIMEOUT_MS`（默认 100000ms）定义在 `utils/request.js`。

### 5. Element Plus

- `unplugin-vue-components` + `unplugin-auto-import` 按需引入，模板里直接写 `<el-button>` 即可，无全量引入。
- `App.vue` 用 `ElConfigProvider` 下发 **中文 locale** 与**全局组件尺寸**。
- 在 `.js` 中使用函数式 API（如 `ElMessage`）时，显式 import 并引入样式（参见 `utils/request.js`）。
- `@element-plus/icons-vue` 已声明，可直接 `import { Search } from '@element-plus/icons-vue'` 使用。

### 6. 全局配置（外观）

由 `useAppStore` 统一管理，作用于根节点 CSS 变量，全局即时生效并持久化：

| 字段 | 取值 | 效果 |
|---|---|---|
| `schemeId` | 见 `SCHEMES`（亮/暗 × 蓝/绿/红/紫，共 8 套） | 切换 `html.dark` 并覆盖主题色 |
| `size` | `large` / `default` / `small` | 经 `ElConfigProvider` 下发为全局组件尺寸 |

主题色会派生 `--el-color-primary-light-3/5/7/8/9`、`--el-color-primary-dark-2`（算法与 Element Plus 的 SCSS 规则一致）。
`index.html` 中有一段内联脚本，在首屏渲染前读取 `app:config` 套用主题，避免暗色模式闪白。

### 7. 设备信息

`useDeviceStore` 在 `main.js` 启动时调用 `collect()` 自动采集，并持久化 `deviceId`：

| 成员 | 说明 |
|---|---|
| `deviceId` | 设备指纹；`ensureDeviceId()` 优先读取历史 `localStorage['device_id']`，否则用 `device-fingerprint-js` 生成 |
| `browser` | 浏览器名称 + 版本 |
| `timezone` | IANA 时区（如 `Asia/Shanghai`） |
| `geolocation` | 经纬度与精度，未授权为 `null`，不阻塞主流程 |
| `loading` / `ready` | 采集状态 |

## 自测页面

| 路径 | 验证点 |
|---|---|
| `/` | 运行时配置、全局外观配置（配色方案 / 尺寸）、登录态写入、路由跳转入口 |
| `/device` | 设备指纹、浏览器、时区、地理位置 |
| `/element-plus` | Element Plus 按需引入是否生效 |
| `/login` | 占位登录页，写入本地登录态以验证守卫 |
| 任意不存在路径 | 404 兜底 |

## 拉取后改造成自己的项目

- [ ] `package.json` 的 `name` / `version`
- [ ] `router/index.js` 的 `APP_TITLE`（同步改 `index.html` 的 `<title>`）
- [ ] `public/config.js` 的 `API_BASE_URL`
- [ ] `utils/request.js` 的 `REQUEST_TIMEOUT_MS`、刷新接口路径、`withCredentials`
- [ ] 删除 `src/views/test/`，并移除 `router/index.js` 中对应路由（保留 404 / login）
- [ ] 把 `src/views/login/index.vue` 换成真实登录（建议在 `src/api/AuthApi.js` 中补充登录接口，成功后调用 `useAuth().setAuth(登录结果)`）

## 约定

- 一律使用 `@/` 别名引入 `src` 内模块。
- 登录态只通过 `useAuth()` 读写，不要在业务里直接操作 store 字段。
- 新增 store 时在 `stores/index.js` 统一导出，持久化 key 用 `app:` 前缀。

## 已知限制

- **无 dev 代理**：`public/config.js` 指向绝对地址，开发时跨域依赖后端 CORS 配置（需允许 credentials 与精确 origin）。建议按需在 `vite.config.js` 增加 `server.proxy`。
- **无 layout 与菜单**：未内置侧边栏 / 顶栏 / 面包屑。
- **Access Token 存 localStorage**：存在 XSS 风险。若安全要求高，建议改为仅内存保存（从 `user.js` 的 `pick` 中去掉 `token`）并依赖 HttpOnly Cookie 刷新。
- **地理位置授权**：启动时采集会触发浏览器定位授权提示；不需要时可在 `main.js` 去掉启动采集，或调整 `device.js` 的 `collect`。
- **仅支持根路径部署**：`index.html` 中 `/config.js`、`/favicon.ico` 为绝对路径，部署到子路径需改为 `%BASE_URL%config.js` 等并配置 `build.base`。
- **未内置 lint / 单测 / 分包**：正式项目建议补充 ESLint + Vitest，并为 Element Plus 配置 `build.rollupOptions.output.manualChunks`。
