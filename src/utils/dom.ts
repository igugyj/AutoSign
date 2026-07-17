import { log } from './log'

const LOG = '[AutoSign - DOM]'

export function waitForElement(selector: string, timeout = 8000): Promise<Element | null> {
  log(`${LOG} Waiting for element: ${selector} (timeout: ${timeout}ms)`)

  return new Promise(resolve => {
    const existing = document.querySelector(selector)
    if (existing) {
      log(`${LOG} Element found immediately: ${selector}`)
      resolve(existing)
      return
    }

    const observer = new MutationObserver(() => {
      const el = document.querySelector(selector)
      if (el) {
        log(`${LOG} Element appeared: ${selector}`)
        observer.disconnect()
        resolve(el)
      }
    })
    observer.observe(document.body, { childList: true, subtree: true })

    setTimeout(() => {
      observer.disconnect()
      log(`${LOG} Element timeout: ${selector}`)
      resolve(null)
    }, timeout)
  })
}

export function clickElement(el: Element): void {
  if (el instanceof HTMLElement) {
    log(`${LOG} Clicking element: ${el.tagName.toLowerCase()}`)
    el.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }))
    el.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, cancelable: true }))
    el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
  } else {
    log(`${LOG} Cannot click non-HTMLElement: ${el.tagName}`)
  }
}
