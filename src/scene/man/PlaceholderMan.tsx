import { useMemo, useRef, type ReactNode } from 'react'
import { Group, LatheGeometry, Quaternion, Vector2, Vector3 } from 'three'
import { useIdle } from './useIdle'

/**
 * Stand-in until /public/models/me.glb exists. It deliberately has no face.
 * He faces -Z, towards the desk.
 */
const SHIRT = '#c9cbb4'
const TROUSERS = '#25221f'
const SKIN = '#8c6248'
const HAIR = '#1d1611'
const SHOE = '#17130f'

type V = [number, number, number]

/**
 * World-space pose for the held cube (matches the right-hand palm below).
 * Root of PlaceholderMan is at [-0.2, 0, 0.04]; torso at [0, 0.575, 0.05].
 */
export const CUBE_HOLD = {
  position: [-0.12, 0.78, -0.18] as [number, number, number],
  rotation: [0.15, -0.55, 0.25] as [number, number, number],
}

/** A tapered limb between two points, with rounded joints. */
function Limb({ from, to, r1, r2, color }: { from: V; to: V; r1: number; r2: number; color: string }) {
  const { mid, quat, length } = useMemo(() => {
    const a = new Vector3(...from)
    const b = new Vector3(...to)
    const dir = b.clone().sub(a)
    return {
      mid: a.clone().add(b).multiplyScalar(0.5),
      quat: new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), dir.clone().normalize()),
      length: dir.length(),
    }
  }, [from, to])
  return (
    <>
      <mesh position={mid} quaternion={quat} castShadow receiveShadow>
        <cylinderGeometry args={[r2, r1, length, 18, 1, true]} />
        <meshStandardMaterial color={color} roughness={0.9} />
      </mesh>
      {[
        [from, r1],
        [to, r2],
      ].map(([p, r], i) => (
        <mesh key={i} position={p as V} castShadow>
          <sphereGeometry args={[r as number, 18, 12]} />
          <meshStandardMaterial color={color} roughness={0.9} />
        </mesh>
      ))}
    </>
  )
}

