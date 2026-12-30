// Small solid-mesh renderer in plain WebGL, shared by the digital twin and the exploded vehicle.
// x forward, y up, z right. A mesh is a flat array of vertices: position, normal, color (9 numbers).

const TAU = Math.PI * 2
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255)
const sub = (a, b) => a.map((v, i) => v - b[i])
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l) }

export function shape() {
  const out = []
  const s = {
    out,
    tri(a, b, c, color, normals) {
      const n = normals ?? Array(3).fill(unit(cross(sub(b, a), sub(c, a))))
      ;[a, b, c].forEach((p, i) => out.push(...p, ...n[i], ...color))
      return s
    },
    quad(a, b, c, d, color, n) {
      s.tri(a, b, c, color, n && [n[0], n[1], n[2]])
      return s.tri(a, c, d, color, n && [n[0], n[2], n[3]])
    },
    // Box from its center and size
    box([x, y, z], [w, h, d], color) {
      const c = hex(color), p = (i, j, k) => [x + (i * w) / 2, y + (j * h) / 2, z + (k * d) / 2]
      s.quad(p(-1, 1, -1), p(-1, 1, 1), p(1, 1, 1), p(1, 1, -1), c); s.quad(p(-1, -1, -1), p(1, -1, -1), p(1, -1, 1), p(-1, -1, 1), c)
      s.quad(p(1, -1, -1), p(1, 1, -1), p(1, 1, 1), p(1, -1, 1), c); s.quad(p(-1, -1, -1), p(-1, -1, 1), p(-1, 1, 1), p(-1, 1, -1), c)
      s.quad(p(-1, -1, 1), p(1, -1, 1), p(1, 1, 1), p(-1, 1, 1), c); return s.quad(p(-1, -1, -1), p(-1, 1, -1), p(1, 1, -1), p(1, -1, -1), c)
    },
    // Cylinder or cone between two points
    tube(a, b, r, color, r2 = r, seg = 28) {
      const c = hex(color), w = unit(sub(b, a)), u = unit(cross(w, Math.abs(w[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), v = cross(w, u)
      const dir = (i) => u.map((q, k) => q * Math.cos((i / seg) * TAU) + v[k] * Math.sin((i / seg) * TAU))
      const at = (p, d, q) => p.map((n, k) => n + d[k] * q)
      for (let i = 0; i < seg; i++) {
        const d = dir(i), e = dir(i + 1)
        s.quad(at(a, d, r), at(a, e, r), at(b, e, r2), at(b, d, r2), c, [d, e, e, d])
        s.tri(b, at(b, d, r2), at(b, e, r2), c); s.tri(a, at(a, e, r), at(a, d, r), c)
      }
      return s
    },
    // Wheel with its axle along z; `side` is the outer face (1 or -1)
    wheel([x, y, z], r, width, side, rim = '#d5dad9') {
      const at = (dz) => [x, y, z + dz * side]
      s.tube(at(-width / 2), at(width * 0.4), r, '#1d2022'); s.tube(at(width * 0.4), at(width / 2), r, '#26292c', r * 0.9)
      s.tube(at(width * 0.3), at(width * 0.52), r * 0.64, rim, r * 0.6); s.tube(at(width * 0.4), at(width * 0.72), r * 0.16, '#6b7376')
      for (let i = 0; i < 6; i++) {
        const q = (i / 6) * TAU, p = [x + Math.cos(q) * r * 0.4, y + Math.sin(q) * r * 0.4, 0]
        s.tube([p[0], p[1], z + side * width * 0.5], [p[0], p[1], z + side * width * 0.54], r * 0.1, '#2b2f32', r * 0.1, 10)
      }
      return s
    },
    // Flat ring or disc lying on the ground
    ring(x, z, r0, r1, y, color, seg = 48) {
      const c = hex(color), up = Array(4).fill([0, 1, 0]), p = (r, i) => [x + Math.cos((i / seg) * TAU) * r, y, z + Math.sin((i / seg) * TAU) * r]
      for (let i = 0; i < seg; i++) s.quad(p(r0, i), p(r0, i + 1), p(r1, i + 1), p(r1, i), c, up)
      return s
    },
    // Flat strip along points [x, z]
    strip(points, width, y, color) {
      const c = hex(color), up = Array(4).fill([0, 1, 0])
      const side = points.map((p, i) => { const a = points[Math.max(0, i - 1)], b = points[Math.min(points.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [((a[1] - b[1]) / l) * width / 2, ((b[0] - a[0]) / l) * width / 2] })
      const p = (i, k) => [points[i][0] + side[i][0] * k, y, points[i][1] + side[i][1] * k]
      for (let i = 1; i < points.length; i++) s.quad(p(i - 1, -1), p(i - 1, 1), p(i, 1), p(i, -1), c, up)
      return s
    },
  }
  return s
}

const mul = (a, b) => { // column-major 4x4
  const o = new Float32Array(16)
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]
  return o
}
export const place = (x = 0, y = 0, z = 0, yaw = 0) => { // yaw turns x towards z
  const c = Math.cos(yaw), s = Math.sin(yaw)
  return new Float32Array([c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0, x, y, z, 1])
}

// Camera that orbits `target`: yaw and pitch in radians. `fit` is the half-width to keep in view on narrow canvases.
export function orbit({ target, yaw, pitch, distance, fov = 0.62, fit = 0 }, aspect) {
  const f = 1 / Math.tan(fov / 2)
  const far = Math.max(distance, (fit * f) / aspect)
  const eye = [target[0] + Math.cos(yaw) * Math.cos(pitch) * far, target[1] + Math.sin(pitch) * far, target[2] + Math.sin(yaw) * Math.cos(pitch) * far]
  const w = unit(sub(eye, target)), u = unit(cross([0, 1, 0], w)), v = cross(w, u), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
  const view = new Float32Array([u[0], v[0], w[0], 0, u[1], v[1], w[1], 0, u[2], v[2], w[2], 0, -dot(u, eye), -dot(v, eye), -dot(w, eye), 1])
  const near = far * 0.05, end = far * 8
  const lens = new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (end + near) / (near - end), -1, 0, 0, (2 * end * near) / (near - end), 0])
  return mul(lens, view)
}
export const project = (m, [x, y, z]) => {
  const w = m[3] * x + m[7] * y + m[11] * z + m[15]
  return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w, (m[1] * x + m[5] * y + m[9] * z + m[13]) / w]
}

const VERT = `attribute vec3 p, n, c; uniform mat4 cam, model; varying vec3 vn, vc;
void main() { vn = mat3(model) * n; vc = c; gl_Position = cam * model * vec4(p, 1.); }`
const FRAG = `precision mediump float; varying vec3 vn, vc; uniform vec4 look; // glow, dim, flat, opacity
void main() {
  vec3 n = normalize(vn);
  float light = .46 + .66 * max(dot(n, normalize(vec3(.45, .9, .55))), 0.) + .22 * max(dot(n, normalize(vec3(-.7, .25, -.6))), 0.);
  vec3 col = mix(vc * light, vc, look.z);
  col = mix(col, vec3(.36, .55, 1.), look.x * .42);
  gl_FragColor = vec4(mix(col, vec3(.3, .34, .37), look.y) * look.w, look.w);
}`

// Returns null without WebGL. `render(camera, items)`: items are { mesh, model, glow, dim, flat, opacity }.
export function createStage(canvas) {
  const gl = canvas.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true })
  if (!gl) return null
  const program = gl.createProgram()
  for (const [type, code] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, code); gl.compileShader(shader); gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)
  const uniform = (name) => gl.getUniformLocation(program, name)
  const cam = uniform('cam'), model = uniform('model'), look = uniform('look')
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  const here = place()
  return {
    mesh(data, reuse) {
      const m = reuse ?? { buffer: gl.createBuffer() }
      m.count = data.length / 9
      gl.bindBuffer(gl.ARRAY_BUFFER, m.buffer); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), reuse ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW)
      return m
    },
    render(camera, items) {
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      gl.uniformMatrix4fv(cam, false, camera)
      for (const it of items) {
        gl.bindBuffer(gl.ARRAY_BUFFER, it.mesh.buffer)
        ;['p', 'n', 'c'].forEach((name, i) => { const a = gl.getAttribLocation(program, name); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 3, gl.FLOAT, false, 36, i * 12) })
        gl.uniformMatrix4fv(model, false, it.model ?? here)
        gl.uniform4f(look, it.glow ?? 0, it.dim ?? 0, it.flat ?? 0, it.opacity ?? 1)
        gl.drawArrays(gl.TRIANGLES, 0, it.mesh.count)
      }
    },
  }
}
