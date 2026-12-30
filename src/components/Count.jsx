import { useEffect, useRef } from 'react'
import { calm } from '../motion.js'

// Text whose first number counts up the first time it is seen
export default function Count({ children: text }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current, goal = Number(text.match(/\d+/)?.[0])
    if (!goal || calm()) return
    let raf = 0
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      io.disconnect()
      const start = performance.now()
      const step = (now) => {
        const k = Math.min(1, Math.max(0, (now - start) / 1100))
        el.textContent = text.replace(/\d+/, Math.round(goal * (1 - (1 - k) ** 3)))
        if (k < 1) raf = requestAnimationFrame(step)
      }
      raf = requestAnimationFrame(step)
    }, { threshold: 0.6 })
    io.observe(el)
    return () => { io.disconnect(); cancelAnimationFrame(raf); el.textContent = text }
  }, [text])
  return <strong ref={ref}>{text}</strong>
}