export function PlaceholderMan({
  reducedMotion,
  held,
}: {
  reducedMotion: boolean
  /** Optional prop parented under the chest so it breathes with the torso. */
  held?: ReactNode
}) {
  const torso = useRef<Group>(null)
  const chest = useRef<Group>(null)
  const head = useRef<Group>(null)
  const foot = useRef<Group>(null)

  const torsoShape = useMemo(
    () =>
      new LatheGeometry(
        [
          [0, 0], [0.15, 0.005], [0.158, 0.1], [0.162, 0.2], [0.182, 0.31], [0.202, 0.4],
          [0.205, 0.46], [0.183, 0.515], [0.12, 0.553], [0.058, 0.575], [0, 0.578],
        ].map(([x, y]) => new Vector2(x, y)),
        36,
      ),
    [],
  )

  useIdle(reducedMotion, ({ breath, headYaw, headPitch, tap }) => {
    chest.current!.scale.set(1 + breath * 0.006, 1 + breath * 0.004, 1 + breath * 0.018)
    torso.current!.rotation.x = -0.07 + breath * 0.004
    head.current!.rotation.set(headPitch, headYaw, 0)
    foot.current!.rotation.x = tap * 0.32
  })

  // Right arm cradles a cube in front of the torso; left rests nearer the lap.
  const right = {
    shoulder: [0.172, 0.465, 0] as V,
    elbow: [0.26, 0.3, -0.06] as V,
    wrist: [0.1, 0.2, -0.2] as V,
    hand: [0.08, 0.195, -0.23] as V,
  }
  const left = {
    shoulder: [-0.172, 0.465, 0] as V,
    elbow: [-0.24, 0.28, -0.05] as V,
    wrist: [-0.12, 0.18, -0.2] as V,
    hand: [-0.1, 0.175, -0.23] as V,
  }

  return (
    <group position={[-0.2, 0, 0.04]}>
      {/* Hips */}
      <mesh position={[0, 0.565, 0.045]} scale={[1.14, 0.62, 0.86]} castShadow>
        <sphereGeometry args={[0.15, 24, 16]} />
        <meshStandardMaterial color={TROUSERS} roughness={0.92} />
      </mesh>

      <group ref={torso} position={[0, 0.575, 0.05]}>
        <group ref={chest}>
          <mesh geometry={torsoShape} scale={[1, 1, 0.66]} castShadow receiveShadow>
            <meshStandardMaterial color={SHIRT} roughness={0.88} />
          </mesh>

          {/* Right arm — holding */}
          <Limb from={right.shoulder} to={right.elbow} r1={0.067} r2={0.05} color={SHIRT} />
          <Limb from={right.elbow} to={right.wrist} r1={0.05} r2={0.032} color={SHIRT} />
          <mesh position={right.hand} scale={[0.9, 0.5, 1.3]} castShadow>
            <sphereGeometry args={[0.038, 16, 12]} />
            <meshStandardMaterial color={SKIN} roughness={0.8} />
          </mesh>

          {/* Left arm — supporting from the other side */}
          <Limb from={left.shoulder} to={left.elbow} r1={0.067} r2={0.05} color={SHIRT} />
          <Limb from={left.elbow} to={left.wrist} r1={0.05} r2={0.032} color={SHIRT} />
          <mesh position={left.hand} scale={[0.9, 0.5, 1.3]} castShadow>
            <sphereGeometry args={[0.038, 16, 12]} />
            <meshStandardMaterial color={SKIN} roughness={0.8} />
          </mesh>

          {/* Cube sits between the hands, breathing with the chest */}
          {held && (
            <group position={[0.08, 0.205, -0.22]} rotation={[0.2, -0.35, 0.15]}>
              {held}
            </group>
          )}
        </group>

        {/* Collar and neck */}
        <mesh position={[0, 0.568, 0]} castShadow>
          <cylinderGeometry args={[0.057, 0.07, 0.04, 24]} />
          <meshStandardMaterial color={SHIRT} roughness={0.85} />
        </mesh>
        <Limb from={[0, 0.56, 0]} to={[0, 0.65, -0.008]} r1={0.047} r2={0.044} color={SKIN} />

        <group ref={head} position={[0, 0.63, -0.005]}>
          <mesh position={[0, 0.1, -0.006]} scale={[0.9, 1.12, 0.98]} castShadow>
            <sphereGeometry args={[0.102, 32, 24]} />
            <meshStandardMaterial color={SKIN} roughness={0.82} />
          </mesh>
          <mesh position={[0, 0.112, 0.006]} rotation={[0.62, 0, 0]} scale={[0.96, 1.12, 1.05]} castShadow>
            <sphereGeometry args={[0.105, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
            <meshStandardMaterial color={HAIR} roughness={0.95} />
          </mesh>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.093, 0.083, -0.002]} scale={[0.45, 1, 0.7]}>
              <sphereGeometry args={[0.024, 12, 10]} />
              <meshStandardMaterial color={SKIN} roughness={0.82} />
            </mesh>
          ))}
        </group>
      </group>

      {/* Legs */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <Limb from={[s * 0.085, 0.565, 0.04]} to={[s * 0.135, 0.545, -0.37]} r1={0.088} r2={0.064} color={TROUSERS} />
          <Limb from={[s * 0.135, 0.545, -0.37]} to={[s * 0.152, 0.105, -0.37]} r1={0.064} r2={0.045} color={TROUSERS} />
          <group ref={s === 1 ? foot : undefined} position={[s * 0.153, 0.025, -0.34]}>
            <mesh position={[0, 0.026, -0.075]} scale={[0.82, 0.52, 1.75]} castShadow>
              <sphereGeometry args={[0.072, 20, 14]} />
              <meshStandardMaterial color={SHOE} roughness={0.55} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  )
}
