import css from '../style.css'
import { log } from './log'
import { iconCheckCircle, iconTimesCircle } from './icons'

const LOG = '[AutoSign - Toast]'
let styleInjected = false

function injectStyles(): void {
  if (styleInjected) return
  const style = document.createElement('style')
  style.textContent = css
  document.head.appendChild(style)
  styleInjected = true
  log(`${LOG} Styles injected`)
}

export interface ToastOptions {
  text: string
  success: boolean
}

export function showToast(options: ToastOptions): void {
  log(`${LOG} Showing: ${options.text}`)

  injectStyles()

  const existing = document.querySelector('.auto-sign-toast')
  if (existing) existing.remove()

  const toast = document.createElement('div')
  toast.className = 'auto-sign-toast' + (options.success ? '' : ' auto-sign-toast--failure')

  const icon = options.success
    ? iconCheckCircle('auto-sign-toast__icon--success')
    : iconTimesCircle('auto-sign-toast__icon--failure')
  icon.classList.add('auto-sign-toast__icon')

  const text = document.createElement('span')
  text.className = 'auto-sign-toast__text'
  text.textContent = options.text

  toast.appendChild(icon)
  toast.appendChild(text)
  document.body.appendChild(toast)

  setTimeout(() => {
    log(`${LOG} Fading out`)
    toast.classList.add('auto-sign-toast--fade-out')
  }, 3000)

  setTimeout(() => {
    log(`${LOG} Removed from DOM`)
    toast.remove()
  }, 3500)
}
