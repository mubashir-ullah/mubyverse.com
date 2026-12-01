import { useMemo } from 'react'
import { BackSide, Color } from 'three'

const vertex = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const fragment = /* glsl */ `
  uniform vec3 uLow;
  uniform vec3 uHigh;
  varying vec3 vDir;
  void main() {
    float h = normalize(vDir).y;
    vec3 c = mix(uLow, uHigh, smoothstep(0.06, 0.34, h));
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
  }
`

export function Sky() {
  const uniforms = useMemo(
    () => ({ uLow: { value: new Color('#d3c9b0') }, uHigh: { value: new Color('#b4ae9a') } }),
    [],
  )
  return (
    <mesh>
      <sphereGeometry args={[400, 32, 16]} />
      <shaderMaterial vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} side={BackSide} depthWrite={false} />
    </mesh>
  )
}
