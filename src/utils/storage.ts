import { log } from './log'

const LOG = '[AutoSign - Storage]'
const KEY_PREFIX = 'auto-sign_sign'

function todayKey(siteId: string): string {
  const date = new Date().toISOString().slice(0, 10)
  return `${KEY_PREFIX}_${siteId}_${date}`
}

export function isSignedInToday(siteId: string): boolean {
  const result = localStorage.getItem(todayKey(siteId)) !== null
  log(`${LOG} ${siteId} signed in today: ${result}`)
  return result
}

export function markSignedInToday(siteId: string): void {
  localStorage.setItem(todayKey(siteId), '1')
  log(`${LOG} ${siteId} marked as signed in today`)
}
