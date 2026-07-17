import { STRINGS } from '../i18n'
import type { SiteModule, SignInStatus } from './types'
import { getModules } from './registry'
import { showToast } from '../utils/toast'
import { isSignedInToday, markSignedInToday } from '../utils/storage'
import { log } from '../utils/log'
import { getSettings } from '../utils/settings'

const pendingLocks = new Set<string>()

function urlMatches(url: string, pattern: string): boolean {
  if (pattern === '*') return true
  const regex = new RegExp('^' + pattern.replace(/\*/g, '.*') + '$')
  return regex.test(url)
}

function isSiteMatch(mod: SiteModule, url: string): boolean {
  const patterns = Array.isArray(mod.match) ? mod.match : [mod.match]
  return patterns.some(p => urlMatches(url, p))
}

async function handleModule(mod: SiteModule): Promise<void> {
  if (pendingLocks.has(mod.id)) {
    log(`[AutoSign] ${mod.id} already being processed, skip`)
    return
  }
  pendingLocks.add(mod.id)

  try {
    if (isSignedInToday(mod.id)) {
      log(`[AutoSign] ${mod.id} already signed in today, skip`)
      if (getSettings().notifyMode === 'all') {
        showToast({ text: STRINGS.toast.alreadyDone, success: true })
      }
      return
    }

    log(`[AutoSign] Detecting site: ${mod.id}`)

    let status: SignInStatus
    try {
      status = await mod.detect()
    } catch {
      log(`[AutoSign] Detect error on ${mod.id}, skip`)
      return
    }

    log(`[AutoSign] ${mod.id} status: ${status}`)

    if (status === 'already_done') {
      markSignedInToday(mod.id)
      if (getSettings().notifyMode === 'all') {
        showToast({ text: STRINGS.toast.alreadyDone, success: true })
      }
      return
    }

    if (status !== 'ready') return

    log(`[AutoSign] Signing in: ${mod.id}`)

    let success: boolean
    try {
      success = await mod.signIn()
    } catch {
      log(`[AutoSign] Sign-in error on ${mod.id}, skip`)
      return
    }

    log(`[AutoSign] ${mod.id} sign-in result: ${success}`)

    if (success) {
      markSignedInToday(mod.id)
      showToast({ text: STRINGS.toast.success, success: true })
    } else {
      if (getSettings().notifyMode === 'all') {
        showToast({ text: STRINGS.toast.failure, success: false })
      }
    }
  } finally {
    pendingLocks.delete(mod.id)
  }
}

function retryPending(): void {
  const url = window.location.href
  const modules = getModules()
  const pending = modules.filter(mod => isSiteMatch(mod, url) && !isSignedInToday(mod.id))
  if (pending.length === 0) return
  log(`[AutoSign] Retry scanning ${pending.length} pending module(s)`)
  pending.forEach(mod => handleModule(mod))
}

export function run(): void {
  const url = window.location.href
  log(`[AutoSign] Running on: ${url}`)

  const modules = getModules()
  const matched = modules.filter(mod => isSiteMatch(mod, url))

  if (matched.length === 0) {
    log(`[AutoSign] No matching module for URL, skip`)
    return
  }

  matched.forEach(mod => handleModule(mod))

  const INTERVAL_MS = 30000
  log(`[AutoSign] Starting interval scan every ${INTERVAL_MS / 1000}s`)
  setInterval(retryPending, INTERVAL_MS)
}
