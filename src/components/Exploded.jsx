import { useEffect, useRef, useState } from 'react'
import { place, project, shape } from '../mesh.js'
import useStage from '../useStage.js'

// Simplified 3D model of the campus AMR, built from photos of the vehicle. A slider takes it apart.
const ALU = '#cfd5d4', DARK = '#23282b', BLUE = '#2b63f6'

// Each part: drawing, how far it moves when open, and where its number sits.
const PARTS = {
  lidar: {
    move: [0, 1.05, 0], pin: [0.75, 1.62, 0],
    draw: (s) => s.tube([0.75, 0.92, 0], [0.75, 1.4, 0], 0.03, ALU).box([0.75, 0.93, 0], [0.24, 0.03, 0.24], ALU)
      .tube([0.75, 1.4, 0], [0.75, 1.46, 0], 0.115, DARK).tube([0.75, 1.46, 0], [0.75, 1.55, 0], 0.11, BLUE).tube([0.75, 1.55, 0], [0.75, 1.6, 0], 0.115, ALU),
  },
  gps: {
    move: [-0.1, 0.8, 0], pin: [-1.15, 1.52, 0],
    draw: (s) => s.tube([-1.15, 0.92, 0], [-1.15, 1.42, 0], 0.022, ALU).tube([-1.15, 1.42, 0], [-1.15, 1.46, 0], 0.12, '#f1f3f2').tube([-1.15, 1.46, 0], [-1.15, 1.5, 0], 0.12, '#f1f3f2', 0.05),
  },
  computer: {
    move: [0, 0.95, 0], pin: [-0.55, 1.06, 0],
    draw: (s) => { s.box([-0.55, 0.97, 0], [0.5, 0.1, 0.44], DARK); for (let i = -3; i <= 3; i++) s.box([-0.55 + i * 0.06, 1.03, 0], [0.025, 0.03, 0.4], '#59636a'); s.box([-0.29, 0.97, 0.1], [0.02, 0.04, 0.1], BLUE) },
  },
  control: {
    move: [0, 0.62, 0], pin: [0.2, 1.02, 0],
    draw: (s) => { s.box([0.2, 0.93, 0], [0.46, 0.02, 0.42], '#e4e7e6'); for (const z of [-0.2, 0.2]) s.box([0.2, 0.96, z], [0.46, 0.08, 0.02], '#e4e7e6'); for (const x of [-0.02, 0.42]) s.box([x, 0.96, 0], [0.02, 0.08, 0.42], '#e4e7e6') },
  },
  board: { // rides above its case
    parent: 'control', move: [0, 0.86, 0], pin: null,
    draw: (s) => { s.box([0.2, 0.965, 0], [0.4, 0.012, 0.36], '#1f47b8'); s.box([0.1, 0.985, -0.08], [0.13, 0.03, 0.06], DARK); s.box([0.1, 0.985, 0.08], [0.13, 0.03, 0.06], DARK); s.box([0.29, 0.99, 0], [0.1, 0.04, 0.12], '#14171a'); for (const z of [-0.12, 0.12]) s.box([0.36, 0.99, z], [0.05, 0.045, 0.08], '#2f9e62') },
  },
  battery: {
    move: [0, 0.18, 1.25], pin: [0, 0.68, 0.1],
    draw: (s) => s.box([0, 0.5, 0], [0.95, 0.3, 0.5], '#15181a').box([0, 0.655, 0], [0.97, 0.02, 0.52], '#3a4145').box([-0.3, 0.69, 0.1], [0.08, 0.05, 0.08], '#c23b30').box([0.3, 0.69, 0.1], [0.08, 0.05, 0.08], '#59636a'),
  },
  frame: {
    move: [0, 0, 0], pin: [-0.9, 0.9, 0.5],
    draw: (s) => {
      const L = 1.55, W = 0.5, bar = 0.045
      for (const y of [0.34, 0.88]) {
        for (const z of [-W, W]) s.box([0, y, z], [L * 2, bar, bar], ALU)
        for (const x of [-L, -0.68, 0.68, L]) s.box([x, y, 0], [bar, bar, W * 2], ALU)
      }
      for (const x of [-L, -0.68, 0.68, L]) for (const z of [-W, W]) s.box([x, 0.61, z], [bar, 0.54, bar], ALU)
      s.box([0, 0.33, 0], [1.36, 0.012, 0.96], '#5d676b')
      s.box([0.68, 0.98, 0.42], [0.1, 0.14, 0.1], '#e9c53b').tube([0.68, 1.05, 0.42], [0.68, 1.1, 0.42], 0.045, '#d23c30') // emergency stop
    },
  },
  drive: {
    move: [0, -0.62, 0], pin: [1.12, 0.38, 0],
    draw: (s) => { for (const x of [-1.12, 1.12]) s.tube([x, 0.38, -0.62], [x, 0.38, 0.62], 0.035, '#8d9698').box([x, 0.4, 0], [0.24, 0.22, 0.3], '#343b3f').tube([x - 0.02, 0.44, 0.02], [x - 0.36 * Math.sign(x), 0.44, 0.02], 0.09, BLUE) },
  },
}
const WHEELS = [[1.12, 1], [1.12, -1], [-1.12, 1], [-1.12, -1]]
const ORDER = ['lidar', 'gps', 'computer', 'control', 'battery', 'frame', 'drive', 'wheels']
const ease = (k) => k * k * (3 - 2 * k)

