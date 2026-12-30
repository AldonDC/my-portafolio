import { useEffect, useRef } from 'react'

// Animated recreation of the Tello ground station: a closed room on a 40x40 grid, virtual obstacles,
// a planned path and the drone flying it. Click the map to drop another obstacle and it replans.
const N = 40
const MARGIN = 1.1 // cells kept between the path and an obstacle
const SPEED = 6.5 // cells per second
const VIEW = 5 // cells revealed around the drone
const FONT = '"Archivo", Arial, sans-serif'

const rand = (a, b) => a + Math.random() * (b - a)
const hits = (x, y, obstacles, pad) => obstacles.some((o) => Math.hypot(o.x - x, o.y - y) < o.r + pad)

// A* on the grid with 8 neighbors, then straight-line shortcuts.
function plan(from, to, obstacles) {
  const id = (x, y) => y * N + x
  const free = (x, y) => x > 0 && y > 0 && x < N - 1 && y < N - 1 && !hits(x, y, obstacles, MARGIN)
  const start = [Math.round(from.x), Math.round(from.y)], goal = [Math.round(to.x), Math.round(to.y)]
  const cost = new Map([[id(...start), 0]]), parent = new Map(), open = [[0, ...start]], done = new Set()
  while (open.length) {
    let best = 0
    for (let i = 1; i < open.length; i++) if (open[i][0] < open[best][0]) best = i
    const [, x, y] = open.splice(best, 1)[0]
    if (done.has(id(x, y))) continue
    done.add(id(x, y))
    if (x === goal[0] && y === goal[1]) {
      const cells = [{ x, y }]
      for (let k = id(x, y); parent.has(k);) { k = parent.get(k); cells.unshift({ x: k % N, y: Math.floor(k / N) }) }
      cells[0] = { x: from.x, y: from.y }
      const clear = (a, b) => {
        const steps = Math.ceil(Math.hypot(a.x - b.x, a.y - b.y) * 3)
        for (let i = 1; i < steps; i++) if (hits(a.x + ((b.x - a.x) * i) / steps, a.y + ((b.y - a.y) * i) / steps, obstacles, MARGIN * 0.9)) return false
        return true
      }
      const path = [cells[0]]
      for (let i = 0; i < cells.length - 1;) {
        let j = cells.length - 1
        while (j > i + 1 && !clear(cells[i], cells[j])) j--
        path.push(cells[j]); i = j
      }
      return path
    }
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
      const nx = x + dx, ny = y + dy
      if ((!dx && !dy) || !free(nx, ny)) continue
      const g = cost.get(id(x, y)) + Math.hypot(dx, dy)
      if (g < (cost.get(id(nx, ny)) ?? Infinity)) {
        cost.set(id(nx, ny), g); parent.set(id(nx, ny), id(x, y))
        open.push([g + Math.hypot(goal[0] - nx, goal[1] - ny), nx, ny])
      }
    }
  }
  return null
}

function mission(drone) {
  for (let tries = 0; tries < 200; tries++) {
    const goal = { x: rand(4, 36), y: rand(4, 36) }
    if (Math.hypot(goal.x - drone.x, goal.y - drone.y) < 22) continue
    const mid = { x: (goal.x + drone.x) / 2, y: (goal.y + drone.y) / 2 }
    // One obstacle sits on the straight line, so there is always something to avoid.
    const obstacles = [{ x: mid.x + rand(-1, 1), y: mid.y + rand(-1, 1), r: 2.6 }]
    for (let i = 0; i < 40 && obstacles.length < 6; i++) {
      const o = { x: rand(4, 36), y: rand(4, 36), r: rand(1.9, 2.6) }
      if (Math.hypot(o.x - drone.x, o.y - drone.y) > o.r + 3 && Math.hypot(o.x - goal.x, o.y - goal.y) > o.r + 3) obstacles.push(o)
    }
    const path = plan(drone, goal, obstacles)
    if (path) return { goal, obstacles, path }
  }
  return { goal: { ...drone }, obstacles: [], path: [drone, drone] }
}

