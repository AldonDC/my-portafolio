import { useEffect, useRef } from 'react'

// Muted looping clip that only plays while on screen. With reduced motion it stays on the poster.
export default function Video({ src, poster, label, className }) {
  const ref = useRef(null)

  useEffect(() => {
    const video = ref.current
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play().catch(() => { /* autoplay blocked: poster stays */ })
      else video.pause()
    }, { threshold: 0.2 })
    io.observe(video)
    return () => io.disconnect()
  }, [])

  return (
    <video
      ref={ref}
      className={className}
      src={src}
      poster={poster}
      aria-label={label}
      muted
      loop
      playsInline
      preload="metadata"
    />
  )
}
