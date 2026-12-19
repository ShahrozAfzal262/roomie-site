import { useEffect, useState } from 'react'
import Section from '../components/Section'
import { Reveal } from '../components/Motion'
import { PackagingScene } from '../three/scenes'

export default function Packaging() {
  const [open, setOpen] = useState(true)
  const [auto, setAuto] = useState(true)

  useEffect(() => {
    if (!auto) return
    const t = setInterval(() => setOpen((o) => !o), 3600)
    return () => clearInterval(t)
  }, [auto])

  return (
    <Section
      id="packaging"
      eyebrow="unboxing"
      title="Packed with care."
      className="split"
      below={
        <Reveal className="box-view">
          <PackagingScene open={open} />
          <button
            className="link-btn box-toggle"
            onClick={() => {
              setAuto(false)
              setOpen((o) => !o)
            }}
          >
            {open ? 'close the box' : 'open the box'}
          </button>
        </Reveal>
      }
    >
      <p>
        Your plant travels in a box made from 100% recycled kraft, closed with paper tape and padded with paper tissue
        — not a single gram of plastic.
      </p>
      <p>
        Roots ride in a damp coir pod, so plants arrive hydrated even after five days in transit. Every delivery is
        carbon-neutral.
      </p>
    </Section>
  )
}
