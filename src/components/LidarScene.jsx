import { useEffect, useRef } from 'react'
import { campus, puzzlebot, tello } from '../robots.js'

// Live LiDAR scene in plain WebGL: a vehicle drives a campus loop and its scans build the point-cloud map.
// A PuzzleBot follows it and a drone scouts ahead.
// The world is generated once (units are meters, y is up); the shader decides which points are already mapped.

const LAP = 46 // seconds per loop
const START = 0.42 // part of the loop already mapped on load
const RANGE = 24 // LiDAR range
const LOOP = [[-36, -14], [-14, -23], [14, -22], [36, -14], [35, 3], [17, 8], [11, 23], [-6, 27], [-15, 12], [-33, 4]]

function seeded(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Closed Catmull-Rom spline through LOOP; u in [0, 1).
function pathAt(u) {
  const n = LOOP.length
  const f = (((u % 1) + 1) % 1) * n
  const i = Math.floor(f)
  const t = f - i
  const [a, b, c, d] = [-1, 0, 1, 2].map((k) => LOOP[(i + k + n) % n])
  return [0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3))
}

function buildWorld() {
  const rand = seeded(9)
  const track = Array.from({ length: 240 }, (_, i) => pathAt(i / 240))
  const nearest = (x, z) => {
    let best = Infinity, at = 0
    for (let i = 0; i < track.length; i++) {
      const d = (track[i][0] - x) ** 2 + (track[i][1] - z) ** 2
      if (d < best) { best = d; at = i }
    }
    return [Math.sqrt(best), at / track.length]
  }
  const buildings = [
    [-26, -36, 22, 10, 9], [6, -37, 26, 11, 12], [47, -30, 12, 14, 7], [51, -3, 9, 22, 10], [33, 24, 20, 12, 8],
    [2, 42, 26, 9, 11], [-30, 24, 14, 18, 7], [-51, -6, 10, 22, 9], [6, -7, 18, 8, 6],
  ]
  const inside = (x, z) => buildings.some(([cx, cz, w, d]) => Math.abs(x - cx) < w / 2 && Math.abs(z - cz) < d / 2)
  const out = []
  const add = (x, y, z) => {
    const [dist, u] = nearest(x, z)
    if (dist < RANGE) out.push(x, y, z, u)
  }

  // Ground: the concentric rings a spinning LiDAR leaves at each pose
  for (let i = 0; i < 84; i++) {
    const [px, pz] = pathAt(i / 84)
    for (const radius of [2.4, 3.2, 4.3, 5.8, 7.8, 10.5, 14.5]) {
      const count = Math.round(16 + radius * 5)
      for (let k = 0; k < count; k++) {
        const a = (k / count) * Math.PI * 2 + i
        const x = px + Math.cos(a) * radius, z = pz + Math.sin(a) * radius
        if (!inside(x, z)) add(x, (rand() - 0.5) * 0.08, z)
      }
    }
  }
  // Facades: horizontal scan lines, with window openings
  for (const [cx, cz, w, d, h] of buildings) {
    for (let y = 0.3; y < h; y += 0.52) {
      for (let s = 0; s < 2 * (w + d); s += 0.36) {
        const glass = y % 3 > 1 && y % 3 < 2.3 && s % 2.8 > 0.8 && s % 2.8 < 2.2
        if (glass && rand() > 0.12) continue
        let x, z
        if (s < w) { x = s - w / 2; z = -d / 2 } else if (s < w + d) { x = w / 2; z = s - w - d / 2 }
        else if (s < 2 * w + d) { x = s - w - d - w / 2; z = d / 2 } else { x = -w / 2; z = s - 2 * w - d - d / 2 }
        add(cx + x + rand() * 0.07, y + rand() * 0.07, cz + z + rand() * 0.07)
      }
    }
  }
  // Trees and parked cars along the route
  for (let i = 0; i < 170; i++) {
    const [px, pz] = pathAt(rand())
    const a = rand() * Math.PI * 2, reach = 5 + rand() * 9
    const x = px + Math.cos(a) * reach, z = pz + Math.sin(a) * reach
    if (nearest(x, z)[0] < 4.4 || inside(x, z)) continue
    if (i % 4 === 0) {
      for (let k = 0; k < 130; k++) {
        const side = rand() * 12.4, top = rand() < 0.35
        const lx = side < 8.4 ? (side % 4.2) - 2.1 : side < 10.4 ? -2.1 : 2.1
        const lz = side < 8.4 ? (side < 4.2 ? -0.9 : 0.9) : (side % 2) - 1
        add(x + (top ? (rand() - 0.5) * 2.4 : lx), top ? 1.45 : 0.25 + Math.floor(rand() * 4) * 0.24, z + (top ? (rand() - 0.5) * 1.5 : lz))
      }
    } else {
      const h = 2.2 + rand() * 1.8, size = 1.2 + rand() * 1.3
      for (let k = 0; k < 14; k++) add(x + rand() * 0.2, (k / 14) * h, z + rand() * 0.2)
      for (let k = 0; k < 170; k++) {
        const t = rand() * Math.PI * 2, c = rand() * 2 - 1, q = size * (0.72 + rand() * 0.34), s = Math.sqrt(1 - c * c)
        add(x + Math.cos(t) * s * q, h + size * 0.6 + c * q, z + Math.sin(t) * s * q)
      }
    }
  }
  return new Float32Array(out)
}

