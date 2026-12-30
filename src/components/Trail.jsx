import { useEffect, useRef } from 'react'
import { calm, onScroll } from '../motion.js'
import Rover from './Rover.jsx'

// Dotted route through the `.mark` elements of a list. The vehicle advances with the scroll and lights each stop it reaches.
// `across`: horizontal on wide screens, vertical on tablets and phones.
export default function Trail({ across = false, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const host = ref.current, still = calm()
    let last = 0
    const paint = () => {
      const box = host.getBoundingClientRect()
      if (host.dataset.ready && (box.bottom < -200 || box.top > innerHeight + 200)) return null
      const flat = across && innerWidth > 1000
      const marks = [...host.querySelectorAll('.mark')]
      const stops = marks.map((m) => { const r = m.getBoundingClientRect(); return flat ? r.left + r.width / 2 - box.left : r.top + r.height / 2 - box.top })
      const from = stops[0], to = stops.at(-1)
      const goal = still ? to : flat ? from + (to - from) * ((innerHeight * 0.86 - box.top) / (innerHeight * 0.5)) : innerHeight * 0.56 - box.top
      const at = Math.max(from, Math.min(to, goal))
      return () => {
        host.style.setProperty('--from', `${from}px`); host.style.setProperty('--len', `${to - from}px`); host.style.setProperty('--at', `${at - from}px`)
        if (Math.abs(at - last) > 1) { host.toggleAttribute('data-back', at < last); last = at }
        host.toggleAttribute('data-flat', flat)
        marks.forEach((m, i) => m.toggleAttribute('data-on', stops[i] <= at + 1))
        host.dataset.ready = '1'
      }
    }
    const size = new ResizeObserver(() => paint()?.())
    size.observe(host)
    const stop = onScroll(paint)
    return () => { size.disconnect(); stop() }
  }, [across])
  return <div className="trail" ref={ref}><div className="trail-line" aria-hidden="true"><i /><Rover /></div>{children}</div>
}
