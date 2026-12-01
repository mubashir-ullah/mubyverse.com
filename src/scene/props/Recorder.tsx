import { RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { CanvasTexture, Group, SRGBColorSpace } from 'three'
import { useAudio } from '../../store/useAudio'
import { Hotspot } from './Hotspot'

const BODY = '#1a1a1c'
const SILVER = '#c5c2b8'
const SILVER_DARK = '#8e8a80'
const ORANGE = '#d4551a'
const WINDOW = '#0d0c0a'

function useSonyPlate() {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 256
    canvas.height = 64
    const g = canvas.getContext('2d')!
    g.fillStyle = '#b7b3a8'
    g.fillRect(0, 0, 256, 64)
    g.fillStyle = '#1c1b19'
    g.font = '700 34px "Helvetica Neue", Arial, sans-serif'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText('SONY', 128, 34)
    const t = new CanvasTexture(canvas)
    t.colorSpace = SRGBColorSpace
    t.anisotropy = 4
    return t
  }, [])
  useEffect(() => () => texture.dispose(), [texture])
  return texture
}

function Reel({ x, speed }: { x: number; speed: number }) {
  const ref = useRef<Group>(null)
  useFrame((_, dt) => {
    if (!ref.current || speed === 0) return
    ref.current.rotation.y += dt * speed
  })
  return (
    <group ref={ref} position={[x, 0.002, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.032, 0.032, 0.004, 24]} />
        <meshStandardMaterial color="#d8d0bc" roughness={0.45} metalness={0.2} />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh key={i} rotation={[0, (i * Math.PI) / 3, 0]} position={[0, 0.003, 0]}>
          <boxGeometry args={[0.05, 0.002, 0.007]} />
          <meshStandardMaterial color="#2a2722" />
        </mesh>
      ))}
      <mesh position={[0, 0.004, 0]}>
        <cylinderGeometry args={[0.006, 0.006, 0.005, 12]} />
        <meshStandardMaterial color="#5a564c" metalness={0.4} roughness={0.4} />
      </mesh>
    </group>
  )
}

/** 1980s Sony-style portable cassette deck, standing upright on the desk. */
export function Recorder(props: { position: [number, number, number] }) {
  const plate = useSonyPlate()
  const playing = useAudio((s) => s.playing)
  const rate = useAudio((s) => s.rate)
  const reelSpeed = playing ? 2.2 * rate : 0

  // Model is built lying flat; tip it up so the face looks toward the idle camera (-Z).
  const depth = 0.22

  return (
    <group position={props.position} rotation={[0, 0.18, 0]}>
      <Hotspot
        id="recorder"
        label="Cassette"
        hitSize={[0.4, 0.28, 0.16]}
        hitCenter={[0, 0.12, 0]}
        glowSize={[0.36, 0.14]}
        glowOffset={[0, 0.003, 0]}
      >
        <group rotation={[-Math.PI / 2, 0, 0]} position={[0, depth / 2, 0]}>
          <RoundedBox args={[0.34, 0.078, depth]} radius={0.01} position={[0, 0.039, 0]} castShadow receiveShadow>
            <meshStandardMaterial color={BODY} roughness={0.55} />
          </RoundedBox>

          <RoundedBox args={[0.318, 0.01, 0.2]} radius={0.006} position={[0, 0.082, 0]} castShadow>
            <meshStandardMaterial color={SILVER} roughness={0.35} metalness={0.55} />
          </RoundedBox>

          <mesh position={[0, 0.088, -0.015]} receiveShadow>
            <boxGeometry args={[0.2, 0.004, 0.1]} />
            <meshStandardMaterial color={WINDOW} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.091, -0.015]}>
            <boxGeometry args={[0.188, 0.002, 0.088]} />
            <meshStandardMaterial color="#1f1c16" roughness={0.5} transparent opacity={0.85} />
          </mesh>
          <group position={[0, 0.093, -0.015]}>
            <Reel x={-0.05} speed={reelSpeed} />
            <Reel x={0.05} speed={-reelSpeed * 1.08} />
            <mesh position={[0, 0, 0.028]}>
              <boxGeometry args={[0.1, 0.001, 0.01]} />
              <meshStandardMaterial color="#3a342c" />
            </mesh>
          </group>

          <mesh position={[-0.095, 0.0885, 0.078]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.08, 0.02]} />
            <meshStandardMaterial map={plate} roughness={0.4} metalness={0.3} />
          </mesh>

          <mesh position={[0, 0.083, 0.095]}>
            <boxGeometry args={[0.3, 0.003, 0.008]} />
            <meshStandardMaterial color={SILVER_DARK} metalness={0.6} roughness={0.35} />
          </mesh>

          {[-2, -1, 0, 1, 2].map((i) => (
            <mesh key={i} position={[i * 0.042, 0.09, 0.068]} castShadow>
              <boxGeometry args={[0.034, 0.012, 0.028]} />
              <meshStandardMaterial
                color={i === 0 ? ORANGE : SILVER}
                roughness={i === 0 ? 0.4 : 0.35}
                metalness={i === 0 ? 0.1 : 0.45}
              />
            </mesh>
          ))}

          <mesh position={[0.175, 0.045, 0.02]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.018, 0.018, 0.012, 20]} />
            <meshStandardMaterial color={SILVER_DARK} metalness={0.5} roughness={0.4} />
          </mesh>

          <mesh position={[0.12, 0.0885, 0.078]}>
            <boxGeometry args={[0.01, 0.004, 0.006]} />
            <meshBasicMaterial color={playing ? '#9fb56a' : '#3a4a32'} />
          </mesh>
        </group>
      </Hotspot>
    </group>
  )
}
