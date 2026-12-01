import { RoundedBox } from '@react-three/drei'
import { Computer } from './props/Computer'
import { Recorder } from './props/Recorder'
import { Resume } from './props/Resume'

const WOOD = '#573621'
const WOOD_DARK = '#3d2517'

export const TABLE_TOP = 0.74

function Legs({ w, d, h, t }: { w: number; d: number; h: number; t: number }) {
  return (
    <>
      {[-1, 1].flatMap((x) =>
        [-1, 1].map((z) => (
          <mesh key={`${x}${z}`} position={[x * (w / 2), h / 2, z * (d / 2)]} castShadow receiveShadow>
            <boxGeometry args={[t, h, t]} />
            <meshStandardMaterial color={WOOD_DARK} roughness={0.7} />
          </mesh>
        )),
      )}
    </>
  )
}

export function Table() {
  return (
    <group position={[0.22, 0, -0.56]}>
      <RoundedBox args={[1.32, 0.045, 0.68]} radius={0.01} position={[0, TABLE_TOP - 0.0225, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={WOOD} roughness={0.6} />
      </RoundedBox>
      {/* Apron */}
      {[-1, 1].map((s) => (
        <mesh key={`a${s}`} position={[0, TABLE_TOP - 0.09, s * 0.29]} castShadow>
          <boxGeometry args={[1.18, 0.09, 0.025]} />
          <meshStandardMaterial color={WOOD_DARK} roughness={0.7} />
        </mesh>
      ))}
      <Legs w={1.19} d={0.56} h={TABLE_TOP - 0.045} t={0.055} />
    </group>
  )
}

export function Stool() {
  return (
    <group position={[-0.2, 0, 0.09]}>
      <RoundedBox args={[0.52, 0.055, 0.36]} radius={0.012} position={[0, 0.34, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={WOOD} roughness={0.6} />
      </RoundedBox>
      <Legs w={0.43} d={0.27} h={0.31} t={0.045} />
      {[-1, 1].map((s) => (
        <mesh key={`x${s}`} position={[0, 0.14, s * 0.135]} castShadow>
          <boxGeometry args={[0.43, 0.025, 0.022]} />
          <meshStandardMaterial color={WOOD_DARK} />
        </mesh>
      ))}
      {[-1, 1].map((s) => (
        <mesh key={`z${s}`} position={[s * 0.215, 0.18, 0]} castShadow>
          <boxGeometry args={[0.022, 0.025, 0.27]} />
          <meshStandardMaterial color={WOOD_DARK} />
        </mesh>
      ))}
    </group>
  )
}

export function Desk() {
  return (
    <>
      <Table />
      <Stool />
      <Computer position={[0.5, TABLE_TOP, -0.6]} />
      <Resume position={[0.07, TABLE_TOP, -0.53]} />
      <Recorder position={[-0.25, TABLE_TOP, -0.71]} />
    </>
  )
}
