import typescript from '@rollup/plugin-typescript'
import { readFileSync } from 'node:fs'

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf-8'))

function cssStringPlugin() {
  return {
    name: 'css-string',
    transform(code, id) {
      if (id.endsWith('.css')) {
        return { code: `export default ${JSON.stringify(code)}`, map: null }
      }
    }
  }
}

const userscriptHeader = `// ==UserScript==
// @name         AutoSign
// @namespace    https://github.com/igugyj/AutoSign
// @version      ${pkg.version}
// @description  自动签到框架
// @author       Pfolg
// @license      MIT
// @match        https://www.touchgal.pro/*
// @match        https://www.a3asmr.com/*
// @icon         https://www.touchgal.pro/favicon.ico
// @grant        GM_registerMenuCommand
// @run-at       document-idle
// ==/UserScript==`;

export default {
  input: 'src/index.ts',
  output: {
    file: 'dist/auto-sign.user.js',
    format: 'iife',
    banner: userscriptHeader,
    sourcemap: false,
  },
  plugins: [
    cssStringPlugin(),
    {
      name: 'version-replace',
      transform(code, id) {
        if (id.endsWith('/about.ts') || id.endsWith('\\about.ts')) {
          return { code: code.replace('__APP_VERSION__', pkg.version), map: null }
        }
      }
    },
    {
      name: 'module-separator',
      transform(code, id) {
        const m = id.replace(/\\/g, '/').match(/\/sites\/([^/]+)\/index\.ts$/)
        if (m) {
          return { code: `/* ----- [${m[1]}] ----- */\n${code}\n/* ----- [/${m[1]}] ----- */`, map: null }
        }
      }
    },
    typescript(),
  ],
}
