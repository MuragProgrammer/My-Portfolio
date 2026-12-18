/**
 * Deterministic geometry for the hero neural network, shared by the
 * server-rendered SVG poster and the WebGL scene so the first WebGL frame
 * lines up with the poster underneath it.
 */

/** Nodes per layer, left to right. The middle layer (AI) is the largest. */
export const LAYER_COUNTS = [12, 20, 30, 20, 12]
export const LAYER_SPACING = 1.55
export const FOV = (36 * Math.PI) / 180
export const CAMERA_DISTANCE = 9.4
export const BASE_YAW = -0.5
export const BASE_PITCH = -0.16
export const ASPECT = 4 / 3

export type NetNode = { x: number; y: number; z: number; layer: number; seed: number }
export type Network = { nodes: NetNode[]; edges: [number, number][]; radii: number[] }

function mulberry32(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function buildNetwork(): Network {
  const rand = mulberry32(7)
  const nodes: NetNode[] = []
  const byLayer: number[][] = []
  const radii: number[] = []
  const mid = (LAYER_COUNTS.length - 1) / 2

  LAYER_COUNTS.forEach((count, layer) => {
    const radius = 0.38 * Math.sqrt(count)
    radii.push(radius)
    byLayer.push([])
    // Most nodes sit on the layer's ring so each layer reads as a disc;
    // the rest fill the inside.
    const onRing = Math.round(count * 0.6)
    for (let k = 0; k < count; k++) {
      const inner = k - onRing
      const r = k < onRing ? radius : radius * 0.62 * Math.sqrt((inner + 0.5) / (count - onRing))
      const theta = k < onRing ? (k / onRing) * Math.PI * 2 + layer * 0.5 : inner * 2.399963 + layer
      byLayer[layer].push(nodes.length)
      nodes.push({
        x: (layer - mid) * LAYER_SPACING + (rand() - 0.5) * 0.12,
        y: r * Math.cos(theta),
        z: r * Math.sin(theta),
        layer,
        seed: rand(),
      })
    }
  })

  const edges: [number, number][] = []
  for (let layer = 0; layer < byLayer.length - 1; layer++) {
    for (const from of byLayer[layer]) {
      const a = nodes[from]
      const nearest = [...byLayer[layer + 1]]
        .sort((i, j) => dist(a, nodes[i]) - dist(a, nodes[j]))
        .slice(0, 7)
      for (let pick = 0; pick < 2; pick++) {
        const index = Math.floor(rand() * nearest.length)
        edges.push([from, nearest.splice(index, 1)[0]])
      }
    }
  }

  return { nodes, edges, radii }
}

function dist(a: NetNode, b: NetNode) {
  return (a.y - b.y) ** 2 + (a.z - b.z) ** 2
}

/** Point under each layer where its label sits: one shared baseline. */
export function layerAnchors(network: Network) {
  const mid = (LAYER_COUNTS.length - 1) / 2
  const floor = -Math.max(...network.radii) - 0.45
  // Spread slightly wider than the layers so labels never collide.
  return network.radii.map((_, layer) => ({
    x: (layer - mid) * LAYER_SPACING * 1.22,
    y: floor,
    z: 0,
  }))
}

/** Ring outline of each layer as line segments. */
export function layerRings(network: Network, segments = 48) {
  const mid = (LAYER_COUNTS.length - 1) / 2
  const out: { a: { x: number; y: number; z: number }; b: { x: number; y: number; z: number }; layer: number }[] = []
  network.radii.forEach((radius, layer) => {
    const x = (layer - mid) * LAYER_SPACING
    for (let i = 0; i < segments; i++) {
      const t1 = (i / segments) * Math.PI * 2
      const t2 = ((i + 1) / segments) * Math.PI * 2
      out.push({
        a: { x, y: radius * Math.cos(t1), z: radius * Math.sin(t1) },
        b: { x, y: radius * Math.cos(t2), z: radius * Math.sin(t2) },
        layer,
      })
    }
  })
  return out
}

/* ---------------- Minimal column-major mat4 helpers ---------------- */

export type Mat4 = Float32Array

export function perspective(fovy: number, aspect: number, near: number, far: number): Mat4 {
  const f = 1 / Math.tan(fovy / 2)
  const nf = 1 / (near - far)
  const out = new Float32Array(16)
  out[0] = f / aspect
  out[5] = f
  out[10] = (far + near) * nf
  out[11] = -1
  out[14] = 2 * far * near * nf
  return out
}

export function multiply(a: Mat4, b: Mat4): Mat4 {
  const out = new Float32Array(16)
  for (let col = 0; col < 4; col++) {
    for (let row = 0; row < 4; row++) {
      let sum = 0
      for (let k = 0; k < 4; k++) sum += a[k * 4 + row] * b[col * 4 + k]
      out[col * 4 + row] = sum
    }
  }
  return out
}

/** View (camera pulled back) times model rotation (yaw, then pitch). */
export function modelView(yaw: number, pitch: number): Mat4 {
  const cy = Math.cos(yaw)
  const sy = Math.sin(yaw)
  const cp = Math.cos(pitch)
  const sp = Math.sin(pitch)
  // R = Rx(pitch) * Ry(yaw), then translate z by -distance.
  const out = new Float32Array(16)
  out[0] = cy
  out[1] = sp * sy
  out[2] = -cp * sy
  out[4] = 0
  out[5] = cp
  out[6] = sp
  out[8] = sy
  out[9] = -sp * cy
  out[10] = cp * cy
  out[14] = -CAMERA_DISTANCE
  out[15] = 1
  return out
}

export function mvpFor(yaw: number, pitch: number, aspect: number): Mat4 {
  return multiply(perspective(FOV, aspect, 0.1, 100), modelView(yaw, pitch))
}

/** Project a point to 0..1 screen space (x right, y down) plus clip w. */
export function project(m: Mat4, p: { x: number; y: number; z: number }) {
  const x = m[0] * p.x + m[4] * p.y + m[8] * p.z + m[12]
  const y = m[1] * p.x + m[5] * p.y + m[9] * p.z + m[13]
  const w = m[3] * p.x + m[7] * p.y + m[11] * p.z + m[15]
  return { x: (x / w) * 0.5 + 0.5, y: 1 - ((y / w) * 0.5 + 0.5), w }
}
