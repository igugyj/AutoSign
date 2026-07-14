function createSvgIcon(path: string): SVGSVGElement {
  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns, 'svg')
  svg.setAttribute('viewBox', '0 0 512 512')
  svg.setAttribute('width', '18')
  svg.setAttribute('height', '18')
  const p = document.createElementNS(ns, 'path')
  p.setAttribute('d', path)
  svg.appendChild(p)
  return svg
}

export function iconCheckCircle(className?: string): SVGSVGElement {
  const svg = createSvgIcon('M256 512A256 256 0 1 0 256 0a256 256 0 1 0 0 512zM369 209L241 337c-9.4 9.4-24.6 9.4-33.9 0l-64-64c-9.4-9.4-9.4-24.6 0-33.9s24.6-9.4 33.9 0l47 47L335 175c9.4-9.4 24.6-9.4 33.9 0s9.4 24.6 0 33.9z')
  if (className) svg.classList.add(className)
  return svg
}

export function iconTimesCircle(className?: string): SVGSVGElement {
  const svg = createSvgIcon('M256 512A256 256 0 1 0 256 0a256 256 0 1 0 0 512zM175 175c9.4-9.4 24.6-9.4 33.9 0l47 47 47-47c9.4-9.4 24.6-9.4 33.9 0s9.4 24.6 0 33.9l-47 47 47 47c9.4 9.4 9.4 24.6 0 33.9s-24.6 9.4-33.9 0l-47-47-47 47c-9.4 9.4-24.6 9.4-33.9 0s-9.4-24.6 0-33.9l47-47-47-47c-9.4-9.4-9.4-24.6 0-33.9z')
  if (className) svg.classList.add(className)
  return svg
}

export function iconTimes(className?: string): SVGSVGElement {
  const svg = createSvgIcon('M342.6 150.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L192 210.7 86.6 105.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3L146.7 256 41.4 361.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L192 301.3 297.4 406.6c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L237.3 256 342.6 150.6z')
  if (className) svg.classList.add(className)
  return svg
}

export function iconEraser(className?: string): SVGSVGElement {
  const svg = createSvgIcon('M290.7 57.4L57.4 290.7c-25 25-25 65.5 0 90.5l80 80c12 12 28.3 18.7 45.3 18.7H432c13.3 0 24-10.7 24-24s-10.7-24-24-24H278.6l193.4-193.4c25-25 25-65.5 0-90.5l-80-80c-25-25-65.5-25-90.5 0z')
  if (className) svg.classList.add(className)
  return svg
}

export function iconBell(className?: string): SVGSVGElement {
  const svg = createSvgIcon('M224 0c-17.7 0-32 14.3-32 32V51.2C119 66 64 130.6 64 208v18.8c0 47-17.3 92.4-48.5 127.6l-7.4 8.3c-8.4 9.4-10.4 22.9-5.3 34.4S19.4 416 32 416H416c12.6 0 24-7.4 29.2-18.9s3.1-25-5.3-34.4l-7.4-8.3C401.3 319.2 384 273.9 384 226.8V208c0-77.4-55-142-128-156.8V32c0-17.7-14.3-32-32-32zM288 448H160c0 35.3 28.7 64 64 64s64-28.7 64-64z')
  if (className) svg.classList.add(className)
  return svg
}
