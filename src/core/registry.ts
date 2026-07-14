import type { SiteModule } from './types'
import { log } from '../utils/log'

const modules: SiteModule[] = []

export function registerModule(mod: SiteModule): void {
  modules.push(mod)
  log(`[AutoSign] Module registered: ${mod.id}`)
}

export function getModules(): SiteModule[] {
  return modules
}
