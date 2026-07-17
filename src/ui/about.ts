import { STRINGS } from '../i18n'

export function createAboutContent(): DocumentFragment {
  const frag = document.createDocumentFragment()
  const VERSION = '__APP_VERSION__'

  const about = document.createElement('div')
  about.className = 'auto-sign-about'

  const rows: { label: string; value: string; link?: string }[] = [
    { label: STRINGS.about.labelVersion, value: VERSION },
    { label: STRINGS.about.labelRepo, value: 'igugyj/AutoSign', link: 'https://github.com/igugyj/AutoSign' },
    { label: STRINGS.about.labelAuthor, value: 'Pfolg' },
    { label: STRINGS.about.labelFeedback, value: 'GitHub Issues', link: 'https://github.com/igugyj/AutoSign/issues' },
    { label: STRINGS.about.labelLicense, value: 'MIT' },
  ]

  rows.forEach(r => {
    const row = document.createElement('div')
    row.className = 'auto-sign-about-row'

    const label = document.createElement('span')
    label.className = 'auto-sign-about-label'
    label.textContent = r.label

    const value = document.createElement('span')
    value.className = 'auto-sign-about-value'
    if (r.link) {
      const a = document.createElement('a')
      a.className = 'auto-sign-about-link'
      a.href = r.link
      a.target = '_blank'
      a.textContent = r.value
      value.appendChild(a)
    } else {
      value.textContent = r.value
    }

    row.appendChild(label)
    row.appendChild(value)
    about.appendChild(row)
  })

  frag.appendChild(about)
  return frag
}
