// Autonomy stack behind the lab simulator: LiDAR mapping, Hybrid A* planning and Pure Pursuit control.
// Units are meters, seconds and radians; y grows downwards like the screen.
// Vehicle limits match the autopilot of the real AMR (AMR-Tactical-SLAM repo).

export const SIZE = { w: 64, h: 36 }
export const CELL = 0.5
export const COLS = SIZE.w / CELL
export const ROWS = SIZE.h / CELL
export const CAR = { wheelbase: 1, steer: (17.5 * Math.PI) / 180, speed: 1, lookMin: 2, lookMax: 6, width: 0.8, length: 1.6 }
export const RANGE = 14
export const BEAMS = 180

const CLEAR = 1.15 // meters kept between the vehicle's middle and anything seen
const CURVE = Math.tan(CAR.steer) / CAR.wheelbase // tightest curvature
const TAU = Math.PI * 2
const wrap = (a) => a - TAU * Math.round(a / TAU)
const cell = (x, y) => Math.floor(y / CELL) * COLS + Math.floor(x / CELL)
const inside = (x, y) => x >= 0 && y >= 0 && x < SIZE.w && y < SIZE.h

// Buildings [x, y, w, h] and trees [x, y, r] of a small made-up campus
export const BUILDINGS = [[11, 6, 12, 6], [31, 3, 7, 8], [47, 7, 9, 5], [8, 20, 6, 9], [22, 18, 10, 5], [42, 19, 6, 9]]
export const TREES = [[27, 28.5, 1.1], [34, 29.5, 1.1], [55, 17, 1.1], [57, 28, 1.3], [18, 31, 1], [37, 15, 0.9], [5, 14, 1]]
export const BLOCK = 1.3 // radius of an obstacle dropped by the visitor

function heap() {
  const a = []
  return {
    get size() { return a.length },
    push(cost, item) {
      let i = a.push([cost, item]) - 1
      while (i) { const p = (i - 1) >> 1; if (a[p][0] <= a[i][0]) break; [a[p], a[i]] = [a[i], a[p]]; i = p }
    },
    pop() {
      const top = a[0], end = a.pop()
      if (a.length) {
        a[0] = end
        for (let i = 0; ;) {
          let c = 2 * i + 1
          if (c >= a.length) break
          if (c + 1 < a.length && a[c + 1][0] < a[c][0]) c++
          if (a[i][0] <= a[c][0]) break
          ;[a[i], a[c]] = [a[c], a[i]]; i = c
        }
      }
      return top
    },
  }
}

export function createWorld() {
  const solid = new Uint8Array(COLS * ROWS), seen = new Uint8Array(COLS * ROWS) // seen: 0 unknown, 1 free, 2 occupied
  const near = new Float32Array(COLS * ROWS) // distance to the closest occupied cell seen so far
  const blocks = []
  const fill = (test) => { for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (test((c + 0.5) * CELL, (r + 0.5) * CELL)) solid[r * COLS + c] = 1 }
  const build = () => {
    solid.fill(0)
    fill((x, y) => x < CELL || y < CELL || x > SIZE.w - CELL || y > SIZE.h - CELL)
    for (const [bx, by, w, h] of BUILDINGS) fill((x, y) => x > bx && x < bx + w && y > by && y < by + h)
    for (const [tx, ty, r] of [...TREES, ...blocks]) fill((x, y) => Math.hypot(x - tx, y - ty) < r)
  }
  build()

  // Two-pass distance transform over what the LiDAR has seen
  const measure = () => {
    const d = Math.SQRT2
    for (let i = 0; i < near.length; i++) near[i] = seen[i] === 2 ? 0 : 1e3
    const relax = (i, j, k) => { if (near[j] + k < near[i]) near[i] = near[j] + k }
    for (let r = 1; r < ROWS - 1; r++) for (let c = 1; c < COLS - 1; c++) { const i = r * COLS + c; relax(i, i - 1, 1); relax(i, i - COLS, 1); relax(i, i - COLS - 1, d); relax(i, i - COLS + 1, d) }
    for (let r = ROWS - 2; r > 0; r--) for (let c = COLS - 2; c > 0; c--) { const i = r * COLS + c; relax(i, i + 1, 1); relax(i, i + COLS, 1); relax(i, i + COLS + 1, d); relax(i, i + COLS - 1, d) }
  }
  const gap = (x, y) => (inside(x, y) ? Math.min(near[cell(x, y)] * CELL, x - CELL, y - CELL, SIZE.w - CELL - x, SIZE.h - CELL - y) : -1)

  return {
    seen, blocks, gap, measure,
    solidAt: (x, y) => !inside(x, y) || solid[cell(x, y)] === 1,
    addBlock(x, y) { blocks.push([x, y, BLOCK]); if (blocks.length > 8) blocks.shift(); build(); this.forget() },
    clear() { blocks.length = 0; build(); this.forget() },
    // Cells whose content changed go back to unknown, so the vehicle has to look again
    forget() { for (let i = 0; i < seen.length; i++) if (seen[i] && (seen[i] === 2) !== (solid[i] === 1)) seen[i] = 0; measure() },
    // One LiDAR turn: marks the map and returns the end of each beam as [x, y, hit]
    scan(x, y, heading) {
      const beams = []
      for (let b = 0; b < BEAMS; b++) {
        const a = heading + (b / BEAMS) * TAU, dx = Math.cos(a) * CELL * 0.5, dy = Math.sin(a) * CELL * 0.5
        let px = x, py = y, hit = false
        for (let d = 0; d < RANGE; d += CELL * 0.5) {
          px += dx; py += dy
          if (!inside(px, py)) break
          const i = cell(px, py)
          if (solid[i]) { seen[i] = 2; hit = true; break }
          seen[i] = 1
        }
        beams.push([px, py, hit])
      }
      measure()
      return beams
    },
  }
}

