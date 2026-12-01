import { useMemo } from 'react'
import { PlaneGeometry } from 'three'
import { GRASS_COMMON, grassUniforms } from './grassShader'
import { terrainHeight } from './terrain'

const vertex = /* glsl */ `
  varying vec3 vWorld;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`

const fragment = /* glsl */ `
  varying vec3 vWorld;
  ${GRASS_COMMON}
  void main() {
    vec2 w = vWorld.xz;
    vec3 c = grassColor(w);
    // Painted blade grain. It fades out before it can shimmer.
    vec2 g = w * vec2(26.0, 9.0);
    float detail = 1.0 - smoothstep(0.35, 1.2, max(fwidth(g.x), fwidth(g.y)));
    c *= 1.0 + (noise(g) - 0.5) * 0.55 * detail;
    vec2 m = w * vec2(4.5, 2.6);
    float mid = 1.0 - smoothstep(0.4, 1.4, max(fwidth(m.x), fwidth(m.y)));
    c *= 1.0 + (noise(m + 3.0) - 0.5) * 0.24 * mid;
    c = haze(c, w) * deskShadow(w);
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
  }
`

export function Ground() {
  const geometry = useMemo(() => {
    const g = new PlaneGeometry(320, 320, 240, 240)
    g.rotateX(-Math.PI / 2)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) p.setY(i, terrainHeight(p.getX(i), p.getZ(i)))
    g.computeBoundingSphere()
    return g
  }, [])
  const uniforms = useMemo(grassUniforms, [])

  return (
    <mesh geometry={geometry}>
      <shaderMaterial vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} />
    </mesh>
  )
}
