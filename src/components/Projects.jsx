import { useEffect, useRef, useState } from 'react'
import { projectMedia } from '../data.js'
import DroneSim from './DroneSim.jsx'
import More from './More.jsx'
import MiniSim from './MiniSim.jsx'
import Tags from './Tags.jsx'
import Video from './Video.jsx'

const FEATURED = ['campus', 'pcb', 'edge', 'tello', 'tractor']
const captionOf = (p, i) => (i === 0 ? p.caption : p.shots?.[i - 1])

function Media({ item, label, ...rest }) {
  if (item.sim) return <MiniSim scene={item.sim} label={label} />
  if (item.video) return <Video src={item.video} poster={item.poster} label={label} style={item.position && { objectPosition: item.position }} />
  return <img src={item.img} alt={label ?? ''} loading="lazy" {...rest} />
}

function Text({ p, codeLabel, fold, title: Title = 'h3' }) {
  const { repo } = projectMedia[p.id]
  const points = p.points && <ul className="points">{p.points.map((x) => <li key={x}>{x}</li>)}</ul>
  return (
    <>
      <p className="meta">{[p.context, p.year].filter(Boolean).join(', ')}</p>
      <Title>{p.title}</Title>
      <p>{p.desc}</p>
      {points && fold ? <More t={fold}>{points}</More> : points}
      <Tags items={p.chips} />
      {repo && <a className="btn" href={repo} target="_blank" rel="noreferrer">{codeLabel}</a>}
    </>
  )
}

export default function Projects({ t, filter, onFilter }) {
  const [openId, setOpenId] = useState(null)
  const { items, filters, details, close } = t.projects
  const visible = items.filter((p) => filter === 'all' || projectMedia[p.id].tags.includes(filter))
  // two tiles left on the last row share its full width
  const tiles = visible.filter((p) => !FEATURED.includes(p.id))
  const wide = tiles.length % 3 === 2 ? tiles.slice(-2) : []
  const opened = items.find((p) => p.id === openId)

  return (
    <>
      <div className="filters" role="group" aria-label={t.projects.title}>
        {Object.entries(filters).map(([key, label]) => (
          <button key={key} type="button" aria-pressed={filter === key} onClick={() => onFilter(key)}>{label}</button>
        ))}
      </div>

      <div className="projects">
        {visible.map((p) => {
          const { media } = projectMedia[p.id]
          if (['campus', 'pcb', 'tractor'].includes(p.id)) return (
            <article key={p.id} id={`project-${p.id}`} className={`feature feature--show${p.id === 'pcb' ? '' : ' feature--dark'}`}>
              <div className="feature-text"><Text p={p} codeLabel={t.ui.code} fold={t.ui} /></div>
              <figure className="cover"><Media item={media[0]} label={p.caption} /><figcaption>{p.caption}</figcaption></figure>
              <div className={`strip strip--${media.length - 1}`}>
                {media.slice(1).map((item, i) => (
                  <figure key={i}><Media item={item} label={p.shots[i]} /><figcaption>{p.shots[i]}</figcaption></figure>
                ))}
              </div>
            </article>
          )
          if (p.id === 'edge') return (
            <article key={p.id} id="project-edge" className="feature feature--edge feature--dark">
              <div className="feature-text"><Text p={p} codeLabel={t.ui.code} fold={t.ui} /></div>
              <div className="edge-media">
                {media.map((item, i) => (
                  <figure key={i}><Media item={item} label={captionOf(p, i)} /><figcaption>{captionOf(p, i)}</figcaption></figure>
                ))}
              </div>
            </article>
          )
          if (p.id === 'tello') return (
            <article key={p.id} id="project-tello" className="feature feature--tello">
              <figure className="sim-figure"><DroneSim labels={t.sim} /><figcaption>{p.simNote}</figcaption></figure>
              <div className="feature-text">
                <Text p={p} codeLabel={t.ui.code} fold={t.ui} />
                <figure><Media item={media[0]} label={p.caption} /><figcaption>{p.caption}</figcaption></figure>
              </div>
            </article>
          )
          return (
            <article key={p.id} id={`project-${p.id}`} className={wide.includes(p) ? 'tile tile--wide' : 'tile'}>
              <div className={`tile-cover${media[0].white ? ' is-white' : ''}`}><Media item={media[0]} label={p.caption} />{media[0].sim && <span className="badge">{t.projects.sim}</span>}</div>
              <div className="tile-body">
                <p className="meta">{[p.context, p.year].filter(Boolean).join(', ')}</p>
                <h3>{p.title}</h3>
                <p>{p.desc}</p>
                <Tags items={p.chips.slice(0, 4)} />
                <button type="button" className="tile-open" aria-label={`${details}: ${p.title}`} onClick={() => setOpenId(p.id)}>{details}</button>
              </div>
            </article>
          )
        })}
      </div>

      {opened && <Detail key={opened.id} p={opened} codeLabel={t.ui.code} closeLabel={close} onClose={() => setOpenId(null)} />}
    </>
  )
}

function Detail({ p, codeLabel, closeLabel, onClose }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    if (!dialog.open) dialog.showModal()
  }, [])
  // Small photos stay near their real size instead of being stretched and blurred.
  const limit = (e) => { e.currentTarget.style.maxWidth = `min(100%, ${e.currentTarget.naturalWidth / 1.25}px)` }

  return (
    <dialog ref={ref} className="detail" aria-label={p.title} onClose={onClose} onClick={(e) => { if (e.target === ref.current) ref.current.close() }}>
      <button type="button" className="detail-close" aria-label={closeLabel} onClick={() => ref.current.close()}>
        <svg width="16" height="16" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M2 2l12 12M14 2L2 14" /></svg>
      </button>
      <div className="detail-grid">
        <div className="detail-media">
          {projectMedia[p.id].media.map((item, i) => (
            <figure key={i}><Media item={item} label={captionOf(p, i)} onLoad={limit} />{captionOf(p, i) && <figcaption>{captionOf(p, i)}</figcaption>}</figure>
          ))}
        </div>
        <div className="detail-text"><Text p={p} codeLabel={codeLabel} title="h2" /></div>
      </div>
    </dialog>
  )
}
