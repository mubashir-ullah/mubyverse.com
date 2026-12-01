import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import { PCFShadowMap } from 'three'
import { CameraRig } from '../camera/CameraRig'
import { detectQuality, type Quality } from '../lib/quality'
import { useReducedMotion } from '../lib/useReducedMotion'
import { useStore } from '../store/useStore'
import { Desk } from './Desk'
import { Effects } from './Effects'
import { Grass } from './Grass'
import { Ground } from './Ground'
import { Lights } from './Lights'
import { Man } from './man/Man'
import { Sky } from './Sky'

/** Dismisses the loader once a few frames are really on screen. */
function ReadySignal() {
  const frames = useRef(0)
  const setReady = useStore((s) => s.setReady)
  useFrame(() => {
    if (++frames.current === 4) setReady()
  })
  return null
}

/**
 * Prefer always-on rendering. Freezing on document.hidden prevented the first
 * paint (and Still-OS Html) from ever landing in background / automation tabs.
 */
function VisibilityGate() {
  const set = useThree((s) => s.set)
  useEffect(() => {
    set({ frameloop: 'always' })
  }, [set])
  return null
}

export default function Experience() {
  const baseQuality = useMemo(detectQuality, [])
  const [quality, setQuality] = useState<Quality>(baseQuality)
  const reducedMotion = useReducedMotion()
  const [dpr, setDpr] = useState(() => Math.min(window.devicePixelRatio, baseQuality.maxDpr))

  return (
    <Canvas
      flat
      shadows={quality.shadows ? { type: PCFShadowMap } : false}
      dpr={dpr}
      camera={{ fov: 25, near: 0.05, far: 900, position: [0.14, 4.2, 21] }}
      gl={{ antialias: false, powerPreference: 'high-performance', stencil: false }}
      aria-hidden
    >
      <PerformanceMonitor
        onDecline={() => {
          setDpr((v) => Math.max(1, v - 0.25))
          setQuality((q) =>
            q.tier === 'high'
              ? { ...q, tier: 'medium', grassNear: 110, grassFar: 18, dof: false, msaa: 0 }
              : q.tier === 'medium'
                ? { ...q, tier: 'low', grassNear: 48, grassFar: 8, shadows: false, postprocessing: false, dof: false }
                : q,
          )
        }}
      />
      <VisibilityGate />
      <CameraRig />
      <Sky />
      <Lights shadowSize={quality.shadowSize} enabled={quality.shadows} />
      <Ground />
      <Grass quality={quality} reducedMotion={reducedMotion} />
      <Desk />
      <Man reducedMotion={reducedMotion} />
      {quality.postprocessing && (
        <Effects msaa={quality.msaa} reducedMotion={reducedMotion} enableDof={quality.dof} />
      )}
      <ReadySignal />
    </Canvas>
  )
}
