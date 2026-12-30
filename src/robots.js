// Point-cloud robots shared by the hero scene and the fleet strip.
// Each robot is a flat array of [x, y, z, tone]: x forward, y up, units roughly meters.
// tone 0 = structure, 1 = sensors and highlights.

const TAU = Math.PI * 2

function sketch(step) {
  const out = []
  const s = {
    out,
    dot: (p, tone = 0) => out.push(p[0], p[1], p[2], tone),
    bar(a, b, tone = 0) {
      const n = Math.max(1, Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / step))
      for (let i = 0; i <= n; i++) s.dot(a.map((v, k) => v + ((b[k] - v) * i) / n), tone)
    },
    // Circle around the given axis (0 = x, 1 = y, 2 = z)
    ring(c, r, axis, tone = 0) {
      const n = Math.max(8, Math.ceil((TAU * r) / step))
      for (let i = 0; i < n; i++) {
        const p = [...c]
        p[(axis + 1) % 3] += Math.cos((i / n) * TAU) * r
        p[(axis + 2) % 3] += Math.sin((i / n) * TAU) * r
        s.dot(p, tone)
      }
    },
    plate([x0, x1], y, [z0, z1], tone = 0) {
      s.bar([x0, y, z0], [x1, y, z0], tone); s.bar([x0, y, z1], [x1, y, z1], tone)
      s.bar([x0, y, z0], [x0, y, z1], tone); s.bar([x1, y, z0], [x1, y, z1], tone)
    },
    box(xs, [y0, y1], zs, tone = 0) {
      s.plate(xs, y0, zs, tone); s.plate(xs, y1, zs, tone)
      for (const x of xs) for (const z of zs) s.bar([x, y0, z], [x, y1, z], tone)
    },
    puck([x, y, z], r, h, tone = 1) {
      for (let k = 0; k <= 3; k++) s.ring([x, y + (h * k) / 3, z], r, 1, tone)
    },
    wheel(x, z, r, tone = 0) {
      s.ring([x, r, z], r, 2, tone); s.ring([x, r, z], r * 0.82, 2, tone); s.ring([x, r, z], r * 0.3, 2, tone)
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU
        s.bar([x + Math.cos(a) * r * 0.3, r + Math.sin(a) * r * 0.3, z], [x + Math.cos(a) * r * 0.82, r + Math.sin(a) * r * 0.82, z], tone)
      }
    },
    // Tube between two points, drawn as rings
    tube(a, b, r, tone = 0) {
      const d = b.map((v, i) => v - a[i]), len = Math.hypot(...d), w = d.map((v) => v / len)
      const h = Math.abs(w[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]
      let u = [w[1] * h[2] - w[2] * h[1], w[2] * h[0] - w[0] * h[2], w[0] * h[1] - w[1] * h[0]]
      const ul = Math.hypot(...u); u = u.map((v) => v / ul)
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]]
      const rings = Math.max(2, Math.ceil(len / (step * 1.7))), n = Math.max(10, Math.ceil((TAU * r) / step))
      for (let k = 0; k <= rings; k++) for (let i = 0; i < n; i++) {
        const c = Math.cos((i / n) * TAU) * r, q = Math.sin((i / n) * TAU) * r
        s.dot(a.map((p, j) => p + (d[j] * k) / rings + u[j] * c + v[j] * q), tone)
      }
    },
  }
  return s
}

export function campus(step = 0.08) {
  const s = sketch(step)
  for (const y of [0.75, 1]) s.plate([-1.9, 1.9], y, [-0.75, 0.75])
  s.box([-1.2, 1.2], [1, 1.7], [-0.7, 0.7])
  s.box([-0.5, 0.4], [0.78, 0.98], [-0.35, 0.35], 1)
  s.bar([0.5, 1.7, 0], [0.5, 2.35, 0]); s.puck([0.5, 2.35, 0], 0.22, 0.3)
  for (const x of [-1.25, 1.25]) for (const z of [-0.95, 0.95]) s.wheel(x, z, 0.5)
  return s.out
}

function qcar(step = 0.045) {
  const s = sketch(step)
  s.box([-1.25, 1.25], [0.3, 0.52], [-0.45, 0.45])
  s.box([-0.75, 0.45], [0.52, 0.86], [-0.36, 0.36])
  s.puck([-0.1, 0.9, 0], 0.2, 0.18); s.box([0.85, 0.95], [0.62, 0.74], [-0.24, 0.24], 1); s.bar([0.9, 0.52, 0], [0.9, 0.62, 0])
  s.bar([-1, 0.52, 0.3], [-1.05, 1.3, 0.3])
  for (const x of [-0.8, 0.8]) for (const z of [-0.52, 0.52]) s.wheel(x, z, 0.27)
  return s.out
}

