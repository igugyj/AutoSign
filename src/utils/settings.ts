export type NotifyMode = 'all' | 'essential'

export interface Settings {
  notifyMode: NotifyMode
  logging: boolean
}

const SETTINGS_KEY = 'auto-sign_settings'

export const defaultSettings: Settings = {
  notifyMode: 'all',
  logging: true,
}

export function getSettings(): Settings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY)
    if (raw) {
      return { ...defaultSettings, ...JSON.parse(raw) }
    }
  } catch { /* ignore */ }
  return { ...defaultSettings }
}

export function saveSettings(settings: Settings): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
}

export function clearTodayRecords(): void {
  const prefix = 'auto-sign_sign_'
  const today = new Date().toISOString().slice(0, 10)
  const keysToRemove: string[] = []
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)
    if (key && key.startsWith(prefix) && key.includes(today)) {
      keysToRemove.push(key)
    }
  }
  keysToRemove.forEach(key => localStorage.removeItem(key))
}
