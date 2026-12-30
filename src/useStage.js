import { useEffect, useRef, useState } from 'react'
import { createStage, orbit } from './mesh.js'

// WebGL canvas for solid 3D models: drag to orbit, draws only while on screen.
// `create(stage, canvas, repaint)` returns { view, frame(dt, still) }: `view` is the orbit camera and
// `frame` returns the items to draw; `after(camera)` runs once drawn. With reduced motion it draws on demand.
export default function useStage(create) {
  const ref = useRef(null)
  const [life, setLife] = useState(0) // grows when the browser gives back a lost context

  useEffect(() => {
    const canvas = ref.current, stage = createStage(canvas)
    if (!stage) { canvas.hidden = true; canvas.parentElement.dataset.off = canvas.getAttribute('aria-label'); return }
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0, last = 0, grab = null, pending = 0
    const repaint = () => { if (!pending) pending = requestAnimationFrame(() => { pending = 0; paint(0) }) }
    const scene = create(stage, canvas, repaint)
    const { view } = scene
    const paint = (dt) => {
      if (!canvas.width) return
      const items = scene.frame(dt, still)
      const camera = orbit(view, canvas.width / canvas.height)
      stage.render(camera, items)
      scene.after?.(camera, canvas.clientWidth, canvas.clientHeight)
    }
    const size = new ResizeObserver(() => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = canvas.clientWidth * ratio; canvas.height = canvas.clientHeight * ratio
      paint(0)
    })
    size.observe(canvas)
    const loop = (now) => { paint(Math.min(0.05, (now - last) / 1000)); last = now; raf = requestAnimationFrame(loop) }
    const visible = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf)
      if (entry.isIntersecting && !still) { last = performance.now(); raf = requestAnimationFrame(loop) }
    })
    visible.observe(canvas)

    const lost = (e) => e.preventDefault(), back = () => setLife((n) => n + 1)
    canvas.addEventListener('webglcontextlost', lost); canvas.addEventListener('webglcontextrestored', back)
    const down = (e) => { grab = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId) }
    const move = (e) => {
      if (!grab) return
      view.yaw += (e.clientX - grab[0]) * 0.008
      view.pitch = Math.max(0.12, Math.min(1.45, view.pitch + (e.clientY - grab[1]) * 0.006))
      view.touched = true
      grab = [e.clientX, e.clientY]
      if (still) repaint()
    }
    const up = () => { grab = null }
    canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move)
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up)
    return () => {
      cancelAnimationFrame(raf); cancelAnimationFrame(pending); size.disconnect(); visible.disconnect()
      canvas.removeEventListener('webglcontextlost', lost); canvas.removeEventListener('webglcontextrestored', back)
      canvas.removeEventListener('pointerdown', down); canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerup', up); canvas.removeEventListener('pointercancel', up)
    }
  }, [life]) // `create` is only read on mount

  return ref
}
