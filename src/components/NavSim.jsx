import { useEffect, useRef, useState } from 'react'
import { BLOCK, CAR, CELL, COLS, ROWS, SIZE, createSim } from '../autonomy.js'
import useCanvas from '../useCanvas.js'

// Playable AMR: the autonomy stack runs live and each block below shows what it is computing.
const BLUE = '#5b8cff', TAU = Math.PI * 2
const PACE = 6 // simulated seconds per real second
const SHADES = [[19, 22, 24], [38, 44, 49], [214, 222, 226]] // unknown, free, solid
const STAGES = ['sense', 'map', 'plan', 'control', 'drive']

export default function NavSim({ t, onPick }) {
  const [tool, setTool] = useState('goal')
  const [stage, setStage] = useState('sense')
  const live = useRef({}), values = useRef({}), status = useRef(null)
  Object.assign(live.current, { tool, stage, t })

  const canvas = useCanvas((el, repaint) => {
    const sim = createSim(), L = live.current
    L.sim = sim; L.repaint = repaint
    const tile = document.createElement('canvas')
    tile.width = COLS; tile.height = ROWS
    const paper = tile.getContext('2d'), pixels = paper.createImageData(COLS, ROWS)
    let since = 1, view = null
    for (let i = 0; i < 700; i++) sim.step(0.05) // start with the mission under way

    const report = () => {
      const v = values.current, drift = Math.hypot(sim.x - sim.odom.x, sim.y - sim.odom.y)
      const set = (id, text) => { if (v[id] && v[id].textContent !== text) v[id].textContent = text }
      set('sense', `${sim.beams.filter((b) => b[2]).length}/${sim.beams.length}`)
      set('map', `${Math.round(sim.mapped() * 100)}% · ${drift.toFixed(2)} m`)
      set('plan', String(sim.explored.length))
      set('control', `${((sim.steer * 180) / Math.PI).toFixed(1)}°`)
      set('drive', `${sim.v.toFixed(2)} m/s`)
      if (status.current) status.current.textContent = performance.now() < (L.refused ?? 0) ? L.t.refused : L.t.states[sim.state]
    }

    return (ctx, W, H, dt) => {
      for (let left = dt * PACE; left > 0; left -= 0.05) sim.step(Math.min(0.05, left))
      since += dt
      if (since > 0.2 || !dt) { since = 0; report() }

      // whole campus on wide screens; on phones the view follows the vehicle
      const ratio = W / el.clientWidth, narrow = el.clientWidth < 620
      const k = narrow ? H / 27 : Math.max(W / SIZE.w, H / SIZE.h)
      const slide = (at, size, total) => (size >= total * k ? (size - total * k) / 2 : Math.max(size - total * k, Math.min(0, size / 2 - at * k)))
      const ox = slide(sim.x, W, SIZE.w), oy = slide(sim.y, H, SIZE.h)
      view = { k: k / ratio, ox: ox / ratio, oy: oy / ratio }; L.view = view
      const on = L.stage, px = ratio

      for (let i = 0; i < COLS * ROWS; i++) {
        const s = sim.world.seen[i], c = SHADES[s]
        const d = pixels.data, j = i * 4
        d[j] = c[0]; d[j + 1] = c[1]; d[j + 2] = c[2]; d[j + 3] = 255
      }
      paper.putImageData(pixels, 0, 0)
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.fillStyle = '#131618'; ctx.fillRect(0, 0, W, H)
      ctx.setTransform(k, 0, 0, k, ox, oy)
      ctx.imageSmoothingEnabled = false; ctx.drawImage(tile, 0, 0, COLS * CELL, ROWS * CELL)
      const thin = px / k // one screen pixel
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'
      const line = (pts, color, width, dash = []) => { ctx.beginPath(); for (const p of pts) ctx.lineTo(p.x ?? p[0], p.y ?? p[1]); ctx.strokeStyle = color; ctx.lineWidth = width * thin; ctx.setLineDash(dash.map((d) => d * thin)); ctx.stroke(); ctx.setLineDash([]) }
      const spot = (x, y, r, color) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = color; ctx.fill() }

      ctx.strokeStyle = 'rgb(255 255 255 / .05)'; ctx.lineWidth = thin
      ctx.beginPath(); for (let x = 0; x <= SIZE.w; x += 4) { ctx.moveTo(x, 0); ctx.lineTo(x, SIZE.h) } for (let y = 0; y <= SIZE.h; y += 4) { ctx.moveTo(0, y); ctx.lineTo(SIZE.w, y) } ctx.stroke()
      for (const [x, y] of sim.world.blocks) { ctx.beginPath(); ctx.arc(x, y, BLOCK, 0, TAU); ctx.fillStyle = 'rgb(255 92 92 / .3)'; ctx.fill(); ctx.strokeStyle = '#ff6b6b'; ctx.lineWidth = 2 * thin; ctx.stroke() }

      if (on === 'plan') { ctx.fillStyle = 'rgb(91 140 255 / .38)'; for (const [x, y] of sim.explored) ctx.fillRect(x - 0.16, y - 0.16, 0.32, 0.32) }
      line(sim.trail, 'rgb(143 176 255 / .35)', 2)
      if (on === 'map') { line(sim.ghost, '#ffb4b4', 2.5, [2, 6]); if (sim.ghost.length) { const g = sim.odom; spot(g.x, g.y, 0.45, '#ffb4b4') } }
      if (on === 'sense') { ctx.beginPath(); for (const [x, y, hit] of sim.beams) if (hit) { ctx.moveTo(sim.x + Math.cos(sim.a) * 0.5, sim.y + Math.sin(sim.a) * 0.5); ctx.lineTo(x, y) } ctx.strokeStyle = 'rgb(91 140 255 / .3)'; ctx.lineWidth = thin; ctx.stroke() }
      for (const [x, y, hit] of sim.beams) if (hit) spot(x, y, on === 'sense' ? 0.24 : 0.17, on === 'sense' ? '#a9c3ff' : BLUE)
      if (sim.path.length) line(sim.path, on === 'plan' ? '#fff' : BLUE, on === 'plan' ? 4 : 3)

      sim.goals.forEach((g, i) => {
        ctx.beginPath(); ctx.arc(g.x, g.y, 1.1, 0, TAU); ctx.strokeStyle = i ? 'rgb(255 255 255 / .55)' : '#fff'; ctx.lineWidth = 2.5 * thin; ctx.stroke()
        spot(g.x, g.y, 0.35, i ? 'rgb(255 255 255 / .55)' : '#fff')
      })
      if (sim.target && on === 'control') {
        ctx.beginPath(); ctx.arc(sim.x, sim.y, sim.look, 0, TAU); ctx.strokeStyle = 'rgb(255 255 255 / .4)'; ctx.lineWidth = 1.5 * thin; ctx.setLineDash([4 * thin, 5 * thin]); ctx.stroke(); ctx.setLineDash([])
        line([[sim.x, sim.y], sim.target], '#fff', 2)
        // the arc this steering angle traces
        const arc = [], dir = sim.v < 0 ? -1 : 1; let x = sim.x, y = sim.y, a = sim.a
        for (let i = 0; i < 26; i++) { arc.push([x, y]); x += Math.cos(a) * 0.3 * dir; y += Math.sin(a) * 0.3 * dir; a += (0.3 * dir * Math.tan(sim.steer)) / CAR.wheelbase }
        line(arc, '#7fe3b0', 3)
      }
      if (sim.target) spot(sim.target.x, sim.target.y, 0.28, '#fff')

      // vehicle, a bit larger than life so it reads at this scale
      const z = narrow ? 1.35 : 1.25
      ctx.save(); ctx.translate(sim.x, sim.y); ctx.rotate(sim.a); ctx.scale(z, z)
      const wheel = (x, y, turn, color) => { ctx.save(); ctx.translate(x, y); ctx.rotate(turn); ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(-0.27, -0.12, 0.54, 0.24, 0.06); ctx.fill(); ctx.restore() }
      const lit = on === 'drive' ? '#7fe3b0' : '#e9ecea'
      for (const y of [-0.52, 0.52]) { wheel(0, y, 0, lit); wheel(1, y, sim.steer * 1.6, lit) }
      ctx.fillStyle = '#2b63f6'; ctx.beginPath(); ctx.roundRect(-0.4, -0.42, 1.8, 0.84, 0.16); ctx.fill()
      ctx.fillStyle = '#fff'; ctx.fillRect(1.16, -0.3, 0.12, 0.6)
      spot(0.5, 0, 0.23, '#fff'); spot(0.5, 0, 0.11, '#17191b')
      ctx.restore()
    }
  }, 'nav')

  const at = (e) => {
    const box = canvas.current.getBoundingClientRect(), v = live.current.view
    return [(e.clientX - box.left - v.ox) / v.k, (e.clientY - box.top - v.oy) / v.k]
  }
  // Without animation, jump ahead so the answer is visible
  const answer = () => {
    const { sim, repaint } = live.current
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) for (let i = 0; i < 160; i++) sim.step(0.05)
    repaint()
  }
  const act = (e) => {
    const { sim } = live.current, [x, y] = at(e)
    const done = tool === 'goal' ? sim.addGoal(x, y) : sim.addBlock(x, y)
    live.current.refused = done ? 0 : performance.now() + 1800
    answer()
  }
  // Same actions without a pointer
  const random = () => { const { sim } = live.current, add = tool === 'goal' ? sim.addGoal : sim.addBlock; for (let i = 0; i < 40; i++) if (add(3 + Math.random() * (SIZE.w - 6), 3 + Math.random() * (SIZE.h - 6))) break; answer() }
  const reset = () => { live.current.sim.reset(); live.current.repaint() }
  useEffect(() => { live.current.repaint?.() }, [stage])

  const info = t.stages[stage]
  return (
    <article className="lab-card navsim">
      <div className="lab-head">
        <h3>{t.title}</h3>
        <p>{t.text}</p>
      </div>
      <div className="stage navsim-stage">
        <canvas ref={canvas} role="img" aria-label={t.alt} onClick={act} />
        <p className="stage-info" ref={status} />
      </div>
      <div className="lab-tools">
        <div className="switch" role="group" aria-label={t.tools}>
          {['goal', 'block'].map((id) => <button key={id} type="button" aria-pressed={tool === id} onClick={() => setTool(id)}>{t[id]}</button>)}
        </div>
        <button type="button" className="lab-link" onClick={random}>{t.random[tool]}</button>
        <button type="button" className="lab-link" onClick={reset}>{t.reset}</button>
      </div>

      <h4>{t.stackTitle}</h4>
      <ol className="stack">
        {STAGES.map((id) => (
          <li key={id}>
            <button type="button" aria-pressed={stage === id} onClick={() => setStage(id)}>
              <strong>{t.stages[id].name}</strong>
              <b ref={(el) => { values.current[id] = el }}>–</b>
              <small>{t.stages[id].unit}</small>
            </button>
          </li>
        ))}
      </ol>
      <div className="stack-info" aria-live="polite">
        <p>{info.text}</p>
        <p className="stack-links"><span>{t.where}</span>{info.projects.map(([id, name]) => <button key={id} type="button" className="lab-link" onClick={() => onPick(id)}>{name}</button>)}</p>
      </div>
      <p className="lab-note">{t.note}</p>
    </article>
  )
}
