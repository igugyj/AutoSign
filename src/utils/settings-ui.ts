import { getSettings, saveSettings, clearTodayRecords, defaultSettings, type Settings, type NotifyMode } from './settings'
import { log } from './log'
import { showToast } from './toast'
import { iconTimes, iconEraser, iconBell, iconCheckCircle } from './icons'
import css from '../style.css'

const LOG = '[AutoSign - Settings]'
let styleInjected = false

function injectStyles(): void {
  if (styleInjected) return
  const style = document.createElement('style')
  style.textContent = css
  document.head.appendChild(style)
  styleInjected = true
}

function removePanel(): void {
  const overlay = document.querySelector('.auto-sign-settings-overlay')
  if (overlay) overlay.remove()
}

function svgToHtml(svg: SVGSVGElement): string {
  const serializer = new XMLSerializer()
  return serializer.serializeToString(svg)
}

export function showSettingsPanel(): void {
  injectStyles()

  const existing = document.querySelector('.auto-sign-settings-overlay')
  if (existing) return

  const settings = getSettings()

  const overlay = document.createElement('div')
  overlay.className = 'auto-sign-settings-overlay'
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) removePanel()
  })

  const panel = document.createElement('div')
  panel.className = 'auto-sign-settings-panel'

  const title = document.createElement('div')
  title.className = 'auto-sign-settings-title'
  title.innerHTML = 'AutoSign <span style="color: #60a5fa; font-weight: 400;">设置</span>'

  const closeBtn = document.createElement('button')
  closeBtn.className = 'auto-sign-settings-close'
  closeBtn.innerHTML = svgToHtml(iconTimes())
  closeBtn.addEventListener('click', removePanel)

  title.appendChild(closeBtn)
  panel.appendChild(title)

  const group1 = document.createElement('div')
  group1.className = 'auto-sign-settings-group'
  group1.innerHTML = '<div class="auto-sign-settings-group-title">通知模式</div>'

  const options: { value: NotifyMode; label: string }[] = [
    { value: 'all', label: '显示所有通知（成功+失败）' },
    { value: 'essential', label: '只显示必要通知（仅成功）' },
  ]

  let selectedValue: NotifyMode = settings.notifyMode

  options.forEach(opt => {
    const row = document.createElement('label')
    row.className = 'auto-sign-settings-option'

    const radio = document.createElement('input')
    radio.type = 'radio'
    radio.name = 'auto-sign-notify'
    radio.value = opt.value
    radio.checked = opt.value === selectedValue
    radio.addEventListener('change', () => {
      if (radio.checked) {
        selectedValue = opt.value
        const s = getSettings()
        s.notifyMode = selectedValue
        saveSettings(s)
        log(`${LOG} notifyMode changed to: ${selectedValue}`)
      }
    })

    const label = document.createElement('span')
    label.textContent = opt.label

    row.appendChild(radio)
    row.appendChild(label)
    group1.appendChild(row)
  })

  panel.appendChild(group1)

  const group2 = document.createElement('div')
  group2.className = 'auto-sign-settings-group'

  const logRow = document.createElement('label')
  logRow.className = 'auto-sign-settings-option'

  const logCheck = document.createElement('input')
  logCheck.type = 'checkbox'
  logCheck.checked = settings.logging
  logCheck.addEventListener('change', () => {
    const s = getSettings()
    s.logging = logCheck.checked
    saveSettings(s)
  })

  const logLabel = document.createElement('span')
  logLabel.textContent = '打印日志到控制台'

  logRow.appendChild(logCheck)
  logRow.appendChild(logLabel)
  group2.appendChild(logRow)

  panel.appendChild(group2)

  const group3 = document.createElement('div')
  group3.className = 'auto-sign-settings-group'

  const testBtn = document.createElement('button')
  testBtn.className = 'auto-sign-settings-btn'
  testBtn.innerHTML = svgToHtml(iconBell()) + ' 测试通知'
  testBtn.addEventListener('click', () => {
    try {
      showToast({ text: '测试通知', success: true })
    } catch (e) {
      log(`${LOG} Test notification error: ${e}`)
    }
  })

  group3.appendChild(testBtn)

  const clearBtn = document.createElement('button')
  clearBtn.className = 'auto-sign-settings-btn'
  clearBtn.innerHTML = svgToHtml(iconEraser()) + ' 清除今日签到记录'
  clearBtn.addEventListener('click', () => {
    clearTodayRecords()
    log(`${LOG} Today records cleared`)
    clearBtn.innerHTML = svgToHtml(iconCheckCircle()) + ' 已清除'
    setTimeout(() => {
      clearBtn.innerHTML = svgToHtml(iconEraser()) + ' 清除今日签到记录'
    }, 2000)
  })

  group3.appendChild(clearBtn)
  panel.appendChild(group3)

  const footer = document.createElement('div')
  footer.className = 'auto-sign-settings-footer'

  const closeFooterBtn = document.createElement('button')
  closeFooterBtn.className = 'auto-sign-settings-close-btn'
  closeFooterBtn.textContent = '关闭'
  closeFooterBtn.addEventListener('click', removePanel)

  footer.appendChild(closeFooterBtn)
  panel.appendChild(footer)

  overlay.appendChild(panel)
  document.body.appendChild(overlay)
}

if (typeof GM_registerMenuCommand !== 'undefined') {
  GM_registerMenuCommand('AutoSign 设置', showSettingsPanel)
}