const VERTEX = `
attribute vec4 p; // xyz + path position at which the point is first scanned
uniform mat4 view; uniform vec4 car; // x, z, cos, sin
uniform vec2 body; // robot size, height above ground
uniform vec3 tint; uniform float mapped, sweep, scale; uniform int kind; // 0 map, 1 robot, 2 trajectory
varying vec4 color;
vec3 ramp(float t) { // blue, green, yellow by height, like the SLAM map
  vec3 c = mix(vec3(.16, .36, .95), vec3(.10, .78, .72), smoothstep(0., .25, t));
  c = mix(c, vec3(.45, .88, .30), smoothstep(.2, .55, t));
  return mix(c, vec3(1., .84, .25), smoothstep(.5, 1., t));
}
void main() {
  vec3 w = p.xyz; float size = 1.;
  if (kind == 1) {
    w = vec3(car.x, body.y, car.y) + body.x * vec3(p.x * car.z - p.z * car.w, p.y, p.x * car.w + p.z * car.z);
    color = vec4(mix(tint, vec3(.30, .52, 1.), p.w), 1.);
  } else if (kind == 2) {
    color = vec4(.95, .97, 1., p.w <= mapped ? .95 : .0); size = 1.7;
  } else {
    vec2 d = w.xz - car.xy; float dist = length(d);
    float behind = fract((sweep - atan(d.y, d.x)) / 6.28318);
    float hit = (1. - smoothstep(10., ${RANGE}.0, dist)) * pow(1. - behind, 5.);
    float near = 1. - smoothstep(4., ${RANGE}.0, dist);
    float seen = p.w <= mapped || dist < 9. ? 1. : 0.;
    color = vec4(ramp(clamp(w.y / 9., 0., 1.)) + hit * .55, seen * (.55 + .35 * near + .6 * hit));
    size = 1. + hit * .5;
  }
  gl_Position = view * vec4(w, 1.);
  gl_PointSize = clamp(scale * size / gl_Position.w, 1., 7.);
}`
const FRAGMENT = `precision mediump float; varying vec4 color;
void main() { if (color.a < .01) discard; gl_FragColor = color; }`

const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const unit = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l) }

// Projection * look-at. shiftX / shiftY move the subject on screen to leave room for the text.
function camera(eye, target, aspect, shiftX, shiftY) {
  const f = 1 / Math.tan(0.4), near = 1, far = 300
  const z = unit(eye.map((v, i) => v - target[i])), x = unit(cross([0, 1, 0], z)), y = cross(z, x)
  const rows = [[...x, -dot(x, eye)], [...y, -dot(y, eye)], [...z, -dot(z, eye)]]
  const m = [
    rows[0].map((v, i) => (v * f) / aspect - rows[2][i] * shiftX),
    rows[1].map((v, i) => v * f - rows[2][i] * shiftY),
    rows[2].map((v, i) => (v * (far + near)) / (near - far) + (i === 3 ? (2 * far * near) / (near - far) : 0)),
    rows[2].map((v) => -v),
  ]
  return new Float32Array([0, 1, 2, 3].flatMap((c) => m.map((row) => row[c])))
}

