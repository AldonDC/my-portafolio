import { useEffect, useRef } from 'react'

// Section with a numbered eyebrow and a subtle reveal on first scroll into view.
export default function Section({ id, index, eyebrow, title, children }) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.classList.add('is-visible')
      return
    }
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        el.classList.add('is-visible')
        io.disconnect()
      }
    }, { rootMargin: '0px 0px -10% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <section id={id} ref={ref} className="section reveal" aria-labelledby={`${id}-title`}>
      <div className="eyebrow">
        <span className="eyebrow-index">{String(index).padStart(2, '0')}</span>
        <span>/{eyebrow}</span>
      </div>
      <h2 id={`${id}-title`}>{title}</h2>
      {children}
    </section>
  )
}
