export type SignInStatus = 'already_done' | 'ready' | 'not_logged_in' | 'not_applicable'

export interface ModuleInfo {
  name: string
  match: string | string[]
  type: 'api' | 'dom' | 'api+dom'
  author: string
  authorUrl?: string
  updated: string
  version?: string
  description?: string
  notes?: string
}

export interface SiteModule {
  id: string
  match: string | string[]
  info?: ModuleInfo
  detect(): Promise<SignInStatus>
  signIn(): Promise<boolean>
}
