export default function Section({ id, title, intro, children }) {
  return (
    <section id={id} className="section wrap" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>{title}</h2>
      {intro && <p className="intro">{intro}</p>}
      {children}
    </section>
  )
}
