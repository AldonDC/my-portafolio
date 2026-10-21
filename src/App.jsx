import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { content, galleryMedia, heroMedia, links, paperFigure, photos, projectMedia } from './data.js'
import Photo from './components/Photo.jsx'
import Section from './components/Section.jsx'
import SkillIcon from './components/SkillIcon.jsx'
import Video from './components/Video.jsx'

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

const NAV = ['about', 'experience', 'projects', 'research', 'skills', 'contact']

export default function App() {
  const [lang, setLang] = useState(initialLang)
  const [theme, setTheme] = useState(effectiveTheme)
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

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="topbar">
        <nav className="wrap nav" aria-label="Primary">
          <a className="brand" href="#top">alfonso<span>_</span>solis</a>
          <ul className="nav-links">
            {NAV.map((key) => (
              <li key={key}><a href={`#${key}`}>{t.nav[key]}</a></li>
            ))}
          </ul>
          <div className="nav-tools">
            <button className="tool" onClick={() => setLang(lang === 'en' ? 'es' : 'en')} aria-label={t.ui.langLabel} title={t.ui.langLabel}>
              {t.ui.lang}
            </button>
            <button className="tool" onClick={toggleTheme} aria-label={t.ui.theme} title={t.ui.theme}>
              {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
            </button>
          </div>
        </nav>
      </header>

      <main id="main" className="wrap">
        <Hero t={t} />
        <Stats items={t.stats} />

        <Section id="about" index={1} eyebrow="about" title={t.about.title}>
          <div className="about">
            <div className="about-text">
              <div className="person">
                <Photo src={photos.profile} alt={t.about.photoAlt} className="portrait" />
                <div>
                  <strong>Alfonso Solís Díaz</strong>
                  <span>{t.about.photoCaption}</span>
                </div>
              </div>
              {t.about.body.map((p) => <p key={p.slice(0, 24)}>{p}</p>)}
            </div>
            <dl className="facts">
              {t.about.facts.map(([k, v]) => (
                <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
              ))}
            </dl>
          </div>
        </Section>

        <Section id="experience" index={2} eyebrow="experience" title={t.experience.title}>
          <ol className="timeline">
            {t.experience.items.map((job) => (
              <li key={job.org} className={job.current ? 'is-current' : undefined}>
                <div className="tl-when">
                  <span>{job.date}</span>
                  <span className="tl-place">{job.place}</span>
                </div>
                <div className="tl-body">
                  <h3>{job.org}</h3>
                  <p className="tl-role">{job.role}</p>
                  <ul>{job.points.map((p) => <li key={p.slice(0, 24)}>{p}</li>)}</ul>
                  <Chips items={job.tags} />
                </div>
              </li>
            ))}
          </ol>
        </Section>

        <Section id="projects" index={3} eyebrow="projects" title={t.projects.title}>
          <div className="projects">
            {t.projects.items.map((p) => <Project key={p.id} p={p} codeLabel={t.ui.code} />)}
          </div>
        </Section>

        <Section id="field" index={4} eyebrow="field_tests" title={t.field.title}>
          <p className="intro">{t.field.intro}</p>
          <div className="gallery">
            {t.field.items.map((item) => {
              const media = galleryMedia[item.id]
              return (
                <figure key={item.id} className="tile">
                  {media.video
                    ? <Video src={media.video} poster={media.poster} label={item.caption} />
                    : <img src={media.img} alt={item.caption} loading="lazy" />}
                  <figcaption><b>{item.tag}</b>{item.caption}</figcaption>
                </figure>
              )
            })}
          </div>
        </Section>

        <Section id="research" index={5} eyebrow="research" title={t.research.title}>
          <article className="pub">
            <span className="badge">{t.research.badge}</span>
            <div>
              <h3>“{t.research.paper}”</h3>
              <p className="pub-venue">{t.research.venue}</p>
              <p>{t.research.note}</p>
              <p className="pub-pipeline">{t.research.pipeline}</p>
              <figure className="pub-figure">
                <img src={paperFigure} alt={t.research.figCaption} loading="lazy" />
                <figcaption>{t.research.figCaption}</figcaption>
              </figure>
              <a className="link-arrow" href={links.doi} target="_blank" rel="noreferrer">
                {t.research.cta} <span aria-hidden="true">→</span>
              </a>
              <p className="doi mono">DOI: 10.1109/LARS69345.2025.11272964</p>
            </div>
          </article>
        </Section>

        <Section id="skills" index={6} eyebrow="skills" title={t.skills.title}>
          <div className="stack">
            {t.skills.groups.map(([group, items]) => (
              <div key={group}>
                <h3>{group}</h3>
                <ul>{items.map((s) => <li key={s}><SkillIcon name={s} />{s}</li>)}</ul>
              </div>
            ))}
          </div>
        </Section>

        <Section id="next" index={7} eyebrow="goal_pose" title={t.next.title}>
          <div className="next">
            <div>{t.next.body.map((p) => <p key={p.slice(0, 24)}>{p}</p>)}</div>
            <ul className="goals">
              {t.next.goals.map(([k, v]) => (
                <li key={k}><b>{k}</b><span>{v}</span></li>
              ))}
            </ul>
          </div>
        </Section>

        <Section id="contact" index={8} eyebrow="contact" title={t.contact.title}>
          <p className="intro">{t.contact.intro}</p>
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

function Hero({ t }) {
  return (
    <section className="hero" id="top">
      <div className="hero-copy">
        <span className="status"><i aria-hidden="true" />{t.hero.status}</span>
        <h1>Alfonso<br />Solís Díaz<span className="dot">.</span></h1>
        <p className="role">{t.hero.role}</p>
        <p className="lede">{t.hero.lede}</p>
        <div className="cta">
          <a className="btn btn-primary" href="#projects">{t.hero.ctaWork}</a>
          {links.cv && <a className="btn" href={links.cv} download>{t.hero.ctaCv}</a>}
          <a className="btn btn-ghost" href="#contact">{t.hero.ctaContact}</a>
        </div>
      </div>
      <figure className="hero-media">
        <Video src={heroMedia.src} poster={heroMedia.poster} label={t.hero.mediaLabel} />
        <span className="media-tag media-tag--top">/map · sensor_msgs/PointCloud2</span>
        <figcaption>
          <strong>{t.hero.mediaTitle}</strong>
          <span>{t.hero.mediaCaption}</span>
        </figcaption>
      </figure>
    </section>
  )
}

function Stats({ items }) {
  return (
    <ul className="stats" aria-label="Highlights">
      {items.map((s) => (
        <li key={s.k}><strong>{s.k}</strong><span>{s.v}</span></li>
      ))}
    </ul>
  )
}

function Project({ p, codeLabel }) {
  const media = projectMedia[p.id] ?? {}
  return (
    <article className={`proj${p.feature ? ' proj--feature' : ''}`}>
      {media.video ? (
        <figure className="proj-img proj-video">
          <Video src={media.video} poster={media.poster} label={p.caption} />
          {p.caption && <figcaption>{p.caption}</figcaption>}
        </figure>
      ) : (
        <Photo src={media.img} alt={p.title} className={`proj-img${media.paper ? ' proj-img--paper' : ''}`} />
      )}
      <div className="proj-main">
        <div className="meta"><span>{p.context}</span><span>{p.year}</span></div>
        <h3>{p.title}</h3>
        <p>{p.desc}</p>
        {p.points && <ul className="proj-points">{p.points.map((x) => <li key={x}>{x}</li>)}</ul>}
        <Chips items={p.chips} />
        {media.repo && (
          <a className="link-arrow" href={media.repo} target="_blank" rel="noreferrer">
            {codeLabel} <span aria-hidden="true">→</span>
          </a>
        )}
      </div>
    </article>
  )
}

function Chips({ items }) {
  return <div className="chips">{items.map((c) => <span key={c}>{c}</span>)}</div>
}

function ContactCard({ label, href, text, external, download }) {
  return (
    <a className="contact-card" href={href} {...(external && { target: '_blank', rel: 'noreferrer' })} {...(download && { download: true })}>
      <span className="contact-label">{label}</span>
      <span className="contact-value">{text}</span>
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
