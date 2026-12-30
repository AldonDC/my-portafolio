import { asset } from '../data.js'
import useCanvas from '../useCanvas.js'

// Small animated recreations, drawn on a 640 x 400 stage that covers the canvas.
const FONT = 'Archivo, Arial, sans-serif'
const BLUE = '#5b8cff'
const TAU = Math.PI * 2

// Path through points and arcs ([cx, cy, r, from, to]) that can be sampled by distance.
function route(parts, closed) {
  const pts = []
  for (const p of parts) {
    if (p.length === 2) pts.push(p)
    else for (let i = 0; i <= 24; i++) { const a = p[3] + ((p[4] - p[3]) * i) / 24; pts.push([p[0] + Math.cos(a) * p[2], p[1] + Math.sin(a) * p[2]]) }
  }
  if (closed) pts.push(pts[0])
  const at = [0]
  for (let i = 1; i < pts.length; i++) at.push(at[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
  const length = at.at(-1)
  return {
    length,
    point(d) {
      d = closed ? ((d % length) + length) % length : Math.max(0, Math.min(length, d))
      let i = 1
      while (i < at.length - 1 && at[i] < d) i++
      const k = (d - at[i - 1]) / (at[i] - at[i - 1] || 1)
      return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k]
    },
  }
}

function trace(ctx, path, from, to, color, width, dash = []) {
  ctx.beginPath()
  for (let d = from; d < to; d += 4) ctx.lineTo(...path.point(d))
  ctx.lineTo(...path.point(to))
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineJoin = 'round'; ctx.lineCap = 'round'
  ctx.setLineDash(dash); ctx.stroke(); ctx.setLineDash([])
}
function dot(ctx, [x, y], r, fill) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = fill; ctx.fill() }
function placed(ctx, [x, y], angle, draw) { ctx.save(); ctx.translate(x, y); ctx.rotate(angle); draw(); ctx.restore() }
function text(ctx, s, x, y, color = '#f0f2f0', size = 13) { ctx.font = `600 ${size}px ${FONT}`; ctx.fillStyle = color; ctx.fillText(s, x, y) }

// Vehicle that chases a point ahead on its route (pure pursuit).
function chaser(path, speed, ahead, length) {
  const start = path.point(0), next = path.point(8)
  const v = { x: start[0], y: start[1], heading: Math.atan2(next[1] - start[1], next[0] - start[0]), d: 0, target: path.point(ahead) }
  v.step = (dt) => {
    v.d += speed * dt
    v.target = path.point(v.d + ahead)
    const a = Math.atan2(v.target[1] - v.y, v.target[0] - v.x) - v.heading
    v.steer = Math.atan2(2 * length * Math.sin(a), Math.hypot(v.target[0] - v.x, v.target[1] - v.y))
    v.heading += ((speed * Math.tan(v.steer)) / length) * dt
    v.x += Math.cos(v.heading) * speed * dt
    v.y += Math.sin(v.heading) * speed * dt
  }
  return v
}

