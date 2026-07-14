# AutoSign

油猴自动签到框架，TypeScript + Rollup，构建为单文件 `.user.js`。

## Build

```bash
npm run build     # 产出 dist/auto-sign.user.js
npm run dev       # 监听模式，自动重新构建
```

产物直接拖入 Tampermonkey 使用。

## Architecture

```
src/
├── index.ts        入口：注入 style.css → 启动调度器
├── style.css       所有 CSS 集中于此（不分散到模块）
├── core/
│   ├── types.ts    SiteModule 接口定义
│   ├── registry.ts 模块注册表
│   └── runner.ts   调度器：match → detect → signIn
├── sites/
│   └── touchgal/
│       ├── index.ts  签到实现
│       └── config.ts 选择器常量
└── utils/
    ├── dom.ts       DOM 工具（waitForElement, clickElement）
    └── toast.ts     Toast 创建（引用 style.css 中的类名）
```

## Daily sign-in state

- Store: `localStorage`
- Key: `auto-sign_sign_{siteId}_{yyyy-mm-dd}`
- If today's record exists, the module is skipped entirely (no detect, no DOM interaction)
- Record is written only on sign-in success; failure keeps the slot open for retry on next page load

## Adding a new site

1. Create `src/sites/<site>/config.ts` with URL match and selectors
2. Create `src/sites/<site>/index.ts` implementing `SiteModule` interface
3. Register in `src/core/registry.ts`
4. Add `@match` rule in `src/index.ts` banner

## SiteModule interface

```typescript
interface SiteModule {
  id: string
  match: string | string[]
  detect(): Promise<'already_done' | 'ready' | 'not_logged_in' | 'not_applicable'>
  signIn(): Promise<boolean>
}
```

Sign-in is DOM-based (detect elements + simulate click), not API calls.

## TouchGal module

- **Logged in detection**: `[data-slot="trigger"][aria-haspopup="true"]` user avatar
- **Sign-in status**: Open dropdown → find `[data-key="check"]` menu item
  - `aria-disabled="true"` or text "签到过啦" → already done
  - Text "今日签到" → ready
- **Sign-in action**: Click `[data-key="check"]` menu item
- **Not logged in**: Avatar trigger not present → skip silently

## Style rules

- All CSS in `src/style.css` only, no inline styles
- Colors: white (`#ffffff`), light blue accent (`#60a5fa`)
- Icons: Font Awesome CDN (`fa-check-circle` success, `fa-times-circle` failure — no emoji)
- Toast position: fixed bottom-right, rounded, shadow

## Toast animation sequence

| Phase | Time | Action |
|---|---|---|
| Slide in | 0s → 0.3s | `translateX(100%)` → `translateX(0)` |
| Text fold | 2s → 2.3s | `max-width` → 0, collapse text |
| Slide left | 2.3s → 2.8s | `translateX` → left to icon only |
| Fade out | 4s → 4.5s | `opacity` → 0 |
| Remove | 4.5s | DOM remove |

Success: show toast with "签到成功" text.
Failure: show toast with "签到失败" text, accent border in light red.
Skip (already done / not logged in): no toast, no notification at all.
