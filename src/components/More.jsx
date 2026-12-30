import { useId, useState } from 'react'

// Folds its content behind a button on phones. On larger screens the content is always visible.
export default function More({ t, children }) {
  const [open, setOpen] = useState(false), id = useId()
  return (
    <div className="more" data-open={open || undefined}>
      <div className="more-body" id={id}><div>{children}</div></div>
      <button type="button" className="more-btn" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        {open ? t.less : t.more}
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2.5 5 7 9.5 11.5 5" /></svg>
      </button>
    </div>
  )
}
