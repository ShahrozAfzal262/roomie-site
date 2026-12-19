import { Suspense, useEffect, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { useInView } from 'motion/react'
import { IndooSet, StriaSet, Terrarium, TallPot, KraftBox, usePotMaterial } from './models'

/* ------------------------------------------------------------------ */
/* shared                                                              */
/* ------------------------------------------------------------------ */

export function Lights() {
  return (
    <>
      <ambientLight intensity={0.45} />
      <directionalLight position={[3, 6, 4]} intensity={1.7} />
      <directionalLight position={[-4, 3, -2]} intensity={0.55} color="#e3ebff" />
      <Environment resolution={256} frames={1}>
        <mesh scale={60}>
          <sphereGeometry args={[1, 32, 16]} />
          <meshBasicMaterial color="#9a9a9a" side={THREE.BackSide} />
        </mesh>
        <Lightformer form="rect" intensity={4} position={[0, 5, 3]} scale={[8, 3, 1]} />
        <Lightformer form="rect" intensity={2.5} position={[-6, 2, 2]} scale={[3, 8, 1]} />
        <Lightformer form="rect" intensity={2.5} position={[6, 2, 2]} scale={[3, 8, 1]} />
        <Lightformer form="rect" intensity={1.5} position={[0, 2, -6]} scale={[8, 4, 1]} />
        <Lightformer form="ring" intensity={2} position={[2, 4, 4]} scale={1.5} />
      </Environment>
    </>
  )
}

/** Only mounts the WebGL canvas while it is near the viewport (saves GPU on the long page). */
function SceneCanvas(props) {
  const ref = useRef()
  const near = useInView(ref, { margin: '400px 0px' })
  return (
    <div ref={ref} className="canvas-box" style={{ background: props.bg ?? '#ffffff' }}>
      {near && <LiveCanvas {...props} />}
    </div>
  )
}

function LiveCanvas({ children, camera, bg = '#ffffff', className, style, dpr = [1, 2] }) {
  return (
    <Canvas
      className={className}
      style={style}
      dpr={dpr}
      camera={camera}
      resize={{ offsetSize: true, scroll: false }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.NeutralToneMapping
        gl.toneMappingExposure = 1.05
      }}
    >
      <color attach="background" args={[bg]} />
      <Suspense fallback={null}>
        <Lights />
        {children}
      </Suspense>
    </Canvas>
  )
}

/** Global mouse position in -1..1, shared by parallax rigs. */
const mouse = { x: 0, y: 0 }
if (typeof window !== 'undefined') {
  window.addEventListener('pointermove', (e) => {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1
    mouse.y = -((e.clientY / window.innerHeight) * 2 - 1)
  })
}

function ParallaxRig({ base, target, amount = [0.4, 0.25] }) {
  const { camera } = useThree()
  const tgt = useRef(new THREE.Vector3(...target))
  useFrame((_, dt) => {
    const k = Math.min(1, dt * 2.5)
    camera.position.x += (base[0] + mouse.x * amount[0] - camera.position.x) * k
    camera.position.y += (base[1] + mouse.y * amount[1] - camera.position.y) * k
    camera.position.z += (base[2] - camera.position.z) * k
    tgt.current.x += (target[0] - tgt.current.x) * k
    tgt.current.y += (target[1] - tgt.current.y) * k
    tgt.current.z += (target[2] - tgt.current.z) * k
    camera.lookAt(tgt.current)
  })
  return null
}

/** Slides content up from below on mount. */
function Intro({ children, delay = 0, from = -0.6 }) {
  const ref = useRef()
  const start = useRef(null)
  useFrame((state) => {
    if (start.current === null) start.current = state.clock.elapsedTime
    const p = Math.min(Math.max((state.clock.elapsedTime - start.current - delay) / 1.2, 0), 1)
    const e = 1 - Math.pow(1 - p, 3)
    ref.current.position.y = from * (1 - e)
    ref.current.scale.setScalar(0.001 + e)
  })
  return <group ref={ref}>{children}</group>
}

/* ------------------------------------------------------------------ */
/* product viewer                                                      */
/* ------------------------------------------------------------------ */

const FRAMES = {
  indoo: { cam: [0, 1.35, 6.0], target: [0, 1.12, 0] },
  stria: { cam: [0, 0.75, 3.3], target: [0, 0.6, 0] },
  drop: { cam: [0, 0.42, 2.3], target: [0, 0.36, 0] },
  orb: { cam: [0, 0.36, 2.1], target: [0, 0.3, 0] },
}

export function ProductModel({ id, finish }) {
  switch (id) {
    case 'indoo':
      return <IndooSet finish={finish} delay={0.15} />
    case 'stria':
      return <StriaSet finish={finish} delay={0.15} />
    case 'drop':
      return (
        <group position={[0, 1.6, 0]}>
          <Terrarium shape="drop" drop={1.6} swing={0.02} seed={3} />
        </group>
      )
    case 'orb':
      return (
        <group position={[0, 1.6, 0]}>
          <Terrarium shape="orb" drop={1.6} swing={0.02} seed={7} />
        </group>
      )
    default:
      return null
  }
}

