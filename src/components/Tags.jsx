export default function Tags({ items }) {
  return <ul className="tags">{items.map((x) => <li key={x}>{x}</li>)}</ul>
}
