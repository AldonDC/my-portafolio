import { useEffect, useRef } from 'react'

// Canvas that redraws only while on screen. `create(canvas, repaint)` returns draw(ctx, W, H, dt).
// With reduced motion it draws a single still frame.
export default function useCanvas(create, key) {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current, ctx = canvas.getContext('2d')
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0, last = 0
    const paint = (dt) => { if (canvas.width) draw(ctx, canvas.width, canvas.height, dt) }
    const draw = create(canvas, () => paint(0))
    const size = new ResizeObserver(() => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = canvas.clientWidth * ratio
      canvas.height = canvas.clientHeight * ratio
      paint(0)
    })
    size.observe(canvas)
    const loop = (now) => {
      paint(Math.min(0.05, (now - last) / 1000))
      last = now
      raf = requestAnimationFrame(loop)
    }
    const visible = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf)
      if (entry.isIntersecting && !still) { last = performance.now(); raf = requestAnimationFrame(loop) }
    })
    visible.observe(canvas)
    return () => { cancelAnimationFrame(raf); size.disconnect(); visible.disconnect() }
  }, [key]) // `create` is only read when the key changes

  return ref
}
