import { ROBOTS } from '../robots.js'
import useCanvas from '../useCanvas.js'

// One rotating point-cloud robot. Spins faster while its link is hovered.
export default function RobotView({ robot, spin = 0.7 }) {
  const ref = useCanvas((canvas) => {
    const host = canvas.closest('a'), pts = ROBOTS[robot]()
    let top = 0, reach = 0, angle = spin, t = 0
    for (let k = 0; k < pts.length; k += 4) { top = Math.max(top, pts[k + 1]); reach = Math.max(reach, Math.hypot(pts[k], pts[k + 2])) }

    return (ctx, W, H, dt) => {
      t += dt
      angle += dt * (host?.matches(':hover') ? 1.6 : 0.45)
      const scale = Math.min((W * 0.46) / reach, (H * 0.74) / (top + reach * 0.5))
      const c = Math.cos(angle), s = Math.sin(angle), dot = Math.max(1.4, scale * reach / 68)
      const bob = robot === 'tello' ? 0.35 + Math.sin(t * 1.8) * 0.08 : 0
      ctx.clearRect(0, 0, W, H)
      for (let k = 0; k < pts.length; k += 4) {
        const x = pts[k] * c - pts[k + 2] * s, z = pts[k] * s + pts[k + 2] * c
        const depth = z / reach // -1 far, 1 near
        ctx.fillStyle = pts[k + 3] ? '#5b8cff' : depth > 0.25 ? '#f4f6f4' : depth > -0.3 ? '#a4b2b8' : '#5f7078'
        ctx.fillRect(W / 2 + x * scale, H * 0.84 - (pts[k + 1] + bob) * scale * 0.94 + z * scale * 0.34 - reach * scale * 0.12, dot, dot)
      }
    }
  }, robot)

  return <canvas ref={ref} aria-hidden="true" />
}