// Distance to the goal around known obstacles, on a 1 m grid. Guides the search below.
function flow(world, goal) {
  const W = SIZE.w, H = SIZE.h, dist = new Float64Array(W * H).fill(Infinity), open = heap()
  const start = Math.floor(goal.y) * W + Math.floor(goal.x)
  dist[start] = 0; open.push(0, start)
  while (open.size) {
    const [d, i] = open.pop()
    if (d > dist[i]) continue
    const x = i % W, y = (i - x) / W
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
      const nx = x + dx, ny = y + dy
      if ((!dx && !dy) || nx < 0 || ny < 0 || nx >= W || ny >= H || world.gap(nx + 0.5, ny + 0.5) < 0.4) continue
      const tight = world.gap(nx + 0.5, ny + 0.5) < CLEAR ? 5 : 1 // passable in the guide, but expensive
      const c = d + Math.hypot(dx, dy) * tight, n = ny * W + nx
      if (c < dist[n]) { dist[n] = c; open.push(c, n) }
    }
  }
  return dist
}

const TURNS = [-0.82, -0.4, 0, 0.4, 0.82].map((k) => k * CURVE)
const STEP = 1.3
const HEADINGS = 24

// Hybrid A* (weighted, so it favors speed over the exact optimum): only explores motions the steering can follow, forwards or in reverse.
// Returns { path, explored } or null. Each path point carries dir: 1 forwards, -1 reverse.
export function plan(world, from, goal) {
  if (world.gap(goal.x, goal.y) < CLEAR) return null
  const guide = flow(world, goal), open = heap(), best = new Map(), explored = []
  const key = (n) => ((Math.floor(n.y) * SIZE.w + Math.floor(n.x)) * HEADINGS + (((Math.round((n.a / TAU) * HEADINGS) % HEADINGS) + HEADINGS) % HEADINGS)) * 2 + (n.dir > 0 ? 1 : 0)
  const guess = (n) => guide[Math.floor(n.y) * SIZE.w + Math.floor(n.x)]
  const room = (n) => world.gap(n.x + Math.cos(n.a) * 0.5, n.y + Math.sin(n.a) * 0.5)
  const first = { x: from.x, y: from.y, a: from.a, g: 0, curve: 0, dir: 1, trail: [], parent: null }
  first.room = room(first)
  open.push(0, first); best.set(key(first), 0)
  while (open.size && explored.length < 20000) {
    const [, n] = open.pop()
    if (n.g > (best.get(key(n)) ?? Infinity)) continue
    explored.push([n.x, n.y])
    if (Math.hypot(n.x - goal.x, n.y - goal.y) < 1.1) {
      const path = []
      for (let q = n; q; q = q.parent) path.unshift(...q.trail)
      return { path, explored }
    }
    for (const dir of [1, -1]) for (const curve of TURNS) {
      const m = { x: n.x, y: n.y, a: n.a, curve, dir, trail: [], parent: n, room: n.room }
      let ok = true, close = 0
      for (let i = 0; i < 4 && ok; i++) {
        m.a += (curve * STEP * dir) / 4
        m.x += (Math.cos(m.a) * STEP * dir) / 4; m.y += (Math.sin(m.a) * STEP * dir) / 4
        const now = room(m)
        ok = now >= CLEAR || ((!n.parent || n.room < CLEAR) && now > 0.55 && now >= m.room - 0.12) // started too close: may move, but hardly any closer
        m.room = now
        close = Math.max(close, 2.4 - now)
        m.trail.push({ x: m.x, y: m.y, dir })
      }
      if (!ok) continue
      m.g = n.g + STEP * (dir > 0 ? 1 : 2) * (1 + Math.max(0, close) * 0.5) + Math.abs(curve - n.curve) * 0.5 + Math.abs(curve) * 0.3 + (n.parent && dir !== n.dir ? 3 : 0)
      const h = guess(m), id = key(m)
      if (h === Infinity || m.g >= (best.get(id) ?? Infinity)) continue
      best.set(id, m.g); open.push(m.g + h * 1.6, m)
    }
  }
  return null
}

