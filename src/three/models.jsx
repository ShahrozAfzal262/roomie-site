import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import {
  rng,
  makeLeafGeometry,
  latheFromProfile,
  makePotGeometry,
  makeWoodTexture,
  makeNoiseTexture,
  makeKraftTexture,
} from './geometry'

const easeOut = (x) => 1 - Math.pow(1 - Math.min(Math.max(x, 0), 1), 3)

/* ------------------------------------------------------------------ */
/* materials                                                           */
/* ------------------------------------------------------------------ */

let woodTex
let stoneTex
let sandTex
const getWood = () => (woodTex ??= makeWoodTexture())
const getStone = () => (stoneTex ??= makeNoiseTexture('#9c9a94'))
const getSand = () => (sandTex ??= makeNoiseTexture('#d9cbb3', 7000))

export function usePotMaterial(finish) {
  return useMemo(() => {
    switch (finish) {
      case 'wood':
        return new THREE.MeshPhysicalMaterial({ map: getWood(), roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.4 })
      case 'stone':
        return new THREE.MeshStandardMaterial({ map: getStone(), roughness: 0.92 })
      case 'sand':
        return new THREE.MeshStandardMaterial({ map: getSand(), roughness: 0.9 })
      case 'clay':
        return new THREE.MeshStandardMaterial({ color: '#b8663f', roughness: 0.95 })
      case 'white':
        return new THREE.MeshPhysicalMaterial({ color: '#f1efe9', roughness: 0.3, clearcoat: 0.8 })
      case 'black':
      default:
        return new THREE.MeshPhysicalMaterial({ color: '#0d0d0d', roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.12 })
    }
  }, [finish])
}

export function useGlassMaterial() {
  return useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#ffffff',
        transmission: 1,
        thickness: 0.04,
        roughness: 0,
        ior: 1.45,
        metalness: 0,
        specularIntensity: 1,
        envMapIntensity: 1.1,
        side: THREE.FrontSide,
      }),
    [],
  )
}

const soilMat = new THREE.MeshStandardMaterial({ color: '#3a2b20', roughness: 1 })
const leafMatCache = new Map()
function leafMaterial(key = 'leaf') {
  if (!leafMatCache.has(key)) {
    leafMatCache.set(
      key,
      new THREE.MeshPhysicalMaterial({
        vertexColors: true,
        side: THREE.DoubleSide,
        roughness: 0.5,
        sheen: 0.15,
        sheenColor: new THREE.Color('#cfe8a8'),
        clearcoat: 0.3,
        clearcoatRoughness: 0.35,
      }),
    )
  }
  return leafMatCache.get(key)
}
const stemMat = new THREE.MeshStandardMaterial({ color: '#5c8a33', roughness: 0.6 })
const trunkMat = new THREE.MeshStandardMaterial({ color: '#5a4431', roughness: 0.85 })
const ropeMat = new THREE.MeshStandardMaterial({ color: '#6b5a44', roughness: 0.8 })
const metalMat = new THREE.MeshStandardMaterial({ color: '#5c4a35', metalness: 0.7, roughness: 0.35 })
const ringMat = new THREE.MeshStandardMaterial({ color: '#1b1b1b', metalness: 0.4, roughness: 0.4 })

/* ------------------------------------------------------------------ */
/* growing / swaying leaf group                                        */
/* ------------------------------------------------------------------ */

function useGrow(delay = 0, duration = 1.1) {
  const start = useRef(null)
  return (state) => {
    if (start.current === null) start.current = state.clock.elapsedTime
    return easeOut((state.clock.elapsedTime - start.current - delay) / duration)
  }
}

function Leaf({ geo, mat, tilt, yaw, roll = 0, y = 0, phase = 0, delay = 0, sway = 0.03 }) {
  const ref = useRef()
  const grow = useGrow(delay)
  useFrame((state) => {
    const g = grow(state)
    const t = state.clock.elapsedTime
    const s = 0.001 + g
    ref.current.scale.setScalar(s)
    ref.current.rotation.set(tilt + Math.sin(t * 0.9 + phase) * sway, yaw + Math.sin(t * 0.6 + phase) * sway * 0.6, roll, 'YXZ')
  })
  return (
    <group ref={ref} position={[0, y, 0]}>
      <mesh geometry={geo.leaf} material={mat} />
      {geo.stem && <mesh geometry={geo.stem} material={stemMat} />}
    </group>
  )
}

/* ------------------------------------------------------------------ */
/* plants                                                              */
/* ------------------------------------------------------------------ */

