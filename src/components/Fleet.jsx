import RobotView from './RobotView.jsx'

// Row of rotating point-cloud robots. Each one jumps to its project.
export default function Fleet({ items, onPick }) {
  return (
    <ul className="fleet">
      {items.map(({ robot, project, name, role }, i) => (
        <li key={robot}>
          <a href={`#project-${project}`} onClick={(e) => { e.preventDefault(); onPick(project) }}>
            <RobotView robot={robot} spin={0.7 + i * 0.5} />
            <strong>{name}</strong>
            <span>{role}</span>
          </a>
        </li>
      ))}
    </ul>
  )
}
