import { getSettings } from './settings'

export function log(...args: unknown[]): void {
  if (getSettings().logging) {
    console.log(...args)
  }
}
