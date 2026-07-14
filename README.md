# AutoSign

油猴自动签到框架，TypeScript + Rollup 构建，支持多站点模块化扩展。

## 快速开始

```bash
npm install
npm run build
```

产物 `dist/auto-sign.user.js` 直接拖入 Tampermonkey 使用。

## 开发

```bash
npm run dev     # 监听模式，自动重新构建
```

## 架构

```
src/
├── index.ts       入口 → 注册模块 → 启动调度器
├── core/          框架核心
├── sites/         站点模块（列表见 docs/sites.md）
└── utils/         通用工具
```

## 添加新站点

1. 创建 `src/sites/<name>/config.ts` — 选择器和 API 端点
2. 创建 `src/sites/<name>/index.ts` — 实现 `SiteModule` 接口
3. 在 `src/index.ts` 中 `import` 并 `registerModule()`
4. 在 `rollup.config.js` 的 banner 中追加 `@match` 规则

## 签到状态

- 存储：`localStorage`
- Key：`auto-sign_sign_{siteId}_{yyyy-mm-dd}`
- 当日已签则跳过；签到成功才写入

## 配置

点击 Tampermonkey 菜单 → **AutoSign 设置**：

- 通知模式：`all`（显示全部） / `essential`（仅成功）
- 打印日志：控制台输出调试信息
