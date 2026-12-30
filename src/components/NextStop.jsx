import { logos } from '../data.js'
import { map } from '../map.js'
import Trail from './Trail.jsx'

// Monterrey to Edmonton on a dotted map of North America.
export default function NextStop({ t, goals }) {
  const [mx, my] = map.monterrey, [ex, ey] = map.edmonton
  const arc = `M${mx} ${my}Q${mx + 95} ${(my + ey) / 2 - 20} ${ex} ${ey}`
  return (
    <section id="next" className="next" aria-labelledby="next-title">
      <div className="wrap next-grid">
        <div>
          <h2 id="next-title">{t.title}</h2>
          <p className="next-lead">{t.lead}</p>
          {t.body.map((p) => <p key={p.slice(0, 24)}>{p}</p>)}
          {goals}
        </div>
        <svg className="map" viewBox="70 40 700 640" role="img" aria-label={t.mapLabel}>
          <g fill="none" strokeWidth="5.4" strokeLinecap="round">
            <path d={map.usa} stroke="#3c4448" />
            <path d={map.canada} stroke="#737f84" />
            <path d={map.mexico} stroke="#737f84" />
            <path d={map.alberta} stroke="#5cc489" />
          </g>
          <path className="map-arc" d={arc} fill="none" stroke="#5b8cff" strokeWidth="4" strokeDasharray="1 9" strokeLinecap="round" />
          <circle className="map-traveler" r="7" fill="#fff" style={{ offsetPath: `path("${arc}")` }} />
          {[[mx, my], [ex, ey]].map(([x, y]) => (
            <g key={y}><circle className="map-ping" cx={x} cy={y} r="10" /><circle cx={x} cy={y} r="8" fill="#5b8cff" stroke="#141618" strokeWidth="3" /></g>
          ))}
          <text x={mx + 24} y={my + 4}>Monterrey<tspan x={mx + 24} dy="25">{t.from}</tspan></text>
          <text x={ex - 24} y={ey - 24} textAnchor="end">Edmonton<tspan x={ex - 24} dy="25">{t.to}</tspan></text>
          <text className="map-km" x={mx + 72} y={(my + ey) / 2 + 4}>{t.distance}</text>
        </svg>
      </div>
      <div className="wrap"><Trail across>
      <ol className="path">
        {t.path.map((step) => (
          <li key={step.title} className={step.logo ? 'has-logo' : undefined}>
            <span className={`path-mark path-mark--${step.logo ?? 'dot'}`}>
              <i className="mark" aria-hidden="true" />
              {step.logo && <img src={logos[step.logo]} alt={step.name} />}
              {step.logo === 'tec' && <b aria-hidden="true">Tecnológico<br />de Monterrey</b>}
            </span>
            <p className="path-when">{step.when}</p>
            <h3>{step.title}</h3>
            <p>{step.text}</p>
          </li>
        ))}
      </ol>
      </Trail></div>
    </section>
  )
}
