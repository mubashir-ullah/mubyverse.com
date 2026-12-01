import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  BufferGeometry,
  DoubleSide,
  Float32BufferAttribute,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  ShaderMaterial,
  Sphere,
  Vector3,
} from 'three'
import { GRASS_COMMON, grassUniforms } from './grassShader'
import { terrainHeight } from './terrain'
import type { Quality } from '../lib/quality'

const vertex = /* glsl */ `
  attribute vec4 aOffset;  // x, y, z, rotation
  attribute vec3 aShape;   // width, height, random
  uniform float uTime;
  uniform vec2 uWind;      // strength, unused
  varying vec3 vColor;
  ${GRASS_COMMON}
  void main() {
    float tip = position.y;
    float s = sin(aOffset.w), c = cos(aOffset.w);
    vec3 p = vec3(position.x * aShape.x * c, position.y * aShape.y, position.x * aShape.x * s);
    // Natural lean, then a slow gust travelling across the field.
    vec2 lean = vec2(-s, c) * (aShape.z - 0.5) * 0.55;
    float gust = noise(aOffset.xz * 0.16 - vec2(uTime * 0.42, uTime * 0.17));
    float flutter = sin(uTime * 1.7 + aOffset.x * 1.3 + aOffset.z * 0.9 + aShape.z * 6.28);
    vec2 sway = vec2(1.0, 0.35) * ((gust - 0.35) * 0.75 + flutter * 0.1) * uWind.x;
    p.xz += (lean + sway) * tip * tip * aShape.y;
    p += aOffset.xyz;

    vec2 w = aOffset.xz;
    vec3 base = grassColor(w);
    float shade = mix(0.76, 1.3, tip) * (0.84 + aShape.z * 0.32);
    vec3 col = base * shade + uDry * tip * tip * step(0.82, aShape.z) * 0.3;
    col *= 1.0 + (gust - 0.5) * 0.16 * tip;
    vColor = haze(col, w) * deskShadow(w);
    gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
  }
`

const fragment = /* glsl */ `
  varying vec3 vColor;
  void main() {
    gl_FragColor = vec4(vColor, 1.0);
    #include <colorspace_fragment>
  }
`

function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const CHUNK = 7
const INNER = 11
const OUTER = 30

/** Instanced blades, split into square chunks so off-screen ones are culled. */
function buildChunks(quality: Quality) {
  const random = seeded(7)
  const chunks: InstancedBufferGeometry[] = []

  const blade = new BufferGeometry()
  blade.setAttribute(
    'position',
    new Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, -0.32, 0.55, 0, 0.32, 0.55, 0, 0, 1, 0], 3),
  )
  blade.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4])

  for (let cx = -OUTER; cx < OUTER; cx += CHUNK) {
    for (let cz = -OUTER; cz < OUTER; cz += CHUNK) {
      const offsets: number[] = []
      const shapes: number[] = []
      const count = Math.round(CHUNK * CHUNK * quality.grassNear)
      for (let i = 0; i < count; i++) {
        const x = cx + random() * CHUNK
        const z = cz + random() * CHUNK
        const r = Math.hypot(x, z)
        // Smooth thinning from the dense ring to the sparse one, then to nothing.
        const blend = Math.min(1, Math.max(0, (r - INNER + 3) / 6))
        const edge = Math.min(1, Math.max(0, (OUTER - r) / 8))
        const density = (quality.grassNear * (1 - blend) + quality.grassFar * blend) * edge
        if (random() * quality.grassNear >= density) continue
        // Fewer blades are made wider so coverage stays even.
        const fill = Math.min(2.2, Math.sqrt(240 / quality.grassNear))
        const width = (0.016 + random() * 0.012) * fill * (1 + blend * 0.7)
        const tuft = random() > 0.97 ? 1.5 : 1
        const height = (0.05 + random() * 0.075) * tuft * (0.55 + 0.45 * edge)
        offsets.push(x, terrainHeight(x, z) - 0.005, z, random() * Math.PI)
        shapes.push(width, height, random())
      }
      const n = shapes.length / 3
      if (!n) continue
      const g = new InstancedBufferGeometry()
      g.index = blade.index
      g.setAttribute('position', blade.attributes.position)
      g.setAttribute('aOffset', new InstancedBufferAttribute(new Float32Array(offsets), 4))
      g.setAttribute('aShape', new InstancedBufferAttribute(new Float32Array(shapes), 3))
      g.instanceCount = n
      const midX = cx + CHUNK / 2
      const midZ = cz + CHUNK / 2
      g.boundingSphere = new Sphere(new Vector3(midX, terrainHeight(midX, midZ), midZ), CHUNK * 1.3)
      chunks.push(g)
    }
  }
  return chunks
}

export function Grass({ quality, reducedMotion }: { quality: Quality; reducedMotion: boolean }) {
  const chunks = useMemo(() => buildChunks(quality), [quality])
  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: fragment,
        uniforms: grassUniforms(),
        side: DoubleSide,
      }),
    [],
  )

  useEffect(() => () => chunks.forEach((g) => g.dispose()), [chunks])
  useEffect(() => () => material.dispose(), [material])

  useFrame((_, delta) => {
    material.uniforms.uWind.value.x = reducedMotion ? 0.12 : 1
    material.uniforms.uTime.value += Math.min(delta, 0.05) * (reducedMotion ? 0.2 : 1)
  })

  return (
    <>
      {chunks.map((g, i) => (
        <mesh key={i} geometry={g} material={material} />
      ))}
    </>
  )
}
