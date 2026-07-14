declare module '*.css' {
  const content: string
  export default content
}

declare function GM_registerMenuCommand(name: string, fn: () => void): void
