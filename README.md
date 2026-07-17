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

无 lint / test / typecheck 命令。

## 架构

```
src/
├── index.ts       入口 → 注册模块 → 启动调度器
├── style.css      所有 CSS 集中于此
├── i18n.ts        UI 展示文字集中管理
├── core/          框架核心（types / registry / runner）
├── sites/         站点模块（列表见 docs/sites.md）
├── ui/            标签面板（设置 / 模块信息 / 关于）
└── utils/         通用工具（dom / toast / icons / log / settings / storage）
```

## 添加新站点

1. 创建 `src/sites/<name>/config.ts` — 选择器和 API 端点
2. 创建 `src/sites/<name>/index.ts` — 实现 `SiteModule` 接口（含 `info: MODULE_INFO`）
3. 在 `src/index.ts` 中 `import` 并 `registerModule()`
4. 在 `rollup.config.js` 的 banner 中追加 `@match` 规则

## 签到状态

- 存储：`localStorage`
- Key：`auto-sign_sign_{siteId}_{yyyy-mm-dd}`
- 签到成功或 `detect` 返回 `already_done` 时才写入；当日已签则跳过

## 配置

点击 Tampermonkey 菜单 → **AutoSign 面板**：

- **设置**标签：通知模式（全部 / 仅成功）、日志开关
- **模块信息**标签：查看各站点元数据（展开详情、标题跳转站点）
- **关于**标签：版本、仓库、反馈 Issues
