import * as THREE from 'three'

/** Small seeded random so plants look the same on every load. */
export function rng(seed = 1) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

const tmpA = new THREE.Color()
const tmpB = new THREE.Color()

/**
 * A curved leaf blade. Grows along +Y, bends toward +Z (droop),
 * with a V-fold along the midrib and a soft wavy edge.
 */
export function makeLeafGeometry({
  length = 1,
  width = 0.25,
  droop = 1,
  fold = 0.35,
  wave = 0.015,
  stem = 0,
  segL = 40,
  segW = 8,
  dark = '#2c5e1c',
  light = '#86b84e',
  tipPower = 0.8,
} = {}) {
  const positions = []
  const colors = []
  const uvs = []
  const indices = []
  const stemPts = []

  // integrate the bending midrib
  const path = []
  let y = 0
  let z = 0
  const ds = length / segL
  for (let i = 0; i <= segL; i++) {
    const t = i / segL
    const a = droop * Math.pow(t, 1.6)
    path.push({ y, z, a, t })
    y += Math.cos(a) * ds
    z += Math.sin(a) * ds
  }

  const cDark = new THREE.Color(dark)
  const cLight = new THREE.Color(light)

  for (let i = 0; i <= segL; i++) {
    const { y: py, z: pz, a, t } = path[i]
    if (t <= stem) stemPts.push(new THREE.Vector3(0, py, pz))
    const u = stem >= 1 ? 0 : Math.max(0, (t - stem) / (1 - stem))
    let w = t < stem ? 0.004 : width * Math.pow(Math.sin(Math.PI * Math.pow(u, tipPower)), 0.75)
    if (i === segL) w = 0
    const ny = -Math.sin(a)
    const nz = Math.cos(a)
    for (let j = 0; j <= segW; j++) {
      const v = (j / segW) * 2 - 1
      const av = Math.abs(v)
      const x = v * w
      const off = fold * av * w + wave * av * Math.sin(t * 38 + v * 2) * (w / width)
      positions.push(x, py + ny * off, pz + nz * off)
      uvs.push(j / segW, t)
      // midrib lighter, edges darker, tip slightly lighter
      tmpA.copy(cLight).lerp(cDark, Math.min(1, av * 1.2))
      tmpB.copy(tmpA).lerp(cLight, t * 0.25)
      colors.push(tmpB.r, tmpB.g, tmpB.b)
    }
  }

  for (let i = 0; i < segL; i++) {
    for (let j = 0; j < segW; j++) {
      const a = i * (segW + 1) + j
      const b = a + segW + 1
      indices.push(a, b, a + 1, b, b + 1, a + 1)
    }
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()

  let stemGeo = null
  if (stemPts.length > 2) {
    stemGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(stemPts), 16, 0.012, 6, false)
  }
  return { leaf: geo, stem: stemGeo }
}

/** Lathe from a radius function r(t), t in 0..1, height h. */
export function latheFromProfile(fn, height, steps = 120, radial = 96) {
  const pts = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    pts.push(new THREE.Vector2(Math.max(0.0001, fn(t)), t * height))
  }
  return new THREE.LatheGeometry(pts, radial)
}

/** Planter shell: outer wall, rim, inner wall, bottom. */
export function makePotGeometry({ height = 1, radius = 0.3, bottom = 0.28, ribs = 0, ribDepth = 0.006, wall = 0.018, curve = 0, radial = 128 }) {
  const pts = []
  pts.push(new THREE.Vector2(0.0001, 0))
  pts.push(new THREE.Vector2(bottom - 0.01, 0))
  pts.push(new THREE.Vector2(bottom, 0.012))
  const steps = ribs ? ribs * 10 : 40
  for (let i = 1; i <= steps; i++) {
    const t = i / steps
    let r = bottom + (radius - bottom) * Math.pow(t, 0.7 + curve)
    if (ribs) r += ribDepth * Math.pow(Math.sin(t * ribs * Math.PI), 2)
    pts.push(new THREE.Vector2(r, 0.012 + t * (height - 0.012)))
  }
  pts.push(new THREE.Vector2(radius - wall, height))
  pts.push(new THREE.Vector2(radius - wall - 0.002, height * 0.88))
  pts.push(new THREE.Vector2(0.0001, height * 0.88))
  return new THREE.LatheGeometry(pts, radial)
}

/** Vertical wood grain texture. */
export function makeWoodTexture() {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 512
  const g = c.getContext('2d')
  g.fillStyle = '#b4875a'
  g.fillRect(0, 0, c.width, c.height)
  const r = rng(7)
  for (let i = 0; i < 220; i++) {
    const x = r() * c.width
    const w = 0.6 + r() * 2.4
    g.strokeStyle = `rgba(${90 + r() * 40},${55 + r() * 25},${30 + r() * 15},${0.18 + r() * 0.35})`
    g.lineWidth = w
    g.beginPath()
    for (let y = 0; y <= c.height; y += 8) {
      const xx = x + Math.sin(y * 0.02 + i) * 3 + Math.sin(y * 0.004 + i * 0.3) * 10
      y === 0 ? g.moveTo(xx, y) : g.lineTo(xx, y)
    }
    g.stroke()
  }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.anisotropy = 8
  return tex
}

/** Fine speckle for stone. */
export function makeNoiseTexture(base = '#b9b7b0', dots = 9000) {
  const c = document.createElement('canvas')
  c.width = c.height = 512
  const g = c.getContext('2d')
  g.fillStyle = base
  g.fillRect(0, 0, 512, 512)
  const r = rng(3)
  for (let i = 0; i < dots; i++) {
    const v = 120 + r() * 120
    g.fillStyle = `rgba(${v},${v},${v - 6},${0.25 + r() * 0.3})`
    g.fillRect(r() * 512, r() * 512, 1 + r() * 1.6, 1 + r() * 1.6)
  }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(3, 2)
  return tex
}

/** Kraft cardboard with a printed logo. */
export function makeKraftTexture(withLogo = false) {
  const c = document.createElement('canvas')
  c.width = c.height = 512
  const g = c.getContext('2d')
  g.fillStyle = '#c8a575'
  g.fillRect(0, 0, 512, 512)
  const r = rng(11)
  for (let i = 0; i < 5000; i++) {
    g.fillStyle = `rgba(${110 + r() * 60},${80 + r() * 40},${40 + r() * 30},${0.12 + r() * 0.2})`
    g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 0.6 + r())
  }
  if (withLogo) {
    g.fillStyle = 'rgba(40,36,30,0.88)'
    g.font = '700 92px "DM Sans", system-ui, sans-serif'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText('roomie', 256, 250)
    g.font = '500 26px "DM Sans", system-ui, sans-serif'
    g.fillText('handle with love', 256, 330)
  }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  return tex
}
