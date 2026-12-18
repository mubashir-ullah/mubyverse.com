import { useMemo } from 'react'
import { Hotspot } from './Hotspot'
import { FACE_COLORS } from '../../lib/rubiks'

const PLASTIC = '#1a1a1a'
const CUBIE = 0.028
const GAP = 0.002
const STEP = CUBIE + GAP
/** Group origin is the bottom face; the visual centre sits this far above it. */
export const CUBE_CENTER_LIFT = (STEP * 2 + CUBIE) / 2

const FACE_NORMALS: [number, number, number][] = [
  [0, 1, 0],
  [1, 0, 0],
  [0, 0, 1],
  [0, -1, 0],
  [-1, 0, 0],
  [0, 0, -1],
]

function faceRotation(normal: [number, number, number]): [number, number, number] {
  const [nx, ny, nz] = normal
  if (ny === 1) return [-Math.PI / 2, 0, 0]
  if (ny === -1) return [Math.PI / 2, 0, 0]
  if (nx === 1) return [0, Math.PI / 2, 0]
  if (nx === -1) return [0, -Math.PI / 2, 0]
  if (nz === -1) return [0, Math.PI, 0]
  return [0, 0, 0]
}

function Cubie({ x, y, z }: { x: number; y: number; z: number }) {
  const stickers = useMemo(() => {
    const list: { normal: [number, number, number]; color: string }[] = []
    if (y === 1) list.push({ normal: FACE_NORMALS[0], color: FACE_COLORS[0] })
    if (x === 1) list.push({ normal: FACE_NORMALS[1], color: FACE_COLORS[1] })
    if (z === 1) list.push({ normal: FACE_NORMALS[2], color: FACE_COLORS[2] })
    if (y === -1) list.push({ normal: FACE_NORMALS[3], color: FACE_COLORS[3] })
    if (x === -1) list.push({ normal: FACE_NORMALS[4], color: FACE_COLORS[4] })
    if (z === -1) list.push({ normal: FACE_NORMALS[5], color: FACE_COLORS[5] })
    return list
  }, [x, y, z])

  return (
    <group position={[x * STEP, y * STEP, z * STEP]}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[CUBIE, CUBIE, CUBIE]} />
        <meshStandardMaterial color={PLASTIC} roughness={0.55} />
      </mesh>
      {stickers.map((s, i) => (
        <mesh
          key={i}
          position={[
            s.normal[0] * (CUBIE / 2 + 0.0006),
            s.normal[1] * (CUBIE / 2 + 0.0006),
            s.normal[2] * (CUBIE / 2 + 0.0006),
          ]}
          rotation={faceRotation(s.normal)}
        >
          <planeGeometry args={[CUBIE * 0.78, CUBIE * 0.78]} />
          <meshStandardMaterial color={s.color} roughness={0.4} metalness={0.08} />
        </mesh>
      ))}
    </group>
  )
}

function CubeBody() {
  const cubies = useMemo(() => {
    const list: { x: number; y: number; z: number; key: string }[] = []
    for (let x = -1; x <= 1; x++) {
      for (let y = -1; y <= 1; y++) {
        for (let z = -1; z <= 1; z++) {
          if (x === 0 && y === 0 && z === 0) continue
          list.push({ x, y, z, key: `${x}${y}${z}` })
        }
      }
    }
    return list
  }, [])

  const size = STEP * 2 + CUBIE

  return (
    <group position={[0, size / 2, 0]}>
      {cubies.map((c) => (
        <Cubie key={c.key} x={c.x} y={c.y} z={c.z} />
      ))}
    </group>
  )
}

type Props = {
  position?: [number, number, number]
  rotation?: [number, number, number]
  /** When false, renders only the mesh (e.g. parented under a hand). */
  interactive?: boolean
}

/** Rubik's cube — on the desk or held; click opens the playable overlay. */
export function RubiksCube({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  interactive = true,
}: Props) {
  const size = STEP * 2 + CUBIE
  const hit = Math.max(0.14, size + 0.06)

  if (!interactive) {
    return (
      <group position={position} rotation={rotation}>
        <CubeBody />
      </group>
    )
  }

  return (
    <group position={position} rotation={rotation}>
      <Hotspot
        id="cube"
        label="Cube"
        hitSize={[hit, hit, hit]}
        hitCenter={[0, size / 2, 0]}
        glowSize={[hit * 1.05, hit * 1.05]}
        glowOffset={[0, 0.002, 0]}
      >
        <CubeBody />
      </Hotspot>
    </group>
  )
}