const SCENES = {
  // QCar 2 lapping the outer lane of the competition track (QLabs top view)
  qcar2(repaint) {
    const image = new Image()
    image.onload = repaint
    image.src = asset('img/projects/qcar2-track.jpg')
    const s = 640 / 1536, p = (x, y) => [x * s, (y - 50) * s], arc = (x, y, r, a, b) => [...p(x, y), r * s, a, b]
    const path = route([
      p(1140, 185), p(430, 180), arc(430, 295, 115, -TAU / 4, -TAU / 2), p(315, 730), arc(465, 730, 150, TAU / 2, TAU / 4),
      p(1080, 880), p(1125, 862), p(1262, 728), p(1285, 670), p(1285, 330), arc(1140, 330, 145, 0, -TAU / 4),
    ], true)
    const car = chaser(path, 46, 24, 13)
    return (ctx, dt) => {
      car.step(dt)
      if (image.complete && image.naturalWidth) ctx.drawImage(image, 0, 0, 640, 400)
      trace(ctx, path, car.d - 210, car.d - 4, 'rgb(255 255 255 / .75)', 2)
      trace(ctx, path, car.d + 6, car.d + 150, BLUE, 3.5, [1, 7])
      dot(ctx, car.target, 4, '#fff'); dot(ctx, car.target, 2.4, BLUE)
      placed(ctx, [car.x, car.y], car.heading, () => {
        const scan = ctx.createRadialGradient(0, 0, 4, 0, 0, 62)
        scan.addColorStop(0, 'rgb(91 140 255 / .55)'); scan.addColorStop(1, 'rgb(91 140 255 / 0)')
        ctx.fillStyle = scan; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 62, -0.7, 0.7); ctx.fill()
        ctx.fillStyle = '#0c0d0e'; for (const [x, y] of [[-8, -7], [6, -7], [-8, 4.5], [6, 4.5]]) ctx.fillRect(x, y, 5, 2.5)
        ctx.fillStyle = '#e9ecea'; ctx.beginPath(); ctx.roundRect(-11, -5.5, 22, 11, 3); ctx.fill()
        ctx.fillStyle = '#2b63f6'; ctx.fillRect(4, -4, 3, 8); dot(ctx, [-2, 0], 2.8, '#17191b')
      })
    }
  },

  // Pioneer 3DX following a sphere: camera detection turns into steering
  pioneer() {
    const robot = { x: 150, y: 285, heading: 0 }
    let t = 0
    const target = () => [390 + Math.sin(t * 0.5) * 170, 285 + Math.sin(t) * 75]
    return (ctx, dt) => {
      t += dt
      const ball = target(), dist = Math.hypot(ball[0] - robot.x, ball[1] - robot.y)
      const error = ((Math.atan2(ball[1] - robot.y, ball[0] - robot.x) - robot.heading + TAU * 1.5) % TAU) - TAU / 2
      robot.heading += error * 2.4 * dt
      const speed = Math.max(0, Math.min(95, (dist - 85) * 1.6)) * Math.max(0, Math.cos(error))
      robot.x += Math.cos(robot.heading) * speed * dt
      robot.y += Math.sin(robot.heading) * speed * dt
      for (let y = 0; y < 8; y++) for (let x = 0; x < 13; x++) { ctx.fillStyle = (x + y) % 2 ? '#a9a59b' : '#c4c0b6'; ctx.fillRect(x * 50, y * 50, 50, 50) }
      placed(ctx, [robot.x, robot.y], robot.heading, () => {
        ctx.fillStyle = 'rgb(43 99 246 / .20)'; ctx.beginPath(); ctx.moveTo(18, 0); ctx.arc(18, 0, 190, -0.5, 0.5); ctx.fill()
        ctx.fillStyle = '#17191b'; ctx.fillRect(-13, -27, 24, 8); ctx.fillRect(-13, 19, 24, 8)
        ctx.fillStyle = '#b3261e'; ctx.beginPath(); ctx.roundRect(-27, -19, 52, 38, 13); ctx.fill()
        ctx.fillStyle = '#26292c'; ctx.beginPath(); ctx.roundRect(-20, -14, 36, 28, 9); ctx.fill()
        ctx.fillStyle = BLUE; ctx.fillRect(10, -6, 9, 12)
      })
      dot(ctx, [ball[0] + 4, ball[1] + 6], 16, 'rgb(0 0 0 / .22)'); dot(ctx, ball, 16, '#2fa84f'); dot(ctx, [ball[0] - 5, ball[1] - 5], 4.5, '#a8e6b8')

      // what the vision sensor sees
      const [vx, vy, vw, vh] = [20, 20, 216, 136], cx = vx + vw / 2
      ctx.save(); ctx.beginPath(); ctx.roundRect(vx, vy, vw, vh, 8); ctx.clip()
      ctx.fillStyle = '#0b0c0d'; ctx.fillRect(vx, vy, vw, vh * 0.42); ctx.fillStyle = '#b7b3a8'; ctx.fillRect(vx, vy + vh * 0.42, vw, vh)
      const r = Math.min(40, 2300 / Math.max(50, dist)), bx = cx + (error / 0.5) * (vw / 2), by = vy + vh * 0.42 + r * 0.9
      dot(ctx, [bx, by], r, '#2fa84f')
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.strokeRect(bx - r - 4, by - r - 4, r * 2 + 8, r * 2 + 8)
      ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(cx, vy); ctx.lineTo(cx, vy + vh); ctx.stroke(); ctx.setLineDash([])
      ctx.fillStyle = BLUE; ctx.fillRect(Math.min(cx, bx), vy + vh - 9, Math.abs(bx - cx), 5)
      ctx.restore()
      ctx.strokeStyle = '#17191b'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(vx, vy, vw, vh, 8); ctx.stroke()
    }
  },
  // Electronics as a live block diagram
  tractorBus: () => diagram([
    ['STM32H755', 'Cortex-M7 + M4', 230, 150, 180, 100],
    ['NRF24L01', '2.4 GHz', 24, 30, 150, 66], ['MPU6050', 'IMU', 24, 167, 150, 66], ['Arduino', 'encoder, buzzer', 24, 304, 150, 66],
    ['Servo', 'steering', 466, 78, 150, 66], ['ESC', 'drive motor', 466, 256, 150, 66],
  ], [[1, 0, 'SPI'], [2, 0, 'I2C'], [3, 0, 'CAN'], [0, 4, 'PWM'], [0, 5, 'PWM']]),
  amrBus: () => diagram([
    ['PC', 'ROS 2', 24, 40, 130, 66], ['Feather TX', 'RP2040 CAN', 24, 270, 150, 72], ['Feather RX', 'RP2040 CAN', 250, 270, 150, 72],
    ['OLED', 'SSD1306', 250, 40, 150, 66], ['Pololu', 'motor driver', 480, 270, 136, 72], ['Brake', 'linear actuator', 480, 40, 136, 66],
  ], [[0, 1, 'Serial'], [1, 2, 'CAN'], [2, 3, 'I2C'], [2, 4, 'PWM'], [4, 5, '12 V']]),
}