export function BananaPlant({ seed = 4, count = 13, scale = 1, delay = 0.2 }) {
  const leaves = useMemo(() => {
    const r = rng(seed)
    return Array.from({ length: count }, (_, i) => {
      const len = 1.15 + r() * 0.55
      return {
        geo: makeLeafGeometry({
          length: len,
          width: 0.11 + r() * 0.05,
          droop: 0.35 + r() * 1.0,
          fold: 0.32,
          stem: 0.46 + r() * 0.1,
          dark: '#1c4a12',
          light: '#5f9e2f',
        }),
        tilt: 0.05 + r() * 0.42,
        yaw: i * 2.39996 + r() * 0.3,
        roll: (r() - 0.5) * 0.4,
        y: r() * 0.04,
        phase: r() * 6.28,
      }
    })
  }, [seed, count])
  const mat = leafMaterial('banana')
  return (
    <group scale={scale}>
      {leaves.map((l, i) => (
        <Leaf key={i} {...l} mat={mat} delay={delay + i * 0.07} />
      ))}
    </group>
  )
}

function Rosette({ seed, count, len, width, droop, tilt, colors, delay, sway = 0.04, matKey }) {
  const blades = useMemo(() => {
    const r = rng(seed)
    return Array.from({ length: count }, (_, i) => ({
      geo: makeLeafGeometry({
        length: len[0] + r() * (len[1] - len[0]),
        width: width[0] + r() * (width[1] - width[0]),
        droop: droop[0] + r() * (droop[1] - droop[0]),
        fold: 0.5,
        wave: 0.002,
        segL: 24,
        segW: 4,
        tipPower: 0.55,
        dark: colors[0],
        light: colors[1],
      }),
      tilt: tilt[0] + r() * (tilt[1] - tilt[0]),
      yaw: i * 2.39996 + r() * 0.4,
      roll: (r() - 0.5) * 0.6,
      phase: r() * 6.28,
    }))
  }, [seed, count, len, width, droop, tilt, colors])
  const mat = leafMaterial(matKey)
  return (
    <group>
      {blades.map((b, i) => (
        <Leaf key={i} {...b} mat={mat} sway={sway} delay={delay + i * 0.015} />
      ))}
    </group>
  )
}

const DRA_LEN = [0.3, 0.46]
const DRA_W = [0.022, 0.032]
const DRA_DROOP = [0.6, 2.4]
const DRA_TILT = [0.0, 1.25]
const DRA_COL = ['#163d10', '#4c8229']

export function Dracaena({ seed = 9, delay = 0.4 }) {
  const trunks = useMemo(() => {
    const r = rng(seed)
    return [
      [-0.03, 0.26, 0.02, -0.07],
      [0.04, 0.34, -0.01, 0.09],
      [0.0, 0.18, 0.05, 0.03],
    ].map(([x, h, z, lean], i) => {
      const top = new THREE.Vector3(x + lean, h, z + (r() - 0.5) * 0.08)
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(x * 0.3, 0, z * 0.3),
        new THREE.Vector3(x + lean * 0.3, h * 0.5, z),
        top,
      ])
      return { geo: new THREE.TubeGeometry(curve, 20, 0.02 - i * 0.003, 8, false), top, seed: seed * 10 + i }
    })
  }, [seed])
  return (
    <group>
      {trunks.map((t, i) => (
        <group key={i}>
          <mesh geometry={t.geo} material={trunkMat} />
          <group position={t.top}>
            <Rosette
              seed={t.seed}
              count={i === 2 ? 22 : 30}
              len={DRA_LEN}
              width={DRA_W}
              droop={DRA_DROOP}
              tilt={DRA_TILT}
              colors={DRA_COL}
              delay={delay + i * 0.15}
              matKey="dracaena"
            />
          </group>
        </group>
      ))}
    </group>
  )
}

const AIR_LEN = [0.1, 0.19]
const AIR_W = [0.01, 0.016]
const AIR_DROOP = [1.2, 3.0]
const AIR_TILT = [0.1, 1.2]
const AIR_COL = ['#46703f', '#a8c493']

export function AirPlant({ seed = 2, delay = 0.6, scale = 1 }) {
  return (
    <group scale={scale}>
      <Rosette
        seed={seed}
        count={26}
        len={AIR_LEN}
        width={AIR_W}
        droop={AIR_DROOP}
        tilt={AIR_TILT}
        colors={AIR_COL}
        delay={delay}
        sway={0.05}
        matKey="air"
      />
    </group>
  )
}

/* ------------------------------------------------------------------ */
/* planters                                                            */
/* ------------------------------------------------------------------ */

export function TallPot({ finish = 'black', height = 1.08, radius = 0.21 }) {
  const mat = usePotMaterial(finish)
  const geo = useMemo(() => makePotGeometry({ height, radius, bottom: radius * 0.97, wall: 0.014 }), [height, radius])
  return (
    <group>
      <mesh geometry={geo} material={mat} castShadow />
      <mesh position={[0, height - 0.03, 0]} rotation-x={-Math.PI / 2} material={soilMat}>
        <circleGeometry args={[radius - 0.016, 48]} />
      </mesh>
    </group>
  )
}