export default function DroneSim({ labels }) {
  const ref = useRef(null)
  const text = useRef(labels)
  text.current = labels

  useEffect(() => {
    const canvas = ref.current, ctx = canvas.getContext('2d')
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const drone = { x: 6, y: 34, heading: -Math.PI / 4 }
    let run, leg, seen, phase, wait, battery = 87, W = 0, H = 0, ratio = 1

    const begin = () => { run = mission(drone); leg = 1; seen = new Uint8Array(N * N); phase = 'planning'; wait = 1.1; reveal() }
    const reveal = () => {
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (Math.hypot(x - drone.x, y - drone.y) < VIEW) seen[y * N + x] = 1
    }
    const step = (dt) => {
      if (phase !== 'flying') {
        wait -= dt
        if (wait > 0) return
        if (phase === 'reached') { battery = battery < 25 ? 87 : battery; begin() } else phase = 'flying'
        return
      }
      battery -= dt * 0.35
      const next = run.path[leg]
      const dx = next.x - drone.x, dy = next.y - drone.y, d = Math.hypot(dx, dy)
      const turn = Math.atan2(Math.sin(Math.atan2(dy, dx) - drone.heading), Math.cos(Math.atan2(dy, dx) - drone.heading))
      drone.heading += Math.sign(turn) * Math.min(Math.abs(turn), dt * 5)
      const go = SPEED * dt * (Math.abs(turn) > 0.5 ? 0.25 : 1)
      if (d <= go) {
        drone.x = next.x; drone.y = next.y
        if (++leg >= run.path.length) { phase = 'reached'; wait = 1.8 }
      } else { drone.x += (dx / d) * go; drone.y += (dy / d) * go }
      reveal()
    }

    // First-person view: the room's walls and the virtual obstacles as red pillars.
    const camera = (x, y, w, h) => {
      ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip()
      const horizon = y + h * 0.46, columns = 60, fov = 1.25
      ctx.fillStyle = '#20262a'; ctx.fillRect(x, y, w, h)
      ctx.fillStyle = '#8f999c'; ctx.fillRect(x, horizon, w, h)
      for (let c = 0; c < columns; c++) {
        const off = (c / columns - 0.5) * fov, a = drone.heading + off, cx = Math.cos(a), cy = Math.sin(a)
        const wall = Math.min(cx > 0 ? (N - drone.x) / cx : cx < 0 ? -drone.x / cx : 1e9, cy > 0 ? (N - drone.y) / cy : cy < 0 ? -drone.y / cy : 1e9) * Math.cos(off)
        let near = 1e9
        for (const o of run.obstacles) {
          const px = o.x - drone.x, py = o.y - drone.y, along = px * cx + py * cy, side = Math.abs(px * cy - py * cx)
          if (along > 0 && side < o.r) near = Math.min(near, (along - Math.sqrt(o.r ** 2 - side ** 2)) * Math.cos(off))
        }
        const column = (dist, tall, color) => {
          const size = (h * tall) / Math.max(1, dist)
          ctx.fillStyle = color; ctx.fillRect(x + (c * w) / columns, horizon - size * 0.55, w / columns + 0.6, size)
        }
        const k = Math.max(0, 1 - wall / 55)
        column(wall, 6, `rgb(${70 + k * 90} ${80 + k * 92} ${86 + k * 92})`)
        if (near < wall) { const q = Math.max(0.35, 1 - near / 34); column(near, 5, `rgb(${232 * q} ${60 * q} ${44 * q})`) }
      }
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5
      ctx.beginPath(); ctx.moveTo(x + w / 2 - 9, y + h / 2); ctx.lineTo(x + w / 2 + 9, y + h / 2); ctx.moveTo(x + w / 2, y + h / 2 - 9); ctx.lineTo(x + w / 2, y + h / 2 + 9); ctx.stroke()
      ctx.restore()
    }

    const draw = () => {
      if (!W) return
      const L = text.current, wide = W - H > 200, map = Math.min(W, H), c = map / N
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      ctx.fillStyle = '#e9ebea'; ctx.fillRect(0, 0, W, H)
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const edge = x === 0 || y === 0 || x === N - 1 || y === N - 1
        ctx.fillStyle = edge ? '#1d2123' : seen[y * N + x] ? '#f7f8f7' : '#a6adae'
        ctx.fillRect(x * c, y * c, c - 0.6, c - 0.6)
      }
      const at = (p) => [(p.x + 0.5) * c, (p.y + 0.5) * c]
      ctx.fillStyle = '#e8402f'
      for (const o of run.obstacles) { ctx.beginPath(); ctx.arc(...at(o), o.r * c, 0, 7); ctx.fill() }
      ctx.strokeStyle = '#17191b'; ctx.lineWidth = Math.max(2, c * 0.42); ctx.lineJoin = 'round'
      const trace = () => { ctx.beginPath(); ctx.moveTo(...at(drone)); for (const p of run.path.slice(leg)) ctx.lineTo(...at(p)) }
      trace(); ctx.stroke(); ctx.strokeStyle = '#ffd23e'; ctx.lineWidth = Math.max(1.2, c * 0.24); trace(); ctx.stroke()
      ctx.fillStyle = '#1f9d4d'; ctx.beginPath(); ctx.arc(...at(run.goal), c * 0.75, 0, 7); ctx.fill()
      ctx.strokeStyle = '#1f9d4d'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(...at(run.goal), c * 1.3, 0, 7); ctx.stroke()
      // Drone, seen from above
      ctx.save(); ctx.translate(...at(drone)); ctx.rotate(drone.heading)
      const s = Math.max(c, 8)
      ctx.strokeStyle = '#17191b'; ctx.lineWidth = s * 0.26
      for (const q of [Math.PI / 4, -Math.PI / 4]) { ctx.beginPath(); ctx.moveTo(-Math.cos(q) * s * 1.1, -Math.sin(q) * s * 1.1); ctx.lineTo(Math.cos(q) * s * 1.1, Math.sin(q) * s * 1.1); ctx.stroke() }
      ctx.fillStyle = '#2b63f6'
      for (const i of [-1, 1]) for (const j of [-1, 1]) { ctx.beginPath(); ctx.arc(i * s * 0.8, j * s * 0.8, s * 0.48, 0, 7); ctx.fill() }
      ctx.fillStyle = '#17191b'; ctx.fillRect(-s * 0.55, -s * 0.3, s * 1.2, s * 0.6)
      ctx.restore()
      if (!wide) return

      const x = map + 20, w = W - map - 40, line = Math.max(13, Math.min(16, w / 17))
      const camH = Math.min(w * 0.62, H * 0.46)
      ctx.fillStyle = '#17191b'; ctx.font = `600 ${line}px ${FONT}`; ctx.textBaseline = 'top'
      ctx.fillText(L.camera, x, 18)
      camera(x, 18 + line * 1.6, w, camH)
      let y = 18 + line * 1.6 + camH + 16
      ctx.fillStyle = '#17191b'; ctx.fillText(`${L.battery} ${Math.round(battery)}%`, x, y); y += line * 1.5
      ctx.fillStyle = '#c3c9c8'; ctx.fillRect(x, y, w, 8); ctx.fillStyle = '#1f9d4d'; ctx.fillRect(x, y, (w * battery) / 100, 8); y += 22
      ctx.fillStyle = '#4a5255'; ctx.font = `400 ${line}px ${FONT}`
      const deg = ((Math.round((-drone.heading * 180) / Math.PI) % 360) + 360) % 360
      ctx.fillText(`${L.position} (${Math.round(drone.x)}, ${Math.round(N - drone.y)})   ${deg}°`, x, y); y += line * 1.7
      ctx.fillStyle = phase === 'reached' ? '#12733a' : '#1d4ed8'; ctx.font = `700 ${line * 1.15}px ${FONT}`
      ctx.fillText(L[phase], x, y)
    }

    begin()
    if (still) phase = 'flying'
    const size = new ResizeObserver(() => {
      ratio = Math.min(window.devicePixelRatio || 1, 2)
      W = canvas.clientWidth; H = canvas.clientHeight
      canvas.width = W * ratio; canvas.height = H * ratio
      draw()
    })
    size.observe(canvas)
    let raf = 0, last = 0
    const loop = (now) => { step(Math.min(0.05, (now - last) / 1000)); last = now; draw(); raf = requestAnimationFrame(loop) }
    const visible = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf)
      if (entry.isIntersecting && !still) { last = performance.now(); raf = requestAnimationFrame(loop) }
    })
    visible.observe(canvas)

    const place = (e) => {
      const box = canvas.getBoundingClientRect(), c = Math.min(W, H) / N
      const o = { x: (e.clientX - box.left) / c - 0.5, y: (e.clientY - box.top) / c - 0.5, r: 2.2 }
      if (phase === 'reached' || o.x > N - 1 || o.y > N - 1 || run.obstacles.length >= 12) return
      if (hits(drone.x, drone.y, [o], MARGIN + 0.6) || hits(run.goal.x, run.goal.y, [o], MARGIN + 0.6)) return
      const obstacles = [...run.obstacles, o], path = plan(drone, run.goal, obstacles)
      if (!path) return // would close off the goal
      run = { ...run, obstacles, path }; leg = 1; phase = 'planning'; wait = 0.5
      draw()
    }
    canvas.addEventListener('click', place)
    return () => { cancelAnimationFrame(raf); size.disconnect(); visible.disconnect(); canvas.removeEventListener('click', place) }
  }, [])

  return <canvas ref={ref} className="sim" role="img" aria-label={labels.alt} />
}