function createRenderer(gl) {
  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)
  const at = Object.fromEntries(['view', 'car', 'mapped', 'sweep', 'scale', 'kind', 'body', 'tint'].map((n) => [n, gl.getUniformLocation(program, n)]))
  const loc = gl.getAttribLocation(program, 'p')
  gl.enableVertexAttribArray(loc)
  gl.enable(gl.BLEND)
  const line = new Float32Array(Array.from({ length: 700 }, (_, i) => { const [x, z] = pathAt(i / 700); return [x, 0.12, z, i / 700] }).flat())
  const upload = (data) => {
    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW)
    return { buffer, count: data.length / 4 }
  }
  const world = upload(buildWorld()), trail = upload(line)
  const robots = [
    { ...upload(campus(0.055)), size: 1.5, tint: [0.94, 0.96, 0.95], ahead: 0, height: () => 0 },
    { ...upload(puzzlebot(0.06)), size: 1.5, tint: [0.94, 0.96, 0.95], ahead: -0.034, height: () => 0 },
    { ...upload(tello(0.06)), size: 1.7, tint: [0.94, 0.96, 0.95], ahead: 0.045, height: (t) => 6 + Math.sin(t * 1.3) * 0.5 },
  ]
  const draw = ({ buffer, count }, kind) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, 0, 0)
    gl.uniform1i(at.kind, kind)
    gl.blendFunc(gl.SRC_ALPHA, kind === 0 ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA) // only the map glows
    gl.drawArrays(gl.POINTS, 0, count)
  }

  return ({ width, height, ratio, u, time, yaw, away = 0 }) => {
    const pose = (at) => { const [x, z] = pathAt(at), [ax, az] = pathAt(at + 0.004); const a = Math.atan2(az - z, ax - x); return [x, z, Math.cos(a), Math.sin(a)] }
    const lead = pose(u), [x, z] = lead
    const aspect = width / height, wide = aspect > 1.15
    const target = [x * 0.62, 1, z * 0.62], distance = wide ? 46 : 58
    const angle = 0.9 + time * 0.035 + yaw + away * 0.7 // the camera turns and climbs as the page scrolls away
    const eye = [target[0] + Math.cos(angle) * distance, (wide ? 25 : 36) + away * 26, target[2] + Math.sin(angle) * distance]
    gl.viewport(0, 0, width, height)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.uniformMatrix4fv(at.view, false, camera(eye, target, aspect, wide ? 0.36 : 0, wide ? 0.16 : 0.74))
    gl.uniform4f(at.car, ...lead)
    gl.uniform1f(at.mapped, u)
    gl.uniform1f(at.sweep, time * 3.6)
    gl.uniform1f(at.scale, 112 * ratio)
    draw(world, 0)
    draw(trail, 2)
    for (const robot of robots) {
      gl.uniform4f(at.car, ...pose(u + robot.ahead))
      gl.uniform2f(at.body, robot.size, robot.height(time))
      gl.uniform3f(at.tint, ...robot.tint)
      draw(robot, 1)
    }
  }
}

export default function LidarScene({ poster }) {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const gl = canvas.getContext('webgl', { antialias: false, alpha: true })
    const render = gl && createRenderer(gl)
    if (!render) { canvas.style.background = `url("${poster}") center / cover`; return } // no WebGL: still from the real SLAM run

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0, last = 0, time = 0, yaw = 0, drag = null
    const draw = () => render({
      width: canvas.width, height: canvas.height, ratio: canvas.width / canvas.clientWidth,
      u: still ? 0.999 : START + time / LAP, time, yaw,
      away: still ? 0 : Math.min(1, scrollY / innerHeight),
    })
    const loop = (now) => {
      time += Math.min(0.05, (now - last) / 1000)
      last = now
      draw()
      raf = requestAnimationFrame(loop)
    }
    const size = new ResizeObserver(() => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.75)
      canvas.width = Math.round(canvas.clientWidth * ratio)
      canvas.height = Math.round(canvas.clientHeight * ratio)
      if (canvas.width && canvas.height) draw()
    })
    size.observe(canvas)
    const visible = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf)
      if (entry.isIntersecting && !still) { last = performance.now(); raf = requestAnimationFrame(loop) }
    })
    visible.observe(canvas)

    // Sideways drags turn the view; vertical swipes keep scrolling the page (touch-action: pan-y)
    const down = (e) => { drag = e.clientX; canvas.setPointerCapture(e.pointerId) }
    const move = (e) => { if (drag !== null) { yaw += (e.clientX - drag) * 0.005; drag = e.clientX; if (still) draw() } }
    const up = () => { drag = null }
    canvas.addEventListener('pointerdown', down)
    canvas.addEventListener('pointermove', move)
    canvas.addEventListener('pointerup', up)
    canvas.addEventListener('pointercancel', up)
    return () => {
      cancelAnimationFrame(raf); size.disconnect(); visible.disconnect()
      canvas.removeEventListener('pointerdown', down); canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerup', up); canvas.removeEventListener('pointercancel', up)
    }
  }, [poster])

  return <canvas ref={ref} className="lidar" aria-hidden="true" />
}
