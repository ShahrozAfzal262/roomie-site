const SIDE = [
  ['process', 'manufacturing'],
  ['designers', 'story'],
  ['material', 'material'],
]

export const SOCIAL = [
  ['in', 'https://www.linkedin.com/', 'LinkedIn'],
  ['pi', 'https://www.pinterest.com/', 'Pinterest'],
  ['fb', 'https://www.facebook.com/', 'Facebook'],
]

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="side-links">
        {SIDE.map(([label, to]) => (
          <a key={label} href={`#${to}`}>
            {label}
          </a>
        ))}
      </div>
      <div className="side-links social">
        {SOCIAL.map(([label, href, name]) => (
          <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={name}>
            {label}
          </a>
        ))}
      </div>
    </aside>
  )
}
