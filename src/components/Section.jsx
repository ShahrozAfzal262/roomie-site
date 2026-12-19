import { Reveal } from './Motion'

/** Simple section: small label + heading on the left, plain paragraphs on the right. */
export default function Section({ id, eyebrow, title, children, below, className = '' }) {
  return (
    <section id={id} className={`sec ${className}`}>
      <div className="sec-grid">
        <Reveal className="sec-head">
          <p className="eyebrow">{eyebrow}</p>
          <h2>{title}</h2>
        </Reveal>
        <Reveal className="sec-body" delay={0.1}>
          {children}
        </Reveal>
      </div>
      {below}
    </section>
  )
}
