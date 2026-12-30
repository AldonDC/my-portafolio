import Exploded from './Exploded.jsx'
import NavSim from './NavSim.jsx'
import Twin from './Twin.jsx'

// Interactive demos. Loaded apart from the rest of the page.
export default function Lab({ t, onPick }) {
  return (
    <div className="lab-list">
      <NavSim t={t.nav} onPick={onPick} />
      <Twin t={t.twin} onPick={onPick} />
      <Exploded t={t.parts} onPick={onPick} />
    </div>
  )
}