export function RibbedPot({ finish = 'stone', height = 0.55, radius = 0.27 }) {
  const mat = usePotMaterial(finish)
  const geo = useMemo(
    () => makePotGeometry({ height, radius, bottom: radius * 0.68, ribs: 13, ribDepth: 0.007, wall: 0.02, curve: -0.2 }),
    [height, radius],
  )
  return (
    <group>
      <mesh geometry={geo} material={mat} castShadow />
      <mesh position={[0, height - 0.035, 0]} rotation-x={-Math.PI / 2} material={soilMat}>
        <circleGeometry args={[radius - 0.02, 48]} />
      </mesh>
    </group>
  )
}

/** Indoo: tall planter + banana plant */
export function IndooSet({ finish = 'black', delay = 0.2 }) {
  return (
    <group>
      <TallPot finish={finish} />
      <group position={[0, 1.05, 0]}>
        <BananaPlant delay={delay} />
      </group>
    </group>
  )
}

/** Stria: ribbed planter + dracaena */
export function StriaSet({ finish = 'stone', delay = 0.4 }) {
  return (
    <group>
      <RibbedPot finish={finish} />
      <group position={[0, 0.5, 0]}>
        <Dracaena delay={delay} />
      </group>
    </group>
  )
}

/* ------------------------------------------------------------------ */
/* hanging glass terrariums                                            */
/* ------------------------------------------------------------------ */

function Pebbles({ radius, y, seed = 5 }) {
  const ref = useRef()
  const data = useMemo(() => {
    const r = rng(seed)
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const items = []
    const palette = ['#8c7a64', '#a59684', '#5e544a', '#c2b6a4', '#3f3a36', '#9b8b72']
    for (let i = 0; i < 90; i++) {
      const a = r() * Math.PI * 2
      const d = Math.sqrt(r()) * radius
      const s = 0.012 + r() * 0.016
      q.setFromEuler(new THREE.Euler(r() * 3, r() * 3, r() * 3))
      m.compose(new THREE.Vector3(Math.cos(a) * d, y + r() * 0.03 - (d / radius) * -0.02, Math.sin(a) * d), q, new THREE.Vector3(s * 1.3, s * 0.8, s))
      items.push({ m: m.clone(), c: new THREE.Color(palette[Math.floor(r() * palette.length)]) })
    }
    return items
  }, [radius, y, seed])
  return (
    <instancedMesh
      ref={(mesh) => {
        if (!mesh) return
        ref.current = mesh
        data.forEach((d, i) => {
          mesh.setMatrixAt(i, d.m)
          mesh.setColorAt(i, d.c)
        })
        mesh.instanceMatrix.needsUpdate = true
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
      }}
      args={[null, null, data.length]}
    >
      <icosahedronGeometry args={[1, 1]} />
      <meshStandardMaterial roughness={0.8} />
    </instancedMesh>
  )
}

function Spring({ y }) {
  const geo = useMemo(() => {
    const pts = []
    for (let i = 0; i <= 80; i++) {
      const t = i / 80
      const a = t * Math.PI * 2 * 7
      pts.push(new THREE.Vector3(Math.cos(a) * 0.012, y + t * 0.07, Math.sin(a) * 0.012))
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 0.0028, 6, false)
  }, [y])
  return <mesh geometry={geo} material={metalMat} />
}

/**
 * Hanging terrarium. Group origin = top of the rope (ceiling point),
 * glass hangs `drop` units below and sways like a pendulum.
 */
