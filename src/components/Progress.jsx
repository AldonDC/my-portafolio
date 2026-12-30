import { useEffect, useRef } from 'react'
import { onScroll } from '../motion.js'
import Rover from './Rover.jsx'

// Thin route under the menu: a small robot drives along it as the page scrolls.
export default function Progress() {
  const ref = useRef(null)
  useEffect(() => onScroll(() => {
    const room = document.documentElement.scrollHeight - innerHeight
    const done = room > 0 ? Math.min(1, scrollY / room) : 0
    return () => ref.current?.style.setProperty('--done', done)
  }), [])
  return <div className="progress" ref={ref} aria-hidden="true"><i /><Rover /></div>
}
