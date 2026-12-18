/**
 * Hand-written WebGL neural network for the hero. No libraries.
 *
 * Cost control:
 * - All motion (pulses, travelling signals, the assemble intro, the thinking
 *   wave, the morph into initials) runs in the vertex shader from a handful
 *   of uniforms. The CPU builds one matrix per frame.
 * - Three draw calls per frame, a few hundred points and ~250 lines.
 * - Resolution follows a pixel budget, not the screen's pixel ratio, so a
 *   phone gets a sharp picture without drawing more pixels than a laptop.
 * - Frames follow the display's real refresh rate. The loop stops when the
 *   canvas is off screen or the tab is hidden.
 * - If frames stay slow it steps down: full -> lite -> lite at half rate ->
 *   one still frame, and tries again the next time the hero comes back.
 */
import { ASPECT, BASE_PITCH, BASE_YAW, FOV, buildNetwork, layerAnchors, layerRings, mvpFor, project } from "./network"

export type Tier = "full" | "lite" | "still"

export type SceneOptions = {
  tier: Tier
  active: number
  /** Play the "network assembles itself" opening. */
  intro: boolean
  /** Label positions as percentages of the stage: x0, y0, x1, y1, ... */
  onLabels: (points: Float32Array) => void
  onReady: () => void
  onFail: () => void
}

export type SceneHandle = {
  setActive: (index: number) => void
  /** 0 = network, 1 = initials. */
  setMorph: (value: number) => void
  /** Whether the HTML labels float over the scene and need positions. */
  setFloating: (value: boolean) => void
  destroy: () => void
}

const POINT_VS = `
attribute vec3 aStart;
attribute vec3 aEnd;
attribute vec4 aInfo; // speed, seed, size, layer
attribute float aKind; // 0 node, 1 signal, 2 dust
uniform mat4 uMVP;
uniform float uTime;
uniform float uActive;
uniform float uPx;
uniform float uMorph;
uniform float uForm;
uniform float uWave;
uniform vec3 uBase;
uniform vec3 uHot;
uniform vec3 uDust;
uniform vec3 uCrest;
varying vec3 vColor;
varying float vAlpha;
void main() {
  vec3 p = aStart;
  float alpha = 1.0;
  float size = aInfo.z;
  float isActive = 1.0 - step(0.5, abs(aInfo.w - uActive));
  if (aKind > 1.5) {
    p += vec3(sin(uTime * 0.11 + aInfo.y * 6.28), cos(uTime * 0.09 + aInfo.y * 4.0), sin(uTime * 0.07 + aInfo.y)) * 0.3;
    alpha = (0.32 + 0.2 * sin(uTime * 0.6 + aInfo.y * 9.0)) * uForm;
    vColor = uDust;
  } else if (aKind > 0.5) {
    float t = fract(uTime * aInfo.x + aInfo.y);
    p = mix(aStart, aEnd, t);
    alpha = sin(t * 3.14159) * (1.0 - uMorph) * step(0.999, uForm);
    float act = max(isActive, 1.0 - step(0.5, abs(aInfo.w + 1.0 - uActive)));
    vColor = mix(uBase, uHot, act);
    size *= 1.0 + act * 0.35;
  } else {
    // Assemble: each node flies in from a scattered spot, layer by layer.
    float f = clamp(uForm * 1.7 - aInfo.w * 0.13 - aInfo.y * 0.18, 0.0, 1.0);
    float e = 1.0 - (1.0 - f) * (1.0 - f) * (1.0 - f);
    // Morph: nodes leave their layer and settle into the initials.
    float m = clamp(uMorph * 1.5 - aInfo.y * 0.5, 0.0, 1.0);
    m = m * m * (3.0 - 2.0 * m);
    p = mix(aStart, aEnd, m);
    p += vec3(sin(aInfo.y * 40.0), cos(aInfo.y * 23.0), sin(aInfo.y * 17.0 + 1.0)) * (1.0 - e) * 5.0;
    // Thinking wave: a bright front that sweeps across the layers.
    float dx = (aStart.x - uWave) * 1.3;
    float wave = exp(-dx * dx) * (1.0 - m);
    float pulse = 0.5 + 0.5 * sin(uTime * 1.7 + aInfo.y * 6.28);
    size *= 0.85 + 0.3 * pulse + isActive * 0.5 * (1.0 - m) + wave * 0.8;
    alpha = (0.7 + 0.3 * pulse) * (0.2 + 0.8 * e);
    vColor = mix(mix(uBase, uHot, max(isActive * (1.0 - m), m)), uCrest, wave * 0.7);
  }
  vec4 clip = uMVP * vec4(p, 1.0);
  gl_Position = clip;
  gl_PointSize = max(1.0, size * uPx / clip.w);
  vAlpha = alpha;
}`