export default function Exploded({ t, onPick }) {
  const [open, setOpen] = useState(0)
  const [active, setActive] = useState(null)
  const live = useRef({ goal: 0, active: null, repaint: () => {} })
  const pins = useRef({}), box = useRef(null)
  live.current.active = active

  const canvas = useStage((stage, _, repaint) => {
    live.current.repaint = repaint
    const mesh = {}
    for (const [id, part] of Object.entries(PARTS)) { const s = shape(); part.draw(s); mesh[id] = stage.mesh(s.out) }
    const wheel = [1, -1].map((side) => stage.mesh(shape().wheel([0, 0, 0], 0.38, 0.24, side).out))
    const shadow = [1, 0.8, 0.6].map((k) => stage.mesh(shape().ring(0, 0, 0, 1.9 * k, 0, '#000000').out))
    let k = 0, sway = 0
    const view = { target: [0, 0.85, 0], yaw: 0.95, pitch: 0.42, distance: 7.7, fit: 2.1 }
    const shift = (move, extra = 1) => move.map((v) => v * ease(k) * extra)
    return {
      view,
      frame(dt, still) {
        const { goal, active: on } = live.current
        k = still ? goal : k + (goal - k) * Math.min(1, dt * 6)
        if (!view.touched) { sway += dt; view.yaw = 0.95 + Math.sin(sway * 0.35) * 0.35 }
        const look = (id) => (on ? (id === on ? { glow: 1 } : { dim: 0.5 }) : {})
        const items = shadow.map((m, i) => ({ mesh: m, model: place(0, -0.62 * ease(k) - 0.03 + i * 0.01, 0), flat: 1, opacity: 0.12 }))
        for (const [id, part] of Object.entries(PARTS)) items.push({ mesh: mesh[id], model: place(...shift(part.move)), ...look(part.parent ?? id) })
        for (const [x, side] of WHEELS) items.push({ mesh: wheel[side > 0 ? 0 : 1], model: place(x + Math.sign(x) * 0.35 * ease(k), 0.38 - 0.1 * ease(k), side * (0.66 + 0.75 * ease(k))), ...look('wheels') })
        return items
      },
      after(camera, W, H) {
        for (const id of ORDER) {
          const el = pins.current[id]
          if (!el) continue
          const p = id === 'wheels' ? [1.12 + 0.35 * ease(k), 0.6, 0.72 + 0.75 * ease(k)] : PARTS[id].pin.map((v, i) => v + shift(PARTS[id].move)[i])
          const [x, y] = project(camera, p)
          el.style.transform = `translate(${((x + 1) / 2) * W}px, ${((1 - y) / 2) * H}px) translate(-50%, -50%)`
        }
      },
    }
  })

  const spread = (value) => { setOpen(value); live.current.goal = value / 100; live.current.repaint() }
  const select = (id) => { setActive((now) => (now === id ? null : id)); if (live.current.goal < 0.5) spread(100); live.current.repaint() }

  // Comes apart the first time it is in view
  useEffect(() => {
    const io = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { spread(100); io.disconnect() } }, { threshold: 0.55 })
    io.observe(box.current)
    return () => io.disconnect()
  }, [])
  useEffect(() => { live.current.repaint() }, [active])

  return (
    <article className="lab-card exploded">
      <div className="lab-head">
        <h3>{t.title}</h3>
        <p>{t.text}</p>
      </div>
      <div className="exploded-grid">
        <div>
          <div className="stage" ref={box}>
            <canvas ref={canvas} role="img" aria-label={t.alt} />
            {ORDER.map((id, i) => <button key={id} type="button" className="pin" tabIndex={-1} aria-hidden="true" data-on={active === id || undefined} ref={(el) => { pins.current[id] = el }} onClick={() => select(id)}>{i + 1}</button>)}
          </div>
          <label className="spread"><span>{t.closed}</span><input type="range" min="0" max="100" value={open} onChange={(e) => spread(Number(e.target.value))} aria-label={t.slider} /><span>{t.open}</span></label>
        </div>
        <ol className="parts">
          {ORDER.map((id, i) => {
            const [name, text, project] = t.parts[id]
            return (
              <li key={id} data-on={active === id || undefined}>
                <button type="button" aria-expanded={active === id} onClick={() => select(id)}><i>{i + 1}</i>{name}</button>
                {active === id && <div><p>{text}</p>{project && <button type="button" className="lab-link" onClick={() => onPick(project)}>{t.link}</button>}</div>}
              </li>
            )
          })}
        </ol>
      </div>
      <p className="lab-note">{t.note}</p>
    </article>
  )
}
