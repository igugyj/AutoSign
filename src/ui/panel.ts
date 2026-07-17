import { STRINGS } from '../i18n'
import { createSettingsContent } from './settings'
import { createModulesContent } from './module-info'
import { createAboutContent } from './about'
import { iconTimes } from '../utils/icons'
import css from '../style.css'

let styleInjected = false

function injectStyles(): void {
  if (styleInjected) return
  const style = document.createElement('style')
  style.textContent = css
  document.head.appendChild(style)
  styleInjected = true
}

function removePanel(): void {
  const overlay = document.querySelector('.auto-sign-panel-overlay')
  if (overlay) overlay.remove()
}

function svgToHtml(svg: SVGSVGElement): string {
  const serializer = new XMLSerializer()
  return serializer.serializeToString(svg)
}

function showPanel(): void {
  injectStyles()

  const existing = document.querySelector('.auto-sign-panel-overlay')
  if (existing) return

  const overlay = document.createElement('div')
  overlay.className = 'auto-sign-panel-overlay'
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) removePanel()
  })

  const panel = document.createElement('div')
  panel.className = 'auto-sign-panel'

  const title = document.createElement('div')
  title.className = 'auto-sign-panel-title'
  title.textContent = STRINGS.panel.title

  const closeBtn = document.createElement('button')
  closeBtn.className = 'auto-sign-panel-close'
  closeBtn.innerHTML = svgToHtml(iconTimes())
  closeBtn.addEventListener('click', removePanel)

  title.appendChild(closeBtn)
  panel.appendChild(title)

  const tabNames = [STRINGS.panel.tabSettings, STRINGS.panel.tabModules, STRINGS.panel.tabAbout]
  const tabContentCreators = [createSettingsContent, createModulesContent, createAboutContent]

  const tabs = document.createElement('div')
  tabs.className = 'auto-sign-panel-tabs'

  const contentArea = document.createElement('div')
  contentArea.className = 'auto-sign-panel-content'

  let activeIndex = 0

  function switchTab(index: number): void {
    activeIndex = index
    tabEls.forEach((el, i) => {
      el.classList.toggle('auto-sign-panel-tab--active', i === index)
    })
    contentArea.innerHTML = ''
    const frag = tabContentCreators[index]()
    contentArea.appendChild(frag)
  }

  const tabEls: HTMLElement[] = []
  tabNames.forEach((name, i) => {
    const tab = document.createElement('button')
    tab.className = 'auto-sign-panel-tab'
    tab.textContent = name
    tab.addEventListener('click', () => switchTab(i))
    tabs.appendChild(tab)
    tabEls.push(tab)
  })

  panel.appendChild(tabs)
  panel.appendChild(contentArea)

  overlay.appendChild(panel)
  document.body.appendChild(overlay)

  switchTab(0)
}

if (typeof GM_registerMenuCommand !== 'undefined') {
  GM_registerMenuCommand(STRINGS.panel.menuCommand, showPanel)
}
