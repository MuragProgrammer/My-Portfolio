import { ASPECT, BASE_PITCH, BASE_YAW, FOV, buildNetwork, layerAnchors, layerRings, mvpFor, project } from "./network"

const W = 800
const H = 600
const ACTIVE = 2
const BUCKETS = 3

type Dots = { r: number; d: string }

/** Keep a label's centre inside the stage so its pill never hangs outside. */
export function clampLabel(x: number) {
  return Math.min(92, Math.max(8, x))
}

/**
 * Static picture of the network at the WebGL scene's starting pose, built
 * when the site is built.
 *
 * Everything is merged into a handful of path strings with whole-number
 * coordinates. One element per line and per node used to make this picture
 * most of the page's HTML; merged, it is a few kilobytes.
 */
export function getPosterData() {
  const network = buildNetwork()
  const mvp = mvpFor(BASE_YAW, BASE_PITCH, ASPECT)
  const px = H / (2 * Math.tan(FOV / 2))
  const at = (point: { x: number; y: number; z: number }) => {
    const p = project(mvp, point)
    return { x: Math.round(p.x * W), y: Math.round(p.y * H), w: p.w }
  }

  const lines = { cool: "", hot: "" }
  for (const [from, to] of network.edges) {
    const a = at(network.nodes[from])
    const b = at(network.nodes[to])
    const hot = network.nodes[from].layer === ACTIVE || network.nodes[to].layer === ACTIVE
    lines[hot ? "hot" : "cool"] += `M${a.x} ${a.y}L${b.x} ${b.y}`
  }
  // Ring outlines: consecutive segments share an end point, so each ring
  // becomes one polyline instead of 48 separate lines.
  let previous = { layer: -1, x: NaN, y: NaN }
  for (const ring of layerRings(network)) {
    const a = at(ring.a)
    const b = at(ring.b)
    const key = ring.layer === ACTIVE ? "hot" : "cool"
    const joined = previous.layer === ring.layer && previous.x === a.x && previous.y === a.y
    lines[key] += joined ? `L${b.x} ${b.y}` : `M${a.x} ${a.y}L${b.x} ${b.y}`
    previous = { layer: ring.layer, x: b.x, y: b.y }
  }

  // Nodes are zero-length strokes with round caps. Sizes are grouped into a
  // few steps so each step is a single path.
  const nodes = network.nodes.map((node) => {
    const p = at(node)
    const size = (node.layer === 2 ? 0.26 : 0.22) * (node.layer === ACTIVE ? 1.35 : 1)
    return { x: p.x, y: p.y, r: (size * px) / p.w / 2, hot: node.layer === ACTIVE }
  })
  const bucket = (hot: boolean): Dots[] => {
    const group = nodes.filter((node) => node.hot === hot)
    if (!group.length) return []
    const min = Math.min(...group.map((node) => node.r))
    const max = Math.max(...group.map((node) => node.r))
    const step = (max - min) / BUCKETS || 1
    const out: Dots[] = Array.from({ length: BUCKETS }, (_, i) => ({ r: Math.round(min + step * (i + 0.5)), d: "" }))
    for (const node of group) {
      const index = Math.min(BUCKETS - 1, Math.floor((node.r - min) / step))
      out[index].d += `M${node.x} ${node.y}h0`
    }
    return out.filter((dots) => dots.d)
  }

  const labels = layerAnchors(network).map((anchor) => {
    const p = project(mvp, anchor)
    return { x: Math.round(clampLabel(p.x * 100) * 10) / 10, y: Math.round(p.y * 1000) / 10 }
  })

  return { width: W, height: H, lines, cool: bucket(false), hot: bucket(true), labels }
}

export type PosterData = ReturnType<typeof getPosterData>
