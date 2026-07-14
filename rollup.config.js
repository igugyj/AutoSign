import typescript from '@rollup/plugin-typescript'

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
// @namespace    https://github.com/anomalyco/auto-sign
// @version      1.0.0
// @description  自动签到框架 - TouchGal + 爱上ASMR
// @author       anomalyco
// @match        https://www.touchgal.ink/*
// @match        https://www.a3asmr.com/*
// @icon         https://www.touchgal.ink/favicon.ico
// @grant        GM_registerMenuCommand
// @run-at       document-idle
// ==/UserScript==`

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
    typescript(),
  ],
}
