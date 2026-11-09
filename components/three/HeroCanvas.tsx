"use client"

import { Component, useEffect, useState, type ReactNode } from "react"
import { Canvas, useThree } from "@react-three/fiber"
import { Instrument, StudioEnv } from "@/components/three/Instrument"
import { InstrumentFallback } from "@/components/three/InstrumentFallback"
import { useFinePointer } from "@/hooks/useFinePointer"
import { useReducedMotion } from "@/hooks/useReducedMotion"

function canUseWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas")
    const context = canvas.getContext("webgl2") || canvas.getContext("webgl")
    context?.getExtension("WEBGL_lose_context")?.loseContext()
    return Boolean(context)
  } catch {
    return false
  }
}

class SceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true }
  }

  render() {
    if (this.state.failed) return this.props.fallback
    return this.props.children
  }
}

function FrameTicker({ active }: { active: boolean }) {
  const invalidate = useThree((state) => state.invalidate)

  useEffect(() => {
    invalidate()
    if (!active) return

    const timer = window.setInterval(invalidate, 1000 / 30)
    return () => window.clearInterval(timer)
  }, [active, invalidate])

  return null
}

export function HeroCanvas() {
  const reduced = useReducedMotion()
  const fine = useFinePointer()
  const [supported] = useState(canUseWebGL)
  const [visible, setVisible] = useState(true)
  const [node, setNode] = useState<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!node) return
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting && !document.hidden),
      { threshold: 0.08 },
    )
    observer.observe(node)
    const onVisibility = () => {
      const bounds = node.getBoundingClientRect()
      setVisible(bounds.bottom > 0 && bounds.top < window.innerHeight && !document.hidden)
    }
    document.addEventListener("visibilitychange", onVisibility)
    return () => {
      observer.disconnect()
      document.removeEventListener("visibilitychange", onVisibility)
    }
  }, [node])

  return (
    <div ref={setNode} className="h-full min-h-[240px] w-full">
      {supported ? (
        <SceneBoundary fallback={<InstrumentFallback />}>
          <Canvas
            dpr={[1, 1.25]}
            frameloop="demand"
            camera={{ position: [0, 0.1, 6.2], fov: 34 }}
            gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
            style={{ width: "100%", height: "100%" }}
            onCreated={({ gl, invalidate }) => {
              gl.setClearColor(0x000000, 0)
              gl.toneMappingExposure = 1.35
              invalidate()
            }}
          >
            <FrameTicker active={!reduced && visible} />
            <StudioEnv />
            <ambientLight intensity={0.45} />
            <directionalLight position={[-4, 3, 4]} intensity={4.2} color="#f4fbff" />
            <directionalLight position={[3.2, 1.2, 2.4]} intensity={2.4} color="#ff7aa8" />
            <directionalLight position={[0, -2, 3]} intensity={1.2} color="#7ee9ff" />
            <pointLight position={[0, 0, 0.4]} intensity={6} distance={4} color="#5ce1ff" />
            <Instrument reduced={reduced} coarse={!fine} count={110} />
          </Canvas>
        </SceneBoundary>
      ) : (
        <InstrumentFallback />
      )}
    </div>
  )
}
