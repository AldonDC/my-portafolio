import { useEffect, useState } from 'react'

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

// One shared scroll loop. Each `read` measures the page and may return a function that writes to it.
// All the measuring happens before all the writing, so the browser lays the page out once per frame.
const readers = new Set()
let raf = 0
const ask = () => { raf ||= requestAnimationFrame(() => { raf = 0; for (const write of [...readers].map((read) => read())) write?.() }) }
export function onScroll(read) {
  if (!readers.size) { addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask) }
  readers.add(read)
  read()?.()
  return () => {
    readers.delete(read)
    if (!readers.size) { cancelAnimationFrame(raf); raf = 0; removeEventListener('scroll', ask); removeEventListener('resize', ask) }
  }
}

// Entrances: titles and big pictures are uncovered by a LiDAR-like sweep, cards slide into place.
// Only what is still below the screen gets hidden, so nothing depends on this to be readable.
const SCAN = '.section > h2, .next h2, .lab h2, .contact-band h2, .portrait, .cover, .sim-figure, .edge-media > figure, .pub > figure'
const RISE = '.tile, .skills li, .stack li, .parts li, .contact-card'
export function useEntrances(root) {
  useEffect(() => {
    if (calm()) return
    const page = root.current, waiting = new Set()
    const find = () => {
      const fresh = [...page.querySelectorAll(`${SCAN}, ${RISE}`)].filter((el) => !el.dataset.enter)
      const below = fresh.map((el) => el.hidden || el.getBoundingClientRect().top > innerHeight * 0.9)
      fresh.forEach((el, i) => {
        el.dataset.kind = el.matches(RISE) ? 'rise' : 'scan'
        el.dataset.enter = below[i] ? el.dataset.kind : 'done'
        if (below[i]) waiting.add(el)
      })
    }
    const check = () => {
      const seen = []
      for (const el of waiting) {
        if (!el.isConnected) { waiting.delete(el); continue }
        const { top, bottom, width } = el.getBoundingClientRect()
        if (width && top < innerHeight * 0.91) { waiting.delete(el); seen.push([el, bottom > 0]) }
      }
      return seen.length ? () => {
        let n = 0
        for (const [el, visible] of seen) {
          if (visible) el.style.setProperty('--wait', `${Math.min(n++, 9) * 55}ms`)
          el.dataset.enter = visible ? 'go' : 'done'
        }
      } : null
    }
    find()
    const stop = onScroll(check)
    const late = new MutationObserver(() => { find(); ask() }) // the lab and the filtered projects arrive later
    late.observe(page, { childList: true, subtree: true })
    const size = new ResizeObserver(ask)
    size.observe(page)
    return () => { stop(); late.disconnect(); size.disconnect(); page.querySelectorAll('[data-enter]').forEach((el) => delete el.dataset.enter) }
  }, [root])
}

// Id of the section being read
export function useActive(ids) {
  const [active, setActive] = useState(null)
  useEffect(() => onScroll(() => {
    const end = scrollY + innerHeight >= document.documentElement.scrollHeight - 4
    const id = end ? ids.at(-1) : ids.findLast((x) => document.getElementById(x)?.getBoundingClientRect().top < innerHeight * 0.4)
    return () => setActive(id)
  }), [ids])
  return active
}
