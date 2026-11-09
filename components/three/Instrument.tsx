"use client"

import { useEffect, useMemo, useRef } from "react"
import { useFrame } from "@react-three/fiber"
import {
  BufferAttribute,
  BufferGeometry,
  Group,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  PMREMGenerator,
  PlaneGeometry,
  Scene,
  type WebGLRenderer,
} from "three"
import { useThree } from "@react-three/fiber"

function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function StudioEnv() {
  const gl = useThree((state) => state.gl)
  const scene = useThree((state) => state.scene)

  useEffect(() => {
    const pmrem = new PMREMGenerator(gl as WebGLRenderer)
    const envScene = new Scene()
    const panels: Mesh[] = []

    const addPanel = (color: number, position: [number, number, number], rotationY = 0) => {
      const mesh = new Mesh(new PlaneGeometry(7, 7), new MeshBasicMaterial({ color }))
      mesh.position.set(position[0], position[1], position[2])
      mesh.rotation.y = rotationY
      envScene.add(mesh)
      panels.push(mesh)
    }

    addPanel(0x08343c, [-3.2, 0.4, -2], 0.45)
    addPanel(0x3a1024, [3.4, -0.4, -2], -0.5)
    addPanel(0xe7edf2, [0, 4.2, -3])
    addPanel(0x07090d, [0, -3.2, 1], Math.PI)

    const environment = pmrem.fromScene(envScene, 0)
    // Three's Scene is an imperative renderer object, not React state.
    // eslint-disable-next-line react-hooks/immutability
    scene.environment = environment.texture
    scene.environmentIntensity = 1.45

    return () => {
      if (scene.environment === environment.texture) {
        scene.environment = null
      }
      environment.texture.dispose()
      pmrem.dispose()
      panels.forEach((panel) => {
        panel.geometry.dispose()
        const material = panel.material
        if (!Array.isArray(material)) material.dispose()
      })
    }
  }, [gl, scene])

  return null
}

function Dust({ count }: { count: number }) {
  const geometry = useMemo(() => {
    const random = mulberry32(7)
    const positions = new Float32Array(count * 3)

    for (let index = 0; index < count; index += 1) {
      const radius = 1.7 + random() * 1.5
      const theta = random() * Math.PI * 2
      const phi = Math.acos(2 * random() - 1)
      positions[index * 3] = radius * Math.sin(phi) * Math.cos(theta)
      positions[index * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta) * 0.55
      positions[index * 3 + 2] = radius * Math.cos(phi)
    }

    const next = new BufferGeometry()
    next.setAttribute("position", new BufferAttribute(positions, 3))
    return next
  }, [count])

  useEffect(() => {
    return () => geometry.dispose()
  }, [geometry])

  return (
    <points geometry={geometry}>
      <pointsMaterial color="#d5e4ea" size={0.018} sizeAttenuation transparent opacity={0.65} depthWrite={false} />
    </points>
  )
}

export function Instrument({
  reduced,
  coarse,
  count,
}: {
  reduced: boolean
  coarse: boolean
  count: number
}) {
  const root = useRef<Group>(null)
  const gem = useRef<Group>(null)
  const ringA = useRef<Mesh>(null)
  const ringB = useRef<Mesh>(null)
  const pointer = useRef({ x: 0, y: 0 })

  useEffect(() => {
    if (reduced || coarse) return

    const onMove = (event: PointerEvent) => {
      pointer.current.x = event.clientX / window.innerWidth - 0.5
      pointer.current.y = event.clientY / window.innerHeight - 0.5
    }

    window.addEventListener("pointermove", onMove, { passive: true })
    return () => window.removeEventListener("pointermove", onMove)
  }, [coarse, reduced])

  useFrame((_, delta) => {
    const group = root.current
    if (!group) return

    const follow = !reduced && !coarse
    group.rotation.x = MathUtils.damp(group.rotation.x, follow ? pointer.current.y * -0.4 : 0.12, 2.5, delta)
    group.rotation.z = MathUtils.damp(group.rotation.z, follow ? pointer.current.x * 0.28 : 0, 2.5, delta)

    if (reduced) return

    group.rotation.y += delta * 0.12
    if (gem.current) gem.current.rotation.y -= delta * 0.18
    if (ringA.current) ringA.current.rotation.z += delta * 0.08
    if (ringB.current) ringB.current.rotation.y += delta * 0.05
  })

  return (
    <group ref={root}>
      <mesh>
        <cylinderGeometry args={[0.045, 0.045, 2.35, 24]} />
        <meshStandardMaterial color="#d5dde6" metalness={0.92} roughness={0.28} />
      </mesh>

      <group ref={gem}>
        <mesh>
          <octahedronGeometry args={[0.82, 0]} />
          <meshPhysicalMaterial
            color="#f4f7f8"
            metalness={0.62}
            roughness={0.34}
            clearcoat={0.45}
            clearcoatRoughness={0.2}
          />
        </mesh>
        <mesh>
          <octahedronGeometry args={[0.9, 0]} />
          <meshBasicMaterial color="#5ce1ff" wireframe transparent opacity={0.45} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.98, 0.02, 16, 80]} />
          <meshStandardMaterial color="#f7f8fa" metalness={0.9} roughness={0.25} />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.07, 24, 24]} />
          <meshBasicMaterial color="#e9fbff" />
        </mesh>
      </group>

      <mesh ref={ringA} rotation={[Math.PI / 2.2, 0.2, 0]}>
        <torusGeometry args={[1.02, 0.014, 16, 90]} />
        <meshBasicMaterial color="#7aebff" transparent opacity={0.95} />
      </mesh>
      <mesh ref={ringB} rotation={[1.15, 0.4, 0.15]}>
        <torusGeometry args={[1.22, 0.01, 16, 90]} />
        <meshBasicMaterial color="#ff6aa6" transparent opacity={0.85} />
      </mesh>
      <Dust count={count} />
    </group>
  )
}
