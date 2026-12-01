import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useRef, type ReactNode } from 'react'
import { Mesh } from 'three'
import { canOpenProps, type FocusMode, useStore } from '../../store/useStore'

type Props = {
  id: FocusMode
  label: string
  /** Invisible hit box size in metres [w, h, d]. */
  hitSize: [number, number, number]
  /** Local centre of the hit box. */
  hitCenter?: [number, number, number]
  /** Soft floor glow size under the prop. */
  glowSize?: [number, number]
  glowOffset?: [number, number, number]
  children: ReactNode
}

/**
 * Large touch target + hover glow + label.
 * Clickable from the wide shot, during the scroll, or at the desk.
 */
export function Hotspot({
  id,
  label,
  hitSize,
  hitCenter = [0, hitSize[1] / 2, 0],
  glowSize = [hitSize[0] * 1.05, hitSize[2] * 1.05],
  glowOffset = [0, 0.004, 0],
  children,
}: Props) {
  const glow = useRef<Mesh>(null)
  const stage = useStore((s) => s.stage)
  const hovered = useStore((s) => s.hovered)
  const transitioning = useStore((s) => s.transitioning)
  const setHovered = useStore((s) => s.setHovered)
  const openFocus = useStore((s) => s.openFocus)

  const interactive = canOpenProps(stage) && !transitioning
  const showChrome = interactive && hovered === id
  const activeFocus = stage === id

  useFrame((_, dt) => {
    const mat = glow.current?.material
    if (!mat || Array.isArray(mat) || !('opacity' in mat)) return
    const goal = showChrome || activeFocus ? (activeFocus ? 0.18 : 0.28) : 0
    mat.opacity += (goal - mat.opacity) * Math.min(1, dt * 10)
  })

  return (
    <group>
      {children}

      <mesh ref={glow} rotation={[-Math.PI / 2, 0, 0]} position={glowOffset} raycast={() => null}>
        <planeGeometry args={glowSize} />
        <meshBasicMaterial color="#f3ebcf" transparent opacity={0} depthWrite={false} />
      </mesh>

      <mesh
        position={hitCenter}
        visible={false}
        onPointerOver={(e) => {
          if (!interactive) return
          e.stopPropagation()
          setHovered(id)
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          if (useStore.getState().hovered === id) setHovered(null)
          document.body.style.cursor = 'auto'
        }}
        onClick={(e) => {
          if (!interactive) return
          e.stopPropagation()
          document.body.style.cursor = 'auto'
          openFocus(id)
        }}
      >
        <boxGeometry args={hitSize} />
      </mesh>

      {showChrome && (
        <Html
          position={[0, hitSize[1] * 0.55 + 0.06, 0]}
          center
          distanceFactor={6.5}
          zIndexRange={[20, 0]}
          style={{ pointerEvents: 'none', userSelect: 'none' }}
        >
          <div className="prop-label">{label}</div>
        </Html>
      )}
    </group>
  )
}
