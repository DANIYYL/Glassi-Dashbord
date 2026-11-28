import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { profile } from './config.js'

const T = {
  en: {
    title: 'About', sub: 'Who built this and where to find the code',
    resume: 'Portfolio', github: 'GitHub',
    pTitle: 'About this project',
    pText: 'A bilingual analytics and smart-home dashboard light and dark themes and soft motion. Charts are hand-drawn SVG.',
    source: 'View source', stack: 'Built with',
  },
  fa: {
    title: 'درباره', sub: 'سازنده و لینک کد پروژه',
    resume: 'رزومه', github: 'گیت‌هاب',
    pTitle: 'درباره‌ی این پروژه',
    pText: 'داشبورد برای تحلیل و خانه‌ی هوشمند، تم روشن و تیره و انیمیشن‌های نرم. نمودارها با SVG رسم شده‌اند.',
    source: 'مشاهده‌ی کد', stack: 'ساخته‌شده با',
  },
}
const STACK = ['React', 'Vite', 'SVG charts', 'CSS motion', 'EN / FA · RTL', 'GitHub Pages']

const GithubIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path fill="currentColor" stroke="none" d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.15-1.11-1.46-1.11-1.46-.9-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.89 1.52 2.34 1.08 2.9.83.09-.65.35-1.08.63-1.33-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.5 9.5 0 0 1 5 0c1.9-1.29 2.74-1.02 2.74-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2z" />
  </svg>
)
const ResumeIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5" />
  </svg>
)

export default function About() {
  const [host, setHost] = useState(null)
  const [lang, setLang] = useState('en')

  useEffect(() => {
    const el = document.getElementById('p-about')
    el.dataset.noi = ''
    setHost(el)
    const sync = () => setLang(document.documentElement.lang === 'fa' ? 'fa' : 'en')
    sync()
    window.addEventListener('page:about', sync) 
    return () => window.removeEventListener('page:about', sync)
  }, [])

  if (!host) return null
  const t = T[lang]

  return createPortal(
    <>
      <div className="head">
        <div>
          <h1><span>{t.title}</span></h1>
          <p className="in" style={{ '--d': '.9s' }}>{t.sub}</p>
        </div>
      </div>

      <section className="card ab in" style={{ '--d': '.8s' }}>
        <div className="ab-av">{profile.initials}</div>
        <div>
          <h2>{profile.name}</h2>
          <div className="ab-role">{profile.role[lang]}</div>
          <p>{profile.bio[lang]}</p>
          <div className="ab-btns">
            <a className="pillbtn prim" href={profile.resume} download>
              <ResumeIcon />{t.resume}
            </a>
            <a className="pillbtn" href={profile.github} target="_blank" rel="noopener noreferrer">
              <GithubIcon />{t.github}
            </a>
          </div>
        </div>
      </section>

      <div className="ovg2">
        <section className="card ab2 in" style={{ '--d': '1.05s' }}>
          <h2 className="t">{t.pTitle}</h2>
          <p>{t.pText}</p>
          <a className="pillbtn ab-link" href={profile.repo} target="_blank" rel="noopener noreferrer" style={{ width: 'fit-content' }}>
            <GithubIcon />{t.source}
          </a>
        </section>
        <section className="card in" style={{ '--d': '1.2s' }}>
          <h2 className="t">{t.stack}</h2>
          <div className="tags">{STACK.map((s) => <span key={s}>{s}</span>)}</div>
        </section>
      </div>
    </>,
    host
  )
}
