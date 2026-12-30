import { useEffect, useRef, useState } from 'react'
import { asset } from '../data.js'
import { place, shape } from '../mesh.js'
import run from '../tractorRun.json'
import useStage from '../useStage.js'

// Digital twin of the scale tractor: the 3D model replays the pose measured in the video, on the same clock.
// Positions are in floor tiles, taken from the tile seams; heading comes from the blue marks on its cover.
const BLUE = '#2b63f6', LIGHT = '#ffffff'

function poseAt(t) {
  const f = Math.max(0, Math.min(run.pose.length - 1.001, t * run.fps)), i = Math.floor(f), k = f - i
  return run.pose[i].map((v, n) => v + (run.pose[i + 1][n] - v) * k)
}

function tractor() {
  const s = shape(), deck = '#2c3338'
  s.box([0, 0.12, 0], [0.46, 0.03, 0.16], '#14171a'); s.box([-0.02, 0.17, 0], [0.34, 0.05, 0.15], '#c8cdcc')
  s.box([-0.08, 0.215, 0], [0.14, 0.02, 0.1], BLUE); s.box([0.08, 0.21, 0.02], [0.08, 0.02, 0.06], '#1f8a5b')
  s.box([0.26, 0.1, 0], [0.05, 0.07, 0.22], '#14171a')
  for (const x of [-0.16, 0.17]) for (const side of [-1, 1]) s.wheel([x, 0.07, side * 0.13], 0.07, 0.05, side, BLUE)
  for (const x of [-0.06, 0.2]) for (const z of [-0.06, 0.06]) s.tube([x, 0.19, z], [x, 0.31, z], 0.007, '#8d9698', 0.007, 8)
  s.box([0.1, 0.32, 0], [0.42, 0.012, 0.46], deck)
  // the marks the camera tracks: a triangle in front, a circle behind
  s.tri([0.27, 0.329, 0], [0.12, 0.329, -0.1], [0.12, 0.329, 0.1], [0.17, 0.39, 0.96], Array(3).fill([0, 1, 0]))
  s.ring(0.01, 0, 0, 0.055, 0.329, BLUE)
  return s.out
}

function floor() {
  const s = shape()
  s.quad([-1.5, -0.006, -1], [-1.5, -0.006, 2.5], [3, -0.006, 2.5], [3, -0.006, -1], [0.4, 0.43, 0.44], Array(4).fill([0, 1, 0]))
  for (let k = -1.5; k <= 3; k += 0.5) s.strip([[k, -1], [k, 2.5]], k % 1 ? 0.006 : 0.012, 0, '#8b9598')
  for (let k = -1; k <= 2.5; k += 0.5) s.strip([[-1.5, k], [3, k]], k % 1 ? 0.006 : 0.012, 0, '#8b9598')
  return s.out
}

export default function Twin({ t, onPick }) {
  const video = useRef(null), clock = useRef(null), info = useRef(null), refresh = useRef(() => {})
  const [playing, setPlaying] = useState(false)
  const end = run.pose.length / run.fps

  const canvas = useStage((stage, _, repaint) => {
    refresh.current = repaint
    const body = stage.mesh(tractor()), ground = stage.mesh(floor())
    const shadow = stage.mesh(shape().ring(0, 0, 0, 0.3, 0.002, '#000000').out)
    const disc = stage.mesh(shape().ring(0, 0, 0, 0.07, 0.006, BLUE).ring(0, 0, 0.11, 0.13, 0.006, BLUE).out)
    const ring = stage.mesh(shape().ring(0, 0, 0.115, 0.13, 0.006, LIGHT).out)
    const trail = stage.mesh([]), aim = stage.mesh([])
    let shown = -1
    return {
      view: { target: [0.66, 0, 0.62], yaw: Math.PI / 2, pitch: 0.86, distance: 4.5, fit: 1.55 },
      frame() {
        const time = video.current?.currentTime ?? 0, [x, z, yaw] = poseAt(time)
        const next = run.stops.findIndex((s) => time < s.t)
        if (time !== shown) {
          const past = run.pose.slice(0, Math.ceil(time * run.fps)).filter((_, i) => i % 2 === 0).map((p) => [p[0], p[1]])
          stage.mesh(past.length ? shape().strip([...past, [x, z]], 0.03, 0.004, BLUE).out : [], trail)
          const dashes = shape()
          if (next >= 0) {
            const g = run.stops[next], d = Math.hypot(g.x - x, g.y - z), at = (q) => [x + ((g.x - x) * q) / d, z + ((g.y - z) * q) / d]
            for (let q = 0.1; q < d - 0.14; q += 0.09) dashes.strip([at(q), at(Math.min(q + 0.05, d - 0.13))], 0.014, 0.004, LIGHT)
          }
          stage.mesh(dashes.out, aim)
          shown = time
          if (clock.current) clock.current.value = time
          if (info.current) {
            const deg = ((Math.round((-yaw * 180) / Math.PI) % 360) + 360) % 360, reached = next < 0 ? run.stops.length : next
            info.current.textContent = `${reached}/${run.stops.length} · ${deg}°`
          }
        }
        return [
          { mesh: ground, flat: 1 }, { mesh: trail, flat: 1 }, { mesh: aim, flat: 1 },
          ...run.stops.map((s, i) => ({ mesh: next < 0 || i < next ? disc : ring, model: place(s.x, 0, s.y), flat: 1 })),
          { mesh: shadow, model: place(x, 0, z), flat: 1, opacity: 0.4 },
          { mesh: body, model: place(x, 0, z, yaw) },
        ]
      },
    }
  })

  // The video is the clock. It plays while on screen, unless it was paused by hand or motion is reduced.
  const held = useRef(false)
  useEffect(() => {
    const v = video.current
    held.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) v.pause()
      else if (!held.current) v.play().catch(() => { /* autoplay blocked: the button still works */ })
    }, { threshold: 0.25 })
    io.observe(v)
    return () => io.disconnect()
  }, [])
  const toggle = () => { held.current = playing; if (playing) video.current.pause(); else video.current.play() }
  const seek = (e) => { video.current.currentTime = Number(e.target.value) }

  return (
    <article className="lab-card twin">
      <div className="lab-head">
        <h3>{t.title}</h3>
        <p>{t.text}</p>
      </div>
      <div className="twin-pair">
        <figure>
          <video
            ref={video} src={asset('media/tractor-real.mp4')} poster={asset('media/tractor-real.jpg')} aria-label={t.realAlt}
            muted loop playsInline preload="metadata" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
            onTimeUpdate={() => refresh.current()} onSeeked={() => refresh.current()}
          />
          <figcaption>{t.real}</figcaption>
        </figure>
        <figure>
          <div className="stage"><canvas ref={canvas} role="img" aria-label={t.twinAlt} /><p className="stage-info"><span>{t.live}</span> <b ref={info} /></p></div>
          <figcaption>{t.twin}</figcaption>
        </figure>
      </div>
      <div className="twin-bar">
        <button type="button" className="round" onClick={toggle} aria-label={playing ? t.pause : t.play}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">{playing ? <path d="M6 4h4v16H6zM14 4h4v16h-4z" /> : <path d="M7 4v16l13-8z" />}</svg>
        </button>
        <input ref={clock} type="range" min="0" max={end} step="0.05" defaultValue="0" onInput={seek} aria-label={t.scrub} />
        <button type="button" className="lab-link" onClick={() => onPick('tractor')}>{t.link}</button>
      </div>
    </article>
  )
}
