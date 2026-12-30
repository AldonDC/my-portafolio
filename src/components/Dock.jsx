import { useEffect, useState } from 'react'
import { onScroll, useActive } from '../motion.js'

const SECTIONS = ['top', 'about', 'next', 'lab', 'fleet', 'projects', 'experience', 'research', 'skills', 'contact']
const TABS = [
  ['top', 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z'],
  ['lab', 'M9 3h6M10 3v6L4.6 18.4A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.4-2.6L14 9V3M7.5 14.5h9'],
  ['projects', 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z'],
  ['experience', 'M6 21a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM18 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM8.5 18.5H16a3.2 3.2 0 0 0 0-6.5H8a3.2 3.2 0 0 1 0-6.5h7.5'],
  ['contact', 'M3 6h18v12H3zM3.5 6.5 12 13l8.5-6.5'],
]

// Tab bar within thumb reach. Phones only; it appears once the first screen is behind.
export default function Dock({ labels, name }) {
  const active = useActive(SECTIONS)
  const [shown, setShown] = useState(false)
  useEffect(() => onScroll(() => { const past = scrollY > innerHeight * 0.55; return () => setShown(past) }), [])
  const at = Math.max(0, SECTIONS.indexOf(active))
  const tab = TABS.findLastIndex(([id]) => SECTIONS.indexOf(id) <= at)
  return (
    <nav className="dock" aria-label={name} data-shown={shown || undefined} inert={!shown} style={{ '--tab': tab }}>
      {TABS.map(([id, icon], i) => (
        <a key={id} href={`#${id}`} aria-current={i === tab ? 'true' : undefined}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icon} /></svg>
          {labels[id]}
        </a>
      ))}
    </nav>
  )
}