export function Terrarium({ shape = 'drop', drop = 1.6, size = 1, phase = 0, swing = 0.035, clip = false, seed = 3 }) {
  const ref = useRef()
  const glass = useGlassMaterial()
  const clipMat = useMemo(() => new THREE.MeshStandardMaterial({ map: getWood(), roughness: 0.6 }), [])
  const R = 0.27 * size
  const H = shape === 'drop' ? 0.66 * size : 0.56 * size

  const glassGeo = useMemo(() => {
    if (shape === 'drop') {
      return latheFromProfile((t) => {
        const body = R * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.62)), 0.85) * (1 - 0.15 * t)
        return t > 0.93 ? Math.max(body, 0.02 * size) : body
      }, H)
    }
    return latheFromProfile((t) => {
      const body = R * Math.sqrt(Math.max(0, 1 - Math.pow(2 * t - 1, 2)))
      return t > 0.95 ? Math.max(body, 0.026 * size) : body
    }, H)
  }, [shape, R, H, size])

  // widest point (where the front opening ring sits)
  const ringY = shape === 'drop' ? H * 0.34 : H * 0.5

  useFrame((state) => {
    const t = state.clock.elapsedTime
    ref.current.rotation.z = Math.sin(t * 0.7 + phase) * swing
    ref.current.rotation.x = Math.sin(t * 0.53 + phase * 1.7) * swing * 0.5
    ref.current.rotation.y = Math.sin(t * 0.25 + phase) * 0.35
  })

  return (
    <group ref={ref}>
      {/* rope */}
      <mesh position={[0, -(drop - H - 0.07) / 2, 0]} material={ropeMat}>
        <cylinderGeometry args={[0.0045, 0.0045, drop - H - 0.07, 6]} />
      </mesh>
      {clip && (
        <mesh position={[0, -0.25, 0.012]} material={clipMat}>
          <boxGeometry args={[0.04, 0.26, 0.025]} />
        </mesh>
      )}
      <group position={[0, -drop, 0]}>
        <Spring y={H + 0.0} />
        <mesh position={[0, H + 0.005, 0]} rotation-x={Math.PI / 2} material={metalMat}>
          <torusGeometry args={[0.022 * size, 0.004, 8, 24]} />
        </mesh>
        {/* glass shell */}
        <mesh geometry={glassGeo} material={glass} renderOrder={2} />
        {/* front opening rim */}
        <mesh position={[0, ringY, R * 0.74]} material={ringMat}>
          <torusGeometry args={[R * 0.66, 0.0055 * size, 10, 96]} />
        </mesh>
        <Pebbles radius={R * (shape === 'drop' ? 0.62 : 0.7)} y={shape === 'drop' ? H * 0.07 : H * 0.1} seed={seed} />
        <group position={[0, shape === 'drop' ? H * 0.12 : H * 0.17, 0]}>
          <AirPlant seed={seed + 20} scale={size * (shape === 'drop' ? 1.7 : 1.8)} delay={0.8} />
        </group>
      </group>
    </group>
  )
}

/* ------------------------------------------------------------------ */
/* packaging box                                                       */
/* ------------------------------------------------------------------ */

export function KraftBox({ openRef, size = 0.9, height = 0.6 }) {
  const flaps = useRef([])
  const product = useRef()
  const [plain, logo] = useMemo(() => [makeKraftTexture(false), makeKraftTexture(true)], [])
  const mats = useMemo(
    () => ({
      plain: new THREE.MeshStandardMaterial({ map: plain, roughness: 0.92 }),
      logo: new THREE.MeshStandardMaterial({ map: logo, roughness: 0.92 }),
      inside: new THREE.MeshStandardMaterial({ color: '#b48f60', roughness: 1 }),
      tissue: new THREE.MeshStandardMaterial({ color: '#f3efe6', roughness: 0.95, side: THREE.DoubleSide }),
    }),
    [plain, logo],
  )
  const th = 0.012
  const half = size / 2
  const yaws = [0, Math.PI / 2, Math.PI, -Math.PI / 2]
  const current = useRef(0)

  useFrame((_, dt) => {
    const target = openRef.current
    current.current += (target - current.current) * Math.min(1, dt * 2.2)
    const p = current.current
    flaps.current.forEach((f, i) => {
      if (!f) return
      const local = easeOut(p * 1.25 - i * 0.08)
      f.rotation.x = local * 2.35
    })
    if (product.current) {
      const rise = easeOut(p * 1.4 - 0.4)
      product.current.position.y = 0.02 + rise * (height * 0.62)
      product.current.scale.setScalar(0.62 * Math.max(0.001, rise))
      product.current.rotation.y += dt * 0.4
    }
  })

  return (
    <group>
      {/* walls */}
      <mesh position={[0, th / 2, 0]} material={mats.inside}>
        <boxGeometry args={[size, th, size]} />
      </mesh>
      {yaws.map((y, i) => (
        <group key={i} rotation-y={y}>
          <mesh position={[0, height / 2, half - th / 2]} material={i === 0 || i === 2 ? mats.logo : mats.plain}>
            <boxGeometry args={[size, height, th]} />
          </mesh>
        </group>
      ))}
      {/* flaps hinged on the top edges */}
      {yaws.map((y, i) => (
        <group key={`f${i}`} rotation-y={y}>
          <group position={[0, height, half - th / 2]} ref={(el) => (flaps.current[i] = el)}>
            <mesh position={[0, 0, -half / 2 + 0.004]} material={mats.plain}>
              <boxGeometry args={[size - (i % 2 ? 0.02 : 0), th, half - 0.004]} />
            </mesh>
          </group>
        </group>
      ))}
      {/* the product rising out */}
      <group ref={product} scale={0.62}>
        <StriaSet finish="sand" delay={0} />
      </group>
    </group>
  )
}
