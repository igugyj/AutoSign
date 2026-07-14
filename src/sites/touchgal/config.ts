export const SELECTORS = {
  userMenuTrigger: 'button[data-slot="trigger"][aria-haspopup="true"]',
  checkinMenuItem: '[data-key="check"]',
} as const

export const CHECKIN_TEXT = {
  alreadyDone: '签到过啦',
  ready: '今日签到',
} as const

export const API = {
  session: '/api/user/session',
  checkIn: '/api/user/status/check-in',
} as const
