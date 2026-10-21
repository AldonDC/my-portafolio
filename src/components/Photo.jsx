import { useState } from 'react'

// Renders an image only once it has loaded, so a missing file never shows an empty frame.
export default function Photo({ src, alt, className }) {
  const [status, setStatus] = useState('loading')
  if (!src || status === 'failed') return null
  return (
    <figure className={className} hidden={status !== 'loaded'}>
      <img src={src} alt={alt} onLoad={() => setStatus('loaded')} onError={() => setStatus('failed')} />
    </figure>
  )
}
