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

## 支持的站点

| 站点 | 模块 | 方式 | 作者 | 更新 |
|---|---|---|---|---|
| [TouchGal](https://www.touchgal.ink) | touchgal | API+DOM | [anomalyco](https://github.com/anomalyco) | 2026-07-14 |
| [爱上ASMR](https://www.a3asmr.com) | a3asmr | API | [anomalyco](https://github.com/anomalyco) | 2026-07-14 |

## 架构

```
src/
├── index.ts           入口 → 注册模块 → 启动调度器
├── core/              框架核心
│   ├── types.ts       类型定义
│   ├── registry.ts    模块注册表
│   └── runner.ts      调度器：URL 匹配 → detect → signIn
├── sites/             站点模块（可插拔）
│   ├── touchgal/      TouchGal 社区签到
│   │   ├── config.ts
│   │   └── index.ts
│   └── a3asmr/        爱上ASMR 每日签到
│       ├── config.ts
│       └── index.ts
└── utils/             通用工具
    ├── storage.ts     localStorage 签到记录
    ├── dom.ts         DOM 等待/点击
    ├── toast.ts       Toast 通知
    ├── settings.ts    用户设置
    ├── settings-ui.ts 设置面板 UI
    ├── log.ts         日志打印
    └── icons.ts       SVG 图标
```

## 添加新站点

1. 创建 `src/sites/<name>/config.ts` — 选择器和 API 端点
2. 创建 `src/sites/<name>/index.ts` — 实现 `SiteModule` 接口（含模块信息 `ModuleInfo`）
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