function Spin({ children, speed = 0.35 }) {
  const ref = useRef()
  useFrame((_, dt) => (ref.current.rotation.y += dt * speed))
  return <group ref={ref}>{children}</group>
}

export function ProductViewer({ id, finish, bg = '#ffffff', interactive = false, className }) {
  const f = FRAMES[id] ?? FRAMES.indoo
  return (
    <SceneCanvas camera={{ position: f.cam, fov: 30 }} bg={bg} className={className}>
      {interactive ? (
        <>
          <OrbitControls
            target={f.target}
            enablePan={false}
            enableZoom={false}
            autoRotate
            autoRotateSpeed={1.2}
            minPolarAngle={Math.PI * 0.3}
            maxPolarAngle={Math.PI * 0.55}
            enableDamping
          />
          <ProductModel id={id} finish={finish} />
        </>
      ) : (
        <>
          <ParallaxRig base={f.cam} target={f.target} amount={[0.15, 0.1]} />
          <Spin>
            <ProductModel id={id} finish={finish} />
          </Spin>
        </>
      )}
      <ContactShadows position={[0, 0.002, 0]} opacity={0.45} scale={4} blur={2.4} far={1.6} resolution={512} />
    </SceneCanvas>
  )
}

/* ------------------------------------------------------------------ */
/* manufacturing                                                       */
/* ------------------------------------------------------------------ */

function Pop({ children }) {
  const ref = useRef()
  const vel = useRef(0)
  useFrame((_, dt) => {
    // springy scale toward 1
    const g = ref.current
    const d = Math.min(dt, 0.05)
    vel.current += (1 - g.scale.x) * 90 * d
    vel.current *= Math.pow(0.002, d)
    g.scale.setScalar(Math.max(0.05, g.scale.x + vel.current * d))
  })
  return (
    <group ref={ref} scale={0.6}>
      {children}
    </group>
  )
}

function ClayLump() {
  const mat = usePotMaterial('clay')
  return (
    <mesh material={mat} position={[0, 0.28, 0]} scale={[1, 0.75, 1]}>
      <icosahedronGeometry args={[0.34, 8]} />
    </mesh>
  )
}

function Turntable({ children }) {
  const ref = useRef()
  useFrame((_, dt) => (ref.current.rotation.y += dt * 0.9))
  return (
    <group ref={ref}>
      <mesh position={[0, -0.04, 0]}>
        <cylinderGeometry args={[0.62, 0.66, 0.08, 96]} />
        <meshStandardMaterial color="#9a9a96" metalness={0.85} roughness={0.28} />
      </mesh>
      {children}
    </group>
  )
}

export function ManufacturingScene({ step }) {
  // step back for the last stage so the whole plant fits
  const planted = step === 3
  return (
    <SceneCanvas camera={{ position: [0, 1.35, 3.9], fov: 30 }} bg="#f5f5f3">
      <ParallaxRig base={planted ? [0, 1.9, 6.6] : [0, 1.35, 3.9]} target={planted ? [0, 1.2, 0] : [0, 0.62, 0]} amount={[0.5, 0.25]} />
      <group position={[0, 0.08, 0]}>
        <Turntable>
          <Pop key={step}>
            {step === 0 && <ClayLump />}
            {step === 1 && <TallPot finish="clay" />}
            {step === 2 && <TallPot finish="black" />}
            {step === 3 && <IndooSet finish="black" delay={0.1} />}
          </Pop>
        </Turntable>
      </group>
      <mesh position={[0, -0.02, 0]}>
        <cylinderGeometry args={[0.72, 0.78, 0.08, 96]} />
        <meshStandardMaterial color="#3b3b3b" roughness={0.6} />
      </mesh>
      <ContactShadows position={[0, -0.06, 0]} opacity={0.4} scale={5} blur={2.5} far={1.5} />
    </SceneCanvas>
  )
}

/* ------------------------------------------------------------------ */
/* packaging                                                           */
/* ------------------------------------------------------------------ */

export function PackagingScene({ open }) {
  const openRef = useRef(open ? 1 : 0)
  useEffect(() => {
    openRef.current = open ? 1 : 0
  }, [open])
  return (
    <SceneCanvas camera={{ position: [2.0, 1.75, 2.75], fov: 30 }} bg="#f5f5f3">
      <ParallaxRig base={[2.0, 1.75, 2.75]} target={[0, 0.55, 0]} amount={[0.5, 0.3]} />
      <Intro from={-0.3}>
        <KraftBox openRef={openRef} />
      </Intro>
      <ContactShadows position={[0, 0.001, 0]} opacity={0.45} scale={5} blur={2.4} far={1.5} />
    </SceneCanvas>
  )
}
