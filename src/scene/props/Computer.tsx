import { RoundedBox } from '@react-three/drei'
import { useLayoutEffect, useMemo, useRef } from 'react'
import { InstancedMesh, Object3D, PlaneGeometry } from 'three'
import { Hotspot } from './Hotspot'
import { ComputerScreen } from './ComputerScreen'

const BEIGE = '#cdbf98'
const BEIGE_DARK = '#a89b78'

function Keys() {
  const ref = useRef<InstancedMesh>(null)
  const rows = 4
  const cols = 13
  useLayoutEffect(() => {
    const o = new Object3D()
    let i = 0
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        o.position.set((c - (cols - 1) / 2) * 0.0305 + (r % 2) * 0.006, 0, (r - (rows - 1) / 2) * 0.031)
        o.updateMatrix()
        ref.current!.setMatrixAt(i++, o.matrix)
      }
    }
    ref.current!.instanceMatrix.needsUpdate = true
  }, [])
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, rows * cols]} position={[0, 0.048, 0]} castShadow>
      <boxGeometry args={[0.025, 0.014, 0.025]} />
      <meshStandardMaterial color="#ddd2b0" roughness={0.75} />
    </instancedMesh>
  )
}

/** Classic beige ball mouse, right of the keyboard. */
function Mouse() {
  return (
    <group position={[0.32, 0, 0.2]} rotation={[0, -0.35, 0]}>
      {/* Body */}
      <mesh position={[0, 0.018, 0]} castShadow receiveShadow>
        <sphereGeometry args={[0.038, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
        <meshStandardMaterial color={BEIGE} roughness={0.68} />
      </mesh>
      <mesh position={[0, 0.006, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.038, 0.04, 0.012, 16]} />
        <meshStandardMaterial color={BEIGE} roughness={0.7} />
      </mesh>
      {/* Button seam */}
      <mesh position={[0, 0.034, 0.002]} rotation={[0.15, 0, 0]}>
        <boxGeometry args={[0.002, 0.004, 0.048]} />
        <meshStandardMaterial color={BEIGE_DARK} roughness={0.8} />
      </mesh>
      {/* Cord toward the chassis */}
      <mesh position={[-0.01, 0.01, -0.055]} rotation={[0.08, 0.4, 0.15]}>
        <cylinderGeometry args={[0.003, 0.003, 0.09, 6]} />
        <meshStandardMaterial color="#3a3428" roughness={0.85} />
      </mesh>
    </group>
  )
}

/** A slightly domed plane, like CRT glass. */
function useScreenGeometry() {
  return useMemo(() => {
    const g = new PlaneGeometry(0.33, 0.245, 16, 12)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) / 0.165
      const v = p.getY(i) / 0.1225
      p.setZ(i, 0.012 * (1 - u * u) * (1 - v * v))
    }
    g.computeVertexNormals()
    return g
  }, [])
}

export function Computer(props: { position: [number, number, number] }) {
  const screen = useScreenGeometry()
  return (
    <group position={props.position}>
      <Hotspot
        id="computer"
        label="Computer"
        hitSize={[0.72, 0.52, 0.58]}
        hitCenter={[0.06, 0.26, 0.02]}
        glowSize={[0.68, 0.5]}
        glowOffset={[0.04, 0.003, 0.04]}
      >
        {/* Monitor and desktop base */}
        <group position={[0, 0, -0.12]} rotation={[0, -0.08, 0]}>
          <RoundedBox args={[0.47, 0.085, 0.33]} radius={0.012} position={[0, 0.0425, 0]} castShadow receiveShadow>
            <meshStandardMaterial color={BEIGE_DARK} roughness={0.7} />
          </RoundedBox>
          <RoundedBox args={[0.46, 0.4, 0.2]} radius={0.025} position={[0, 0.29, 0.055]} castShadow receiveShadow>
            <meshStandardMaterial color={BEIGE} roughness={0.65} />
          </RoundedBox>
          <RoundedBox args={[0.35, 0.3, 0.17]} radius={0.03} position={[0, 0.29, -0.1]} castShadow>
            <meshStandardMaterial color={BEIGE_DARK} roughness={0.75} />
          </RoundedBox>
          <mesh position={[0, 0.315, 0.1565]}>
            <planeGeometry args={[0.365, 0.275]} />
            <meshStandardMaterial color="#454336" roughness={0.9} />
          </mesh>
          <ComputerScreen geometry={screen} />
          {/* Floppy slot and power light */}
          <mesh position={[0.1, 0.132, 0.157]}>
            <boxGeometry args={[0.13, 0.012, 0.004]} />
            <meshStandardMaterial color="#2d2a20" />
          </mesh>
          <mesh position={[-0.17, 0.132, 0.157]}>
            <boxGeometry args={[0.014, 0.008, 0.004]} />
            <meshBasicMaterial color="#9fb56a" />
          </mesh>
        </group>
        {/* Keyboard */}
        <group position={[-0.01, 0, 0.17]}>
          <RoundedBox args={[0.45, 0.044, 0.16]} radius={0.01} position={[0, 0.022, 0]} castShadow receiveShadow>
            <meshStandardMaterial color={BEIGE} roughness={0.7} />
          </RoundedBox>
          <Keys />
        </group>
        <Mouse />
      </Hotspot>
    </group>
  )
}