const ES = { steering: 'dirección', 'drive motor': 'tracción', 'motor driver': 'driver de motor', 'linear actuator': 'actuador lineal', Brake: 'Freno' }

function diagram(nodes, links) {
  let t = 0
  const say = (word) => (document.documentElement.lang === 'es' && ES[word]) || word
  const center = ([, , x, y, w, h]) => [x + w / 2, y + h / 2]
  return (ctx, dt) => {
    t += dt
    ctx.fillStyle = '#1b1f22'; ctx.fillRect(0, 0, 640, 400)
    for (const [a, b, label] of links) {
      const p = center(nodes[a]), q = center(nodes[b])
      ctx.strokeStyle = '#4a5559'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(...p); ctx.lineTo(...q); ctx.stroke()
      for (let i = 0; i < 4; i++) { const k = (t * 0.32 + i / 4) % 1; dot(ctx, [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k], 5, BLUE) }
      // label halfway along the visible part of the wire
      const edge = (n, from, to) => { const dx = to[0] - from[0], dy = to[1] - from[1]; return Math.min(Math.abs(n[4] / 2 / (dx || 1e-6)), Math.abs(n[5] / 2 / (dy || 1e-6))) }
      const k = (edge(nodes[a], p, q) + 1 - edge(nodes[b], q, p)) / 2, x = p[0] + (q[0] - p[0]) * k, y = p[1] + (q[1] - p[1]) * k
      ctx.font = `600 15px ${FONT}`
      const w = ctx.measureText(label).width + 14
      ctx.fillStyle = '#1b1f22'; ctx.fillRect(x - w / 2, y - 12, w, 24)
      ctx.textAlign = 'center'; text(ctx, label, x, y + 5, '#8fb0ff', 15); ctx.textAlign = 'left'
    }
    nodes.forEach(([name, sub, x, y, w, h], i) => {
      const main = i === 0 && w > 170
      ctx.fillStyle = main ? '#2b63f6' : '#e9ecea'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill()
      ctx.textAlign = 'center'
      text(ctx, say(name), x + w / 2, y + h / 2 - 1, main ? '#fff' : '#17191b', main ? 22 : 18)
      text(ctx, say(sub), x + w / 2, y + h / 2 + 19, main ? '#dbe5ff' : '#50575a', 14)
      ctx.textAlign = 'left'
    })
  }
}

export default function MiniSim({ scene, label }) {
  const ref = useCanvas((canvas, repaint) => {
    const draw = SCENES[scene](repaint)
    // start with the scene already under way
    const warm = canvas.ownerDocument.createElement('canvas').getContext('2d')
    for (let i = 0; i < 240; i++) draw(warm, 1 / 30)
    return (ctx, W, H, dt) => {
      const k = Math.max(W / 640, H / 400)
      ctx.setTransform(k, 0, 0, k, (W - 640 * k) / 2, (H - 400 * k) / 2)
      draw(ctx, dt)
    }
  }, scene)

  return <canvas ref={ref} role="img" aria-label={label} />
}