// Soft round sprite without discard, sqrt or pow: cheap on mobile GPUs.
const POINT_FS = `
precision mediump float;
varying vec3 vColor;
varying float vAlpha;
void main() {
  vec2 q = gl_PointCoord - 0.5;
  float g = max(0.0, 1.0 - 4.0 * dot(q, q));
  float core = g * g * g;
  float a = (core * 0.9 + g * 0.14) * vAlpha;
  gl_FragColor = vec4(vColor * a + vec3(core * core * 0.32 * vAlpha), a);
}`

const LINE_VS = `
attribute vec3 aPos;
attribute vec2 aLayers;
uniform mat4 uMVP;
uniform float uActive;
varying float vAct;
void main() {
  gl_Position = uMVP * vec4(aPos, 1.0);
  vAct = max(1.0 - step(0.5, abs(aLayers.x - uActive)), 1.0 - step(0.5, abs(aLayers.y - uActive)));
}`

const LINE_FS = `
precision mediump float;
uniform vec3 uBase;
uniform vec3 uHot;
uniform float uFade;
varying float vAct;
void main() {
  float a = mix(0.16, 0.4, vAct) * uFade;
  gl_FragColor = vec4(mix(uBase, uHot, vAct) * a, a);
}`

const BASE = [0.37, 0.9, 0.82]
const HOT = [0.96, 0.73, 0.26]
const DUST = [0.3, 0.42, 0.66]
const CREST = [0.91, 1.0, 0.98]

/** Initials drawn with dots. Change this to "MLT" for three letters. */
const MONOGRAM = "MT"

const GLYPHS: Record<string, number[][][]> = {
  // Each letter is a list of strokes in a 0..1 box (y up).
  M: [[[0, 0], [0, 1], [0.5, 0.3], [1, 1], [1, 0]]],
  L: [[[0, 1], [0, 0], [0.8, 0]]],
  T: [[[0, 1], [1, 1]], [[0.5, 1], [0.5, 0]]],
}

/** Evenly spaced points along the letters, in world units facing the camera. */
function monogramPoints(count: number) {
  const height = 2.7
  const width = 2.0
  const gap = 0.55
  const letters = [...MONOGRAM].filter((letter) => GLYPHS[letter])
  const total = letters.length * width + (letters.length - 1) * gap
  const segments: { ax: number; ay: number; bx: number; by: number; length: number }[] = []
  letters.forEach((letter, index) => {
    const left = -total / 2 + index * (width + gap)
    for (const stroke of GLYPHS[letter]) {
      for (let i = 0; i < stroke.length - 1; i++) {
        const ax = left + stroke[i][0] * width
        const ay = (stroke[i][1] - 0.5) * height
        const bx = left + stroke[i + 1][0] * width
        const by = (stroke[i + 1][1] - 0.5) * height
        segments.push({ ax, ay, bx, by, length: Math.hypot(bx - ax, by - ay) })
      }
    }
  })
  const length = segments.reduce((sum, segment) => sum + segment.length, 0)
  const points: { x: number; y: number }[] = []
  let walked = 0
  let index = 0
  for (let i = 0; i < count; i++) {
    const target = ((i + 0.5) / count) * length
    while (index < segments.length - 1 && walked + segments[index].length < target) {
      walked += segments[index].length
      index++
    }
    const segment = segments[index]
    const t = segment.length ? (target - walked) / segment.length : 0
    points.push({ x: segment.ax + (segment.bx - segment.ax) * t, y: segment.ay + (segment.by - segment.ay) * t })
  }
  return points.sort((a, b) => a.x - b.x)
}

function compile(gl: WebGLRenderingContext, vs: string, fs: string) {
  const program = gl.createProgram()
  if (!program) return null
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vs],
    [gl.FRAGMENT_SHADER, fs],
  ] as const) {
    const shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return null
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null
}

/** Quality steps, best first. */
const STEPS = [
  { name: "full", fps: 60, budget: 700_000 },
  { name: "lite", fps: 60, budget: 380_000 },
  { name: "lite", fps: 30, budget: 380_000 },
  { name: "still", fps: 0, budget: 380_000 },
] as const

