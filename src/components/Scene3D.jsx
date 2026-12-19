import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { useInView } from 'motion/react'

// three.js is big, so it is downloaded separately and never blocks the page
const load = () => import('../three/scenes')
const pick = (name) => lazy(() => load().then((m) => ({ default: m[name] })))
const SCENES = {
  product: pick('ProductViewer'),
  manufacturing: pick('ManufacturingScene'),
  packaging: pick('PackagingScene'),
}

/**
 * Shows a still picture at once, then swaps in the live 3D scene.
 * The scene starts only when scrolling has paused, and it stops
 * drawing while it is off screen, so the page keeps scrolling smoothly.
 */
export default function Scene3D({ scene, poster, instant = false, onReady, ...props }) {
  const ref = useRef()
  const visible = useInView(ref)
  const [started, setStarted] = useState(instant)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (started || !visible) return
    let t
    const wait = () => {
      clearTimeout(t)
      t = setTimeout(() => setStarted(true), 250)
    }
    wait()
    window.addEventListener('scroll', wait, { passive: true })
    return () => {
      clearTimeout(t)
      window.removeEventListener('scroll', wait)
    }
  }, [visible, started])

  const handleReady = useCallback(() => {
    setReady(true)
    onReady?.()
  }, [onReady])

  const Scene = SCENES[scene]
  return (
    <div ref={ref} className={`canvas-box ${ready ? 'ready' : ''}`}>
      {started && (
        <Suspense fallback={null}>
          <Scene {...props} active={visible} onReady={handleReady} />
        </Suspense>
      )}
      <img className="poster" src={poster} alt="" decoding="async" />
    </div>
  )
}
