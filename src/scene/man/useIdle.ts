import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'

export interface IdleValues {
  /** -1..1 breathing cycle */
  breath: number
  headYaw: number
  headPitch: number
  /** 0..1 lift of the front of the right foot */
  tap: number
}

/** Shared timing for breathing, the occasional head turn and foot tap. */
export function useIdle(reducedMotion: boolean, apply: (v: IdleValues, delta: number) => void) {
  const s = useRef({ t: 0, nextHead: 4, yaw: 0, pitch: 0, goalYaw: 0, goalPitch: 0, tapStart: 6 })

  useFrame((_, delta) => {
    const d = Math.min(delta, 0.05)
    const m = s.current
    m.t += d

    if (m.t > m.nextHead) {
      const resting = m.goalYaw !== 0
      m.goalYaw = resting ? 0 : (Math.random() - 0.5) * 0.44
      m.goalPitch = resting ? 0 : (Math.random() - 0.4) * 0.12
      m.nextHead = m.t + (resting ? 5 + Math.random() * 5 : 2 + Math.random() * 2)
    }
    const ease = 1 - Math.exp(-d * 2.2)
    m.yaw += (m.goalYaw - m.yaw) * ease
    m.pitch += (m.goalPitch - m.pitch) * ease

    // Three relaxed taps, then a long pause.
    let tap = 0
    const since = m.t - m.tapStart
    if (since > 0) {
      if (since < 1.65) tap = Math.max(0, Math.sin((since / 0.55) * Math.PI * 2))
      else m.tapStart = m.t + 7 + Math.random() * 6
    }

    const still = reducedMotion
    apply(
      {
        breath: Math.sin(m.t * 1.35) * (still ? 0.3 : 1),
        headYaw: still ? 0 : m.yaw,
        headPitch: still ? 0 : m.pitch,
        tap: still ? 0 : tap,
      },
      d,
    )
  })
}
