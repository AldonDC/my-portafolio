import { Suspense, useEffect, useRef, useState } from 'react'

// Mounts its children once the page has loaded and is idle, or earlier if they are about to be seen.
// `className` reserves their height meanwhile, so the page does not jump.
export default function OnView({ className, children }) {
  const ref = useRef(null)
  const [near, setNear] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setNear(true); io.disconnect() } }, { rootMargin: '900px 0px' })
    io.observe(ref.current)
    const mount = () => setNear(true), later = () => { timer = setTimeout(mount, 1200) }
    let timer
    if (document.readyState === 'complete') later(); else addEventListener('load', later, { once: true })
    return () => { io.disconnect(); clearTimeout(timer); removeEventListener('load', later) }
  }, [])
  return <div ref={ref} className={near ? undefined : className}>{near && <Suspense fallback={<div className={className} />}>{children}</Suspense>}</div>
}
