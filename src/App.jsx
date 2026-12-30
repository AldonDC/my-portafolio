import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { content, heroPoster, links, logos, paperFigure, photos } from './data.js'
import Fleet from './components/Fleet.jsx'
import LidarScene from './components/LidarScene.jsx'
import NextStop from './components/NextStop.jsx'
import Photo from './components/Photo.jsx'
import Projects from './components/Projects.jsx'
import Section from './components/Section.jsx'
import SkillIcon from './components/SkillIcon.jsx'
import Tags from './components/Tags.jsx'

const store = {
  get(key) { try { return localStorage.getItem(key) } catch { return null } },
  set(key, value) { try { localStorage.setItem(key, value) } catch { /* storage unavailable */ } },
}

function initialLang() {
  const saved = store.get('lang')
  if (saved === 'en' || saved === 'es') return saved
  return navigator.language?.toLowerCase().startsWith('es') ? 'es' : 'en'
}

function effectiveTheme() {
  const explicit = document.documentElement.dataset.theme
  if (explicit) return explicit
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

const NAV = ['about', 'projects', 'experience', 'research', 'skills', 'contact']

export default function App() {
  const [lang, setLang] = useState(initialLang)
  const [theme, setTheme] = useState(effectiveTheme)
  const [filter, setFilter] = useState('all')
  const t = content[lang]

  useEffect(() => {
    document.documentElement.lang = lang
    store.set('lang', lang)
  }, [lang])

  // Switch theme with a circular reveal that grows from the toggle button.
  const toggleTheme = (event) => {
    const next = theme === 'dark' ? 'light' : 'dark'
    const apply = () => {
      document.documentElement.dataset.theme = next
      store.set('theme', next)
      flushSync(() => setTheme(next))
    }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!document.startViewTransition || reduce) return apply()

    const rect = event.currentTarget.getBoundingClientRect()
    const x = rect.left + rect.width / 2
    const y = rect.top + rect.height / 2
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    document.startViewTransition(apply).ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 650, easing: 'cubic-bezier(.65, 0, .35, 1)', pseudoElement: '::view-transition-new(root)' },
      )
    }).catch(() => { /* transition skipped (rapid clicks or hidden tab): theme is already applied */ })
  }

  const goToProject = (id) => {
    flushSync(() => setFilter('all')) // the project may be filtered out
    document.getElementById(`project-${id}`).scrollIntoView()
  }

  return (
    <>
      <a className="skip" href="#main">{t.ui.skip}</a>
      <header className="topbar">
        <nav className="wrap nav" aria-label="Primary">
          <ul className="nav-links">
            {NAV.map((key) => <li key={key}><a href={`#${key}`}>{t.nav[key]}</a></li>)}
          </ul>
          <div className="nav-tools">
            <button className="tool" onClick={() => setLang(lang === 'en' ? 'es' : 'en')} aria-label={t.ui.langLabel} title={t.ui.langLabel}>{t.ui.lang}</button>
            <button className="tool" onClick={toggleTheme} aria-label={t.ui.theme} title={t.ui.theme}>
              {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
            </button>
          </div>
        </nav>
      </header>

      <main id="main">
        <section className="hero" id="top">
          <LidarScene poster={heroPoster} />
          <div className="wrap hero-copy">
            <h1>Alfonso<br />Solís Díaz</h1>
            <div className="hero-foot">
              <div>
                <p className="lede">{t.hero.lede}</p>
                <div className="cta">
                  <a className="btn btn-primary" href="#projects">{t.hero.ctaWork}</a>
                  {links.cv && <a className="btn" href={links.cv} download>{t.hero.ctaCv}</a>}
                  <a className="btn" href="#contact">{t.hero.ctaContact}</a>
                </div>
              </div>
              <a className="hero-next" href="#next">
                <img src={logos.ualberta} alt="University of Alberta" />
                <span><small>{t.hero.next.when}</small><strong>{t.hero.next.title}</strong><small>{t.hero.next.place}</small></span>
              </a>
            </div>
            <p className="hero-hint">{t.hero.drag}</p>
          </div>
        </section>

        <ul className="stats wrap">
          {t.stats.map((s) => <li key={s.k}><strong>{s.k}</strong><span>{s.v}</span></li>)}
        </ul>

        <Section id="about" title={t.about.title}>
          <div className="about">
            <Photo src={photos.profile} alt={t.about.photoAlt} className="portrait" />
            <div className="prose">{t.about.body.map((p) => <p key={p.slice(0, 24)}>{p}</p>)}</div>
            <Rows items={t.about.facts} />
          </div>
        </Section>

        <NextStop t={t.next} goals={<Rows items={t.next.goals} />} />

        <Section id="fleet" title={t.fleet.title}>
          <Fleet key={lang} items={t.fleet.items} onPick={goToProject} />
        </Section>

        <Section id="projects" title={t.projects.title}>
          <Projects t={t} filter={filter} onFilter={setFilter} />
        </Section>

        <Section id="experience" title={t.experience.title}>
          <ol className="route">
            {t.experience.items.map((job) => (
              <li key={job.org} className={job.goal ? 'is-goal' : job.current ? 'is-current' : undefined}>
                <div className="route-when">{job.date}<span>{job.place}</span>{job.goal && <img className="goal-logo" src={logos.ualberta} alt="" />}</div>
                <div>
                  <h3>{job.org}</h3>
                  <p className="route-role">{job.role}</p>
                  <ul className="points">{job.points.map((p) => <li key={p.slice(0, 24)}>{p}</li>)}</ul>
                  {job.tags.length > 0 && <Tags items={job.tags} />}
                </div>
              </li>
            ))}
          </ol>
        </Section>

        <Section id="research" title={t.research.title}>
          <article className="pub">
            <div className="prose">
              <h3>{t.research.paper}</h3>
              <p className="pub-venue">{t.research.badge} · {t.research.venue}</p>
              <p>{t.research.note}</p>
              <p>{t.research.pipeline}</p>
              <a className="btn" href={links.doi} target="_blank" rel="noreferrer">{t.research.cta}</a>
            </div>
            <figure>
              <img src={paperFigure} alt={t.research.figCaption} loading="lazy" />
              <figcaption>{t.research.figCaption}</figcaption>
            </figure>
          </article>
        </Section>

        <Section id="skills" title={t.skills.title}>
          <dl className="skills">
            {t.skills.groups.map(([group, items]) => (
              <div key={group}>
                <dt>{group}</dt>
                <dd><ul>{items.map((s) => <li key={s}><SkillIcon name={s} />{s}</li>)}</ul></dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section id="contact" title={t.contact.title} intro={t.contact.intro}>
          <div className="contact">
            <ContactCard label={t.contact.email} href={`mailto:${links.email}`} text={links.email} />
            {links.linkedin && <ContactCard label="LinkedIn" href={links.linkedin} text={prettyUrl(links.linkedin)} external />}
            {links.github && <ContactCard label="GitHub" href={links.github} text={prettyUrl(links.github)} external />}
            {links.cv && <ContactCard label={t.contact.cv} href={links.cv} text={t.contact.cvLabel} download />}
          </div>
        </Section>
      </main>

      <footer className="wrap footer">
        <span>© {new Date().getFullYear()} Alfonso Solís Díaz</span>
        <span>{t.footer}</span>
      </footer>
    </>
  )
}

function Rows({ items }) {
  return <dl className="rows">{items.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
}

function ContactCard({ label, href, text, external, download }) {
  return (
    <a className="contact-card" href={href} {...(external && { target: '_blank', rel: 'noreferrer' })} {...(download && { download: true })}>
      <span>{label}</span>
      <strong>{text}</strong>
    </a>
  )
}

function prettyUrl(url) {
  return url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')
}

function SunIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
    </svg>
  )
}
