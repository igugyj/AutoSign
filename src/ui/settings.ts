import { STRINGS } from '../i18n'
import { getSettings, saveSettings, clearTodayRecords, type NotifyMode } from '../utils/settings'
import { log } from '../utils/log'
import { showToast } from '../utils/toast'
import { iconEraser, iconBell, iconCheckCircle } from '../utils/icons'

const LOG = '[AutoSign - Settings]'

function svgToHtml(svg: SVGSVGElement): string {
  const serializer = new XMLSerializer()
  return serializer.serializeToString(svg)
}

export function createSettingsContent(): DocumentFragment {
  const frag = document.createDocumentFragment()
  const settings = getSettings()

  const group1 = document.createElement('div')
  group1.className = 'auto-sign-settings-group'
  group1.innerHTML = `<div class="auto-sign-settings-group-title">${STRINGS.settings.groupNotify}</div>`

  const options: { value: NotifyMode; label: string }[] = [
    { value: 'all', label: STRINGS.settings.optionAll },
    { value: 'essential', label: STRINGS.settings.optionEssential },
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

  frag.appendChild(group1)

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
  logLabel.textContent = STRINGS.settings.logLabel

  logRow.appendChild(logCheck)
  logRow.appendChild(logLabel)
  group2.appendChild(logRow)

  frag.appendChild(group2)

  const group3 = document.createElement('div')
  group3.className = 'auto-sign-settings-group'

  const testBtn = document.createElement('button')
  testBtn.className = 'auto-sign-settings-btn'
  testBtn.innerHTML = svgToHtml(iconBell()) + ` ${STRINGS.settings.btnTest}`
  testBtn.addEventListener('click', () => {
    try {
      showToast({ text: STRINGS.settings.toastTest, success: true })
    } catch (e) {
      log(`${LOG} Test notification error: ${e}`)
    }
  })

  group3.appendChild(testBtn)

  const clearBtn = document.createElement('button')
  clearBtn.className = 'auto-sign-settings-btn'
  clearBtn.innerHTML = svgToHtml(iconEraser()) + ` ${STRINGS.settings.btnClear}`
  clearBtn.addEventListener('click', () => {
    clearTodayRecords()
    log(`${LOG} Today records cleared`)
    clearBtn.innerHTML = svgToHtml(iconCheckCircle()) + ` ${STRINGS.settings.btnCleared}`
    setTimeout(() => {
  clearBtn.innerHTML = svgToHtml(iconEraser()) + ` ${STRINGS.settings.btnClear}`
    }, 2000)
  })

  group3.appendChild(clearBtn)
  frag.appendChild(group3)

  return frag
}