export function startScene(canvas: HTMLCanvasElement, options: SceneOptions): SceneHandle | null {
  const gl = canvas.getContext("webgl", {
    alpha: true,
    // The glow sprites are already soft, so multisampling only costs memory.
    antialias: false,
    depth: false,
    stencil: false,
    premultipliedAlpha: true,
    powerPreference: "low-power",
    // Refuse software rendering: on machines without a usable GPU the
    // static poster is the faster, better-looking choice.
    failIfMajorPerformanceCaveat: true,
  })
  if (!gl) return null

  const pointProgram = compile(gl, POINT_VS, POINT_FS)
  const lineProgram = compile(gl, LINE_VS, LINE_FS)
  if (!pointProgram || !lineProgram) {
    gl.getExtension("WEBGL_lose_context")?.loseContext()
    return null
  }

  /* ---------- Geometry ---------- */
  const startStep = options.tier === "full" ? 0 : options.tier === "lite" ? 1 : 3
  let step = startStep
  const rich = options.tier === "full"
  const network = buildNetwork()
  const anchors = layerAnchors(network)
  let seed = 11
  const rand = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }

  // Nodes sorted left to right take the monogram dots left to right, so
  // paths barely cross while morphing.
  const monogram = monogramPoints(network.nodes.length)
  const order = network.nodes.map((_, i) => i).sort((a, b) => network.nodes[a].x - network.nodes[b].x)
  const targets: { x: number; y: number }[] = []
  order.forEach((nodeIndex, rank) => {
    targets[nodeIndex] = monogram[rank]
  })

  const signalCount = rich ? 130 : 64
  const dustCount = rich ? 200 : 80
  const points: number[] = [] // per vertex: start3, end3, info4, kind1 = 11 floats

  network.nodes.forEach((node, i) => {
    points.push(node.x, node.y, node.z, targets[i].x, targets[i].y, 0, 0, node.seed, node.layer === 2 ? 0.26 : 0.22, node.layer, 0)
  })
  for (let i = 0; i < signalCount; i++) {
    const [from, to] = network.edges[Math.floor(rand() * network.edges.length)]
    const a = network.nodes[from]
    const b = network.nodes[to]
    points.push(a.x, a.y, a.z, b.x, b.y, b.z, 0.22 + rand() * 0.3, rand(), 0.15, a.layer, 1)
  }
  for (let i = 0; i < dustCount; i++) {
    const u = rand() * Math.PI * 2
    const v = Math.acos(2 * rand() - 1)
    const r = 5 + rand() * 4
    const x = r * Math.sin(v) * Math.cos(u)
    const y = r * Math.sin(v) * Math.sin(u) * 0.6
    const z = r * Math.cos(v) * 0.6 - 2
    points.push(x, y, z, x, y, z, 0, rand(), 0.07, -10, 2)
  }
  const allPoints = points.length / 11
  const pointsWithoutDust = allPoints - dustCount

  const lines: number[] = []
  for (const [from, to] of network.edges) {
    const a = network.nodes[from]
    const b = network.nodes[to]
    lines.push(a.x, a.y, a.z, a.layer, b.layer, b.x, b.y, b.z, a.layer, b.layer)
  }
  // Ring outlines: both ends carry the same layer so they light up together.
  for (const ring of layerRings(network)) {
    lines.push(ring.a.x, ring.a.y, ring.a.z, ring.layer, ring.layer, ring.b.x, ring.b.y, ring.b.z, ring.layer, ring.layer)
  }
  const lineCount = lines.length / 5

  const pointBuffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, pointBuffer)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW)
  const lineBuffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, lineBuffer)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(lines), gl.STATIC_DRAW)

  const uniform = (program: WebGLProgram, name: string) => gl.getUniformLocation(program, name)
  const loc = {
    p: {
      start: gl.getAttribLocation(pointProgram, "aStart"),
      end: gl.getAttribLocation(pointProgram, "aEnd"),
      info: gl.getAttribLocation(pointProgram, "aInfo"),
      kind: gl.getAttribLocation(pointProgram, "aKind"),
      mvp: uniform(pointProgram, "uMVP"),
      time: uniform(pointProgram, "uTime"),
      active: uniform(pointProgram, "uActive"),
      px: uniform(pointProgram, "uPx"),
      morph: uniform(pointProgram, "uMorph"),
      form: uniform(pointProgram, "uForm"),
      wave: uniform(pointProgram, "uWave"),
    },
    l: {
      pos: gl.getAttribLocation(lineProgram, "aPos"),
      layers: gl.getAttribLocation(lineProgram, "aLayers"),
      mvp: uniform(lineProgram, "uMVP"),
      active: uniform(lineProgram, "uActive"),
      fade: uniform(lineProgram, "uFade"),
    },
  }

  gl.useProgram(pointProgram)
  gl.uniform3fv(uniform(pointProgram, "uBase"), BASE)
  gl.uniform3fv(uniform(pointProgram, "uHot"), HOT)
  gl.uniform3fv(uniform(pointProgram, "uDust"), DUST)
  gl.uniform3fv(uniform(pointProgram, "uCrest"), CREST)
  gl.useProgram(lineProgram)
  gl.uniform3fv(uniform(lineProgram, "uBase"), BASE)
  gl.uniform3fv(uniform(lineProgram, "uHot"), HOT)

  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE)
  gl.clearColor(0, 0, 0, 0)

  /* ---------- State ---------- */
  let active = options.active
  let morph = 0
  let floating = true
  let cssWidth = canvas.clientWidth
  let cssHeight = canvas.clientHeight
  let width = 0
  let height = 0
  let aspect = ASPECT
  let sized = false
  let raf = 0
  let clock = 0 // seconds of animation shown so far
  let lastRaw = 0
  let lastRender = 0 // frame-skipping phase, only used below the display rate
  let lastShown = 0 // real time of the last drawn frame
  let period = 1000 / 60 // measured time between display refreshes
  const gaps: number[] = []
  let gapCount = 0
  let onScreen = false
  let pageVisible = document.visibilityState === "visible"
  let readySent = false
  let destroyed = false
  let introAt = options.intro && step < 3 ? -1 : -2 // -1 waiting for first frame, -2 no intro
  let waveAt = -10
  let lastScroll = 0
  let sampleAfter = 0
  let badWindows = 0
  let windowStart = 0
  const samples: number[] = []
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 }
  const labelOut = new Float32Array(anchors.length * 2)
  const labelSent = new Float32Array(anchors.length * 2).fill(-999)

  function resize() {
    if (sized) return
    sized = true
    const area = Math.max(1, cssWidth * cssHeight)
    const scale = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(STEPS[step].budget / area))
    const w = Math.max(1, Math.round(cssWidth * scale))
    const h = Math.max(1, Math.round(cssHeight * scale))
    if (w !== width || h !== height) {
      width = w
      height = h
      canvas.width = w
      canvas.height = h
      aspect = w / h
      gl!.viewport(0, 0, w, h)
    }
  }

  const smooth = (value: number) => {
    const t = Math.min(1, Math.max(0, value))
    return t * t * (3 - 2 * t)
  }

  function render(time: number) {
    if (!gl || destroyed) return
    resize()
    if (introAt === -1) introAt = time
    const form = introAt < 0 ? 1 : Math.min(1, (time - introAt) / 1.5)
    const settled = smooth(introAt < 0 ? time / 2.5 + 0.35 : (time - introAt - 1.2) / 2.5)
    const m = smooth(morph)

    // The camera holds the poster's pose while the scene fades in, sways once
    // settled, and squares up to face the initials as they form.
    pointer.x += (pointer.tx - pointer.x) * 0.06
    pointer.y += (pointer.ty - pointer.y) * 0.06
    const sway = settled * (1 - m)
    const yaw = (BASE_YAW + (Math.sin(time * 0.18) * 0.2 + pointer.x * 0.22) * sway) * (1 - m)
    const pitch = (BASE_PITCH + ((Math.cos(time * 0.13) - 1) * 0.06 + pointer.y * 0.14) * sway) * (1 - m)
    const mvp = mvpFor(yaw, pitch, aspect)
    const waveAge = time - waveAt
    const wave = waveAge >= 0 && waveAge < 1.1 ? -4.6 + (waveAge / 1.1) * 9.2 : -100

    gl.clear(gl.COLOR_BUFFER_BIT)

    const lineFade = smooth((form - 0.55) / 0.45) * (1 - smooth(morph * 1.8))
    if (lineFade > 0.01) {
      gl.useProgram(lineProgram)
      gl.bindBuffer(gl.ARRAY_BUFFER, lineBuffer)
      gl.enableVertexAttribArray(loc.l.pos)
      gl.vertexAttribPointer(loc.l.pos, 3, gl.FLOAT, false, 20, 0)
      gl.enableVertexAttribArray(loc.l.layers)
      gl.vertexAttribPointer(loc.l.layers, 2, gl.FLOAT, false, 20, 12)
      gl.uniformMatrix4fv(loc.l.mvp, false, mvp)
      gl.uniform1f(loc.l.active, active)
      gl.uniform1f(loc.l.fade, lineFade)
      gl.drawArrays(gl.LINES, 0, lineCount)
      gl.disableVertexAttribArray(loc.l.pos)
      gl.disableVertexAttribArray(loc.l.layers)
    }

    gl.useProgram(pointProgram)
    gl.bindBuffer(gl.ARRAY_BUFFER, pointBuffer)
    const stride = 44
    gl.enableVertexAttribArray(loc.p.start)
    gl.vertexAttribPointer(loc.p.start, 3, gl.FLOAT, false, stride, 0)
    gl.enableVertexAttribArray(loc.p.end)
    gl.vertexAttribPointer(loc.p.end, 3, gl.FLOAT, false, stride, 12)
    gl.enableVertexAttribArray(loc.p.info)
    gl.vertexAttribPointer(loc.p.info, 4, gl.FLOAT, false, stride, 24)
    gl.enableVertexAttribArray(loc.p.kind)
    gl.vertexAttribPointer(loc.p.kind, 1, gl.FLOAT, false, stride, 40)
    gl.uniformMatrix4fv(loc.p.mvp, false, mvp)
    gl.uniform1f(loc.p.time, time)
    gl.uniform1f(loc.p.active, active)
    gl.uniform1f(loc.p.px, height / (2 * Math.tan(FOV / 2)))
    gl.uniform1f(loc.p.morph, morph)
    gl.uniform1f(loc.p.form, form)
    gl.uniform1f(loc.p.wave, wave)
    // Dust is the first thing dropped when the device is struggling.
    gl.drawArrays(gl.POINTS, 0, step === 0 || startStep > 0 ? allPoints : pointsWithoutDust)
    gl.disableVertexAttribArray(loc.p.start)
    gl.disableVertexAttribArray(loc.p.end)
    gl.disableVertexAttribArray(loc.p.info)
    gl.disableVertexAttribArray(loc.p.kind)

    // Tell the page where the HTML labels belong, only when they float over
    // the scene and only when they have moved.
    if (floating) {
      let moved = false
      for (let i = 0; i < anchors.length; i++) {
        const p = project(mvp, anchors[i])
        labelOut[i * 2] = p.x * 100
        labelOut[i * 2 + 1] = p.y * 100
        if (Math.abs(labelOut[i * 2] - labelSent[i * 2]) > 0.04 || Math.abs(labelOut[i * 2 + 1] - labelSent[i * 2 + 1]) > 0.04) {
          moved = true
        }
      }
      if (moved) {
        labelSent.set(labelOut)
        options.onLabels(labelOut)
      }
    }

    if (!readySent) {
      readySent = true
      options.onReady()
    }
  }

  function setStep(next: number) {
    step = next
    canvas.dataset.tier = STEPS[step].name
    canvas.dataset.fps = String(STEPS[step].fps)
    sized = false
    samples.length = 0
    windowStart = 0
    badWindows = 0
  }

  function downgrade() {
    setStep(Math.min(3, step + 1))
    if (step === 3) {
      stop()
      render(clock)
    }
  }

  function frame(now: number) {
    raf = requestAnimationFrame(frame)
    // Learn the display's refresh interval from recent gaps: the fast end of
    // the spread (so one odd frame cannot skew it), and never slower than
    // 30 Hz (so a busy, struggling device is not mistaken for a slow screen,
    // while a browser capped at 30 fps in power-saving mode is still learned).
    const raw = lastRaw ? now - lastRaw : 0
    lastRaw = now
    if (raw > 4 && raw < 100) {
      gaps.push(raw)
      if (gaps.length > 24) gaps.shift()
      gapCount++
      if (gaps.length >= 8 && gapCount % 8 === 0) {
        const sorted = gaps.slice().sort((a, b) => a - b)
        period = Math.min(34, sorted[Math.floor(sorted.length / 4)])
      }
    }
    const fps = STEPS[step].fps || 60
    const every = Math.max(1, Math.round(1000 / fps / period))
    const interval = every * period
    // Below the display rate (e.g. 30 fps on a 60 Hz screen), draw on every
    // n-th refresh. At the display rate, draw every refresh.
    if (every > 1) {
      const sinceStep = now - lastRender
      if (lastRender && sinceStep < interval - period * 0.5) return
      lastRender =
        !lastRender || sinceStep > interval * 4
          ? now
          : lastRender + interval * Math.max(1, Math.round(sinceStep / interval))
    }
    // Animation time follows real time, whatever the frame pacing.
    const elapsed = lastShown ? now - lastShown : interval
    lastShown = now

    // Judge speed against what this display can do, never while the visitor
    // is scrolling (that is the page being busy, not the scene being slow).
    if (now > sampleAfter && gaps.length >= 8 && now - lastScroll > 300) {
      // Cap each frame so one long stall cannot decide on its own.
      samples.push(Math.min(elapsed, 100))
      if (!windowStart) windowStart = now
      if (samples.length >= 60 || (now - windowStart > 3000 && samples.length >= 8)) {
        // The average, not the middle value: a device that drops every other
        // frame is struggling even though half its frames are on time.
        const average = samples.reduce((sum, value) => sum + value, 0) / samples.length
        samples.length = 0
        windowStart = 0
        badWindows = average > interval * 1.6 ? badWindows + 1 : 0
        if (badWindows >= 2) downgrade()
      }
    } else {
      samples.length = 0
      windowStart = 0
    }

    if (step < 3) {
      clock += Math.min(elapsed, 100) / 1000
      render(clock)
    }
  }

  function play() {
    if (raf || destroyed || !onScreen || !pageVisible) return
    if (step === 3) {
      // Reached "still" by slowing down, not by choice: give it another go.
      if (startStep === 3) return
      setStep(2)
    }
    lastRaw = 0
    lastRender = 0
    lastShown = 0
    gaps.length = 0
    gapCount = 0
    samples.length = 0
    windowStart = 0
    sampleAfter = performance.now() + 1200
    raf = requestAnimationFrame(frame)
  }

  function stop() {
    if (!raf) return
    cancelAnimationFrame(raf)
    raf = 0
  }

  /* ---------- Listeners ---------- */
  const observer = new IntersectionObserver(
    ([entry]) => {
      onScreen = entry.isIntersecting
      if (onScreen) play()
      else stop()
    },
    { threshold: 0.05 },
  )
  observer.observe(canvas)

  const onVisibility = () => {
    pageVisible = document.visibilityState === "visible"
    if (pageVisible) play()
    else stop()
  }
  document.addEventListener("visibilitychange", onVisibility)

  const onScroll = () => {
    lastScroll = performance.now()
  }
  window.addEventListener("scroll", onScroll, { passive: true })

  const finePointer = window.matchMedia("(pointer: fine)").matches
  const onPointer = (event: PointerEvent) => {
    pointer.tx = (event.clientX / window.innerWidth) * 2 - 1
    pointer.ty = (event.clientY / window.innerHeight) * 2 - 1
  }
  if (finePointer && step < 3) window.addEventListener("pointermove", onPointer, { passive: true })

  const resizeObserver = new ResizeObserver(([entry]) => {
    cssWidth = entry.contentRect.width
    cssHeight = entry.contentRect.height
    sized = false
    labelSent.fill(-999)
    if (!raf && readySent) render(clock)
  })
  resizeObserver.observe(canvas)

  const onLost = (event: Event) => {
    event.preventDefault()
    destroy()
    options.onFail()
  }
  canvas.addEventListener("webglcontextlost", onLost)

  function destroy() {
    if (destroyed) return
    stop()
    destroyed = true
    observer.disconnect()
    resizeObserver.disconnect()
    document.removeEventListener("visibilitychange", onVisibility)
    window.removeEventListener("scroll", onScroll)
    window.removeEventListener("pointermove", onPointer)
    canvas.removeEventListener("webglcontextlost", onLost)
    gl?.getExtension("WEBGL_lose_context")?.loseContext()
  }

  canvas.dataset.tier = STEPS[step].name
  canvas.dataset.fps = String(STEPS[step].fps)
  if (step === 3) render(0)

  return {
    setActive(index: number) {
      if (index !== active) waveAt = clock
      active = index
      if (!raf && !destroyed && readySent) render(clock)
    },
    setMorph(value: number) {
      // A still scene (reduced motion) never morphs.
      const next = Math.min(1, Math.max(0, value))
      if (startStep === 3 || next === morph) return
      morph = next
      if (!raf && !destroyed && readySent) render(clock)
    },
    setFloating(value: boolean) {
      floating = value
      if (value) labelSent.fill(-999)
    },
    destroy,
  }
}