const TOUR = [{ x: 58, y: 14.5 }, { x: 52, y: 31.5 }, { x: 37, y: 25 }, { x: 18, y: 15 }, { x: 4.5, y: 31 }, { x: 27, y: 14.5 }]

// The whole vehicle: call step(dt) with simulated seconds.
export function createSim(world = createWorld()) {
  const sim = {
    world, x: 5, y: 4, a: 0, v: 0, steer: 0, goals: [], path: [], explored: [], beams: [], trail: [], target: null, look: CAR.lookMin,
    odom: { x: 5, y: 4, a: 0 }, ghost: [], state: 'planning', reached: 0, tour: 0, tries: 0, planned: 0, auto: true,
  }
  let sinceScan = 1, sinceMark = 1, at = 0, think = 0
  let escape = 0, side = 1, bumps = 0, mark = [5, 4] // after a bump: meters left to back out, which way, and bumps since the last real progress
  const middle = () => [sim.x + Math.cos(sim.a) * 0.5, sim.y + Math.sin(sim.a) * 0.5]

  // Bumper check: is there something solid right at the nose (dir 1) or the tail (dir -1)?
  const touching = (dir, x = sim.x, y = sim.y) => {
    const nose = dir > 0 ? 1.45 : -0.45, c = Math.cos(sim.a), s = Math.sin(sim.a)
    return [-0.4, 0, 0.4].some((w) => world.solidAt(x + c * nose - s * w, y + s * nose + c * w))
  }

  const drop = () => {
    sim.goals.shift(); sim.path = []; sim.tries = 0; sim.state = 'planning'; think = 0.6
    sim.odom = { x: sim.x, y: sim.y, a: sim.a }; sim.ghost = [] // compare odometry leg by leg
  }
  const replan = () => {
    const found = plan(world, sim, sim.goals[0])
    if (found && !found.path.length) { sim.reached++; drop(); return }
    if (found) { sim.path = found.path; sim.explored = found.explored; at = 0; sim.tries = 0; sim.planned++; sim.state = 'driving'; return }
    sim.path = []; sim.state = 'planning'; think = 0.5
    if (++sim.tries > 2) { // no way there: shift a little and move on to the next goal
      drop()
      side = -side; escape = touching(side) ? 0 : 0.6
    }
  }
  const blocked = () => {
    for (let i = at; i < Math.min(sim.path.length, at + 60); i++) if (world.gap(sim.path[i].x, sim.path[i].y) < 0.5) return true
    return false
  }
  sim.addGoal = (x, y) => {
    const tight = [0, 1, 2, 3, 4, 5, 6, 7].some((k) => world.solidAt(x + Math.cos((k * TAU) / 8), y + Math.sin((k * TAU) / 8)))
    if (tight || world.solidAt(x, y) || sim.goals.length >= 8) return false
    if (sim.auto) { sim.goals = []; sim.path = []; sim.state = 'planning'; think = 0 } // the visitor takes over from the tour
    sim.auto = false
    sim.goals.push({ x, y })
    return true
  }
  sim.addBlock = (x, y) => {
    const [mx, my] = middle()
    if (Math.hypot(x - mx, y - my) < BLOCK + 2 || !inside(x, y)) return false
    world.addBlock(x, y)
    return true
  }
  sim.reset = () => {
    world.clear(); world.seen.fill(0); world.measure()
    Object.assign(sim, { x: 5, y: 4, a: 0, v: 0, steer: 0, goals: [], path: [], explored: [], trail: [], ghost: [], odom: { x: 5, y: 4, a: 0 }, state: 'planning', tries: 0, tour: 0, reached: 0, auto: true })
    think = 0.5; sinceScan = 1; escape = 0; bumps = 0; mark = [5, 4]
  }
  sim.mapped = () => { let n = 0; for (const s of world.seen) if (s) n++; return n / world.seen.length }

  sim.step = (dt) => {
    sinceScan += dt; sinceMark += dt
    if (sinceScan > 0.35) {
      sinceScan = 0
      const [mx, my] = middle()
      sim.beams = world.scan(mx, my, sim.a)
      if (sim.state === 'driving' && blocked()) { sim.state = 'planning'; think = 0.4 }
    }
    if (!sim.goals.length) { sim.goals.push(TOUR[sim.tour++ % TOUR.length]); sim.auto = true }

    if (Math.hypot(sim.x - mark[0], sim.y - mark[1]) > 2.5) { mark = [sim.x, sim.y]; bumps = 0 }

    let want = 0
    if (escape > 0) { // back out of a tight spot before planning again
      sim.state = 'planning'; sim.target = null
      want = side * 0.4
      escape -= Math.max(Math.abs(sim.v), 0.05) * dt
    } else if (sim.state === 'planning') {
      sim.target = null
      think -= dt
      if (think <= 0 && Math.abs(sim.v) < 0.05) replan()
    } else {
      // Pure Pursuit: steer along the arc that meets the path one lookahead away
      const { path } = sim, dir = path[at].dir
      let end = at // last point before the next change of direction
      while (end < path.length - 1 && path[end + 1].dir === dir) end++
      const gapTo = (p) => Math.hypot(p.x - sim.x, p.y - sim.y)
      let best = Infinity
      for (let i = at; i <= Math.min(end, at + 14); i++) if (gapTo(path[i]) < best) { best = gapTo(path[i]); at = i }
      sim.look = Math.max(CAR.lookMin, Math.min(CAR.lookMax, 0.8 + 1.4 * Math.abs(sim.v)))
      let i = at
      while (i < end && gapTo(path[i]) < sim.look) i++
      sim.target = path[i]
      const left = Math.hypot(path[end].x - sim.x, path[end].y - sim.y)
      const course = dir > 0 ? sim.a : sim.a + Math.PI
      const alpha = wrap(Math.atan2(sim.target.y - sim.y, sim.target.x - sim.x) - course)
      const aim = left < 0.6 ? 0 : dir * Math.atan((2 * CAR.wheelbase * Math.sin(alpha)) / Math.max(gapTo(sim.target), 0.8))
      sim.steer += Math.max(-0.9 * dt, Math.min(0.9 * dt, Math.max(-CAR.steer, Math.min(CAR.steer, aim)) - sim.steer))
      if (at >= end - 1 || left < 0.35) {
        if (end < path.length - 1) { if (Math.abs(sim.v) < 0.1) at = end + 1 } // stop, then change direction
        else { sim.reached++; drop(); think = 1.5; return }
      } else want = dir * CAR.speed * (dir > 0 ? 1 : 0.6) * (1 - (0.45 * Math.abs(sim.steer)) / CAR.steer) * Math.min(1, 0.3 + left * 0.5)
      if (best > 1.6) { sim.state = 'planning'; think = 0.2 }
    }
    sim.v += Math.max(-1.2 * dt, Math.min(1.2 * dt, want - sim.v))
    if (sim.state === 'planning' && Math.abs(sim.v) < 0.04) sim.v = 0
    const ds = sim.v * dt, turn = (ds * Math.tan(sim.steer)) / CAR.wheelbase
    const nx = sim.x + Math.cos(sim.a) * ds, ny = sim.y + Math.sin(sim.a) * ds
    if (ds && touching(ds, nx, ny)) { // never drive into something solid
      sim.v = 0; sim.path = []; sim.state = 'planning'; think = 0.2
      side = ds > 0 ? -1 : 1
      escape = touching(side) ? 0 : 0.4 + 0.3 * Math.min(4, bumps)
      if (++bumps % 4 === 0) drop() // no progress towards this goal: try the next one
      return
    }
    sim.x = nx; sim.y = ny; sim.a = wrap(sim.a + turn)
    // What wheel odometry alone would believe: a slightly wrong wheel radius and a small steering offset
    const o = sim.odom
    o.x += Math.cos(o.a) * ds * 1.012; o.y += Math.sin(o.a) * ds * 1.012; o.a += turn + ds * 0.0035
    if (sinceMark > 0.5) {
      sinceMark = 0
      sim.trail.push([sim.x, sim.y]); sim.ghost.push([o.x, o.y])
      if (sim.trail.length > 420) { sim.trail.shift(); sim.ghost.shift() }
    }
  }
  return sim
}
