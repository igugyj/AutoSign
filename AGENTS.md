# AutoSign

油猴自动签到框架，TypeScript + Rollup，构建为单 `.user.js`。

## Build

```bash
npm run build     # → dist/auto-sign.user.js
npm run dev       # 监听模式
```

无测试 / lint / typecheck 命令。

CI (`.github/workflows/build.yml`): 手动触发 → `npm ci && npm run build` → force-push 到 `dist` 分支。

## Architecture

```
src/
├── index.ts         入口：注册模块 → 启动调度器
├── style.css        所有 CSS 集中于此
├── i18n.ts          UI 展示文字集中管理
├── core/
│   ├── types.ts     SiteModule + ModuleInfo + SignInStatus
│   ├── registry.ts  registerModule() + getModules()
│   └── runner.ts    页面 match → detect → signIn, 30s interval
├── sites/
│   ├── touchgal/    API 优先 (POST /api/user/status/check-in), DOM 降级
│   └── a3asmr/      纯 API (fetch /mission → 提取 dtapi → POST REST)
├── ui/              标签面板: settings / module-info / about
└── utils/           dom, toast, icons (内联 SVG), log, settings, storage
```

## Adding a site

1. `src/sites/<name>/config.ts` — 选择器 / API 端点
2. `src/sites/<name>/index.ts` — 实现 `SiteModule`（含 `info: MODULE_INFO`）
3. `src/index.ts` — `import` + `registerModule()`
4. `rollup.config.js` — banner 追加 `@match`

### SiteModule

```typescript
interface SiteModule {
  id: string
  match: string | string[]
  info?: ModuleInfo          // 带元数据供面板显示
  detect(): Promise<SignInStatus>
  signIn(): Promise<boolean>
}
```

`MODULE_INFO` 在每个站点文件的模块级定义，含 `name`/`match`/`type`/`author`/`updated`/`version`/`description`/`notes`。

## Sign-in state (localStorage)

- Key: `auto-sign_sign_{siteId}_{yyyy-mm-dd}`
- 签到成功或 `detect` 返回 `already_done` 时才写入
- 检查到记录则跳过该模块

## Styling

- 所有 CSS 在 `src/style.css`，无内联样式
- 图标：`src/utils/icons.ts`（内联 SVG），无 CDN
- 颜色：白色 + `#60a5fa` 点缀

## Toast

slide-in (0.3s) → 停留 3s → fade-out (opacity 0.5s) → remove at 3.5s。
成功：蓝色边框；失败：红色边框。

## Rollup quirks

- `css-string` 插件：`.css` 文件转为 JS 字符串，运行时注入
- `version-replace` 插件：`__APP_VERSION__` → `package.json` 的 version
- `module-separator` 插件：构建产物中用 `/* ----- [<name>] ----- */` 包裹每个站点模块
- `@match` 规则在 banner 中，需手动添加
- 无额外 bundle 拆分

## clickElement

`src/utils/dom.ts` — 依次 dispatch `mousedown` → `mouseup` → `click`（原生 `MouseEvent`, bubbles: true），不直接用 `el.click()`。

## 设置

- Tampermonkey 菜单 → "AutoSign 面板"
- 通知模式：`all`（全部显示）/ `essential`（仅成功）
- 日志开关：控制台 `[AutoSign - *]` 格式输出

## 签到策略

- `runner.ts` 的 `pendingLocks`（Set）防止同一模块并发 `handleModule`
- 30s interval 重试未签到模块
- 每个站点模块按自己方式签到（API 或 DOM），不做统一请求封装
