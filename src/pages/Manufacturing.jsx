import { useCallback, useEffect, useState } from 'react'
import Section from '../components/Section'
import { Reveal } from '../components/Motion'
import Scene3D from '../components/Scene3D'

const steps = ['raw clay', 'throwing', 'glazing', 'planting']

export default function Manufacturing() {
  const [step, setStep] = useState(0)
  const [auto, setAuto] = useState(true)
  const [ready, setReady] = useState(false)
  const onReady = useCallback(() => setReady(true), [])

  useEffect(() => {
    if (!auto || !ready) return
    const t = setInterval(() => setStep((s) => (s + 1) % steps.length), 3500)
    return () => clearInterval(t)
  }, [auto, ready])

  return (
    <Section
      id="manufacturing"
      eyebrow="the process"
      title="Made by hand."
      className="split"
      below={
        <Reveal className="wheel">
          <Scene3D scene="manufacturing" poster="/images/3d-wheel.webp" step={step} onReady={onReady} />
          <div className="wheel-steps">
            {steps.map((s, i) => (
              <button
                key={s}
                className={step === i ? 'on' : ''}
                onClick={() => {
                  setStep(i)
                  setAuto(false)
                }}
              >
                0{i + 1} {s}
              </button>
            ))}
          </div>
        </Reveal>
      }
    >
      <p>
        Each planter starts as locally dug stoneware clay, wedged by hand. It is thrown on the wheel, trimmed to a
        clean cylinder, and fired with a deep satin glaze at 1240°C so it never sweats or stains.
      </p>
      <p>Then we pot a healthy plant in airy soil, check it for a week, and only then send it home.</p>
      <p id="material">
        <strong>Materials:</strong> satin stoneware glaze, FSC-certified turned oak, hand-ribbed cast stone and
        mouth-blown glass — four honest materials chosen to age well.
      </p>
    </Section>
  )
}