export function puzzlebot(step = 0.05) {
  const s = sketch(step)
  for (const y of [0.42, 0.95]) s.plate([-0.7, 0.85], y, [-0.42, 0.42])
  for (const x of [-0.65, 0.8]) for (const z of [-0.38, 0.38]) s.bar([x, 0.42, z], [x, 0.95, z])
  s.box([-0.45, 0.3], [0.97, 1.25], [-0.3, 0.3])
  s.bar([0.7, 0.95, 0], [0.7, 1.4, 0]); s.box([0.68, 0.82], [1.38, 1.56], [-0.2, 0.2], 1)
  for (const z of [-0.62, 0.62]) s.wheel(0.15, z, 0.62)
  s.ring([-0.62, 0.17, 0], 0.17, 2, 1); s.ring([-0.62, 0.17, 0], 0.17, 0, 1)
  return s.out
}

function pioneer(step = 0.055) {
  const s = sketch(step)
  const hull = (y, tone) => {
    const p = [[-0.8, -0.62], [0.55, -0.62], [0.95, -0.35], [0.95, 0.35], [0.55, 0.62], [-0.8, 0.62], [-1, 0.35], [-1, -0.35]]
    p.forEach(([x, z], i) => { const q = p[(i + 1) % p.length]; s.bar([x, y, z], [q[0], y, q[1]], tone) })
  }
  for (const y of [0.32, 0.5, 0.68, 0.86]) hull(y, 0)
  s.plate([-0.95, 0.9], 0.98, [-0.6, 0.6])
  for (let i = -3; i <= 3; i++) s.ring([0.97, 0.77, i * 0.11], 0.045, 0, 1)
  s.bar([0.3, 0.98, 0], [0.3, 1.3, 0]); s.box([0.18, 0.45], [1.3, 1.5], [-0.16, 0.16], 1)
  for (const z of [-0.72, 0.72]) s.wheel(0.2, z, 0.42)
  s.wheel(-0.75, 0, 0.16)
  return s.out
}

export function tello(step = 0.05) {
  const s = sketch(step)
  s.box([-0.55, 0.55], [0.6, 0.85], [-0.26, 0.26]); s.box([0.55, 0.66], [0.64, 0.8], [-0.1, 0.1], 1)
  for (const x of [-0.8, 0.8]) for (const z of [-0.8, 0.8]) {
    s.bar([Math.sign(x) * 0.4, 0.78, Math.sign(z) * 0.24], [x, 0.85, z])
    s.tube([x, 0.62, z], [x, 0.98, z], 0.07)
    s.ring([x, 1, z], 0.5, 1); s.ring([x, 0.92, z], 0.56, 1, 1)
    s.bar([x - 0.45, 1, z - 0.2], [x + 0.45, 1, z + 0.2])
  }
  return s.out
}

function lite6(step = 0.05) {
  const s = sketch(step)
  s.tube([0, 0, 0], [0, 0.35, 0], 0.32); s.tube([0, 0.35, 0], [0, 0.8, 0], 0.22)
  s.tube([0, 0.8, -0.28], [0, 0.8, 0.28], 0.22, 1)
  s.tube([0, 0.85, 0.12], [-0.35, 1.75, 0.12], 0.17)
  s.tube([-0.35, 1.8, -0.24], [-0.35, 1.8, 0.24], 0.2, 1)
  s.tube([-0.3, 1.85, 0], [0.75, 1.95, 0], 0.15)
  s.tube([0.85, 1.95, -0.18], [0.85, 1.95, 0.18], 0.16, 1)
  s.tube([0.85, 1.85, 0], [0.85, 1.25, 0], 0.12); s.bar([0.85, 1.25, 0], [0.85, 0.55, 0], 1)
  s.plate([0.4, 1.3], 0.52, [-0.4, 0.4])
  return s.out
}

function tractor(step = 0.06) {
  const s = sketch(step)
  s.box([0, 1.45], [0.6, 1.1], [-0.32, 0.32])
  for (const x of [0.45, 0.65, 0.85, 1.05]) for (const z of [-0.33, 0.33]) s.bar([x, 0.7, z], [x, 1, z])
  s.box([-0.85, 0], [0.7, 0.95], [-0.42, 0.42])
  for (const x of [-0.8, 0]) for (const z of [-0.4, 0.4]) s.bar([x, 0.95, z], [x, 1.95, z])
  s.plate([-0.9, 0.1], 1.95, [-0.48, 0.48]); s.bar([1, 1.1, 0.15], [1, 1.6, 0.15]); s.puck([-0.4, 1.97, 0], 0.13, 0.12)
  for (const z of [-0.66, 0.66]) { s.wheel(-0.6, z, 0.68, 0); s.wheel(1.15, z * 0.82, 0.36) }
  return s.out
}

export const ROBOTS = { campus, qcar, puzzlebot, tello, lite6, pioneer, tractor }
