import { useMemo } from 'react'
import { DepthOfField, EffectComposer } from '@react-three/postprocessing'
import { BlendFunction, Effect } from 'postprocessing'
import { Uniform } from 'three'
import { isFocusStage, useStore } from '../store/useStore'

/** One pass for the whole film look: faded blacks, muted colour, vignette, grain. */
const fragment = /* glsl */ `
  uniform float uAnimate;
  float rnd(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * 0.1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }
  void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
    // Grade in display space, then return to linear for the composer.
    vec3 c = pow(max(inputColor.rgb, 0.0), vec3(1.0 / 2.2));
    float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
    c = mix(vec3(luma), c, 0.9);
    c = c * 0.955 + vec3(0.026, 0.022, 0.014);
    c *= mix(vec3(0.97, 0.995, 0.97), vec3(1.025, 1.0, 0.955), smoothstep(0.2, 0.8, luma));

    vec2 d = (uv - 0.5) * vec2(0.9, 1.0);
    c *= 1.0 - smoothstep(0.28, 0.82, length(d)) * 0.3;

    // About 1.5 px grain at 18 frames per second.
    float frame = floor(time * 18.0) * uAnimate;
    vec2 cell = floor(gl_FragCoord.xy / 1.5);
    float grain = rnd(cell + mod(frame, 97.0) * 17.0) + rnd(cell * 1.7 + mod(frame, 89.0) * 29.0) - 1.0;
    c += grain * 0.052 * (1.0 - luma * 0.45);

    outputColor = vec4(pow(clamp(c, 0.0, 1.0), vec3(2.2)), inputColor.a);
  }
`

class FilmEffect extends Effect {
  constructor(animate: boolean) {
    super('FilmEffect', fragment, {
      blendFunction: BlendFunction.NORMAL,
      uniforms: new Map([['uAnimate', new Uniform(animate ? 1 : 0)]]),
    })
  }
}

export function Effects({
  msaa,
  reducedMotion,
  enableDof,
}: {
  msaa: number
  reducedMotion: boolean
  enableDof: boolean
}) {
  const film = useMemo(() => new FilmEffect(!reducedMotion), [reducedMotion])
  const progress = useStore((s) => s.scrollProgress)
  const stage = useStore((s) => s.stage)
  const inStory = stage === 'intro' || stage === 'idle'
  const focused = isFocusStage(stage)
  const bokeh =
    enableDof && !reducedMotion
      ? focused
        ? 1.6
        : inStory
          ? 0.2 + progress * 2.4
          : 0
      : 0

  return (
    <EffectComposer multisampling={msaa}>
      {bokeh > 0.05 && (
        <DepthOfField focusDistance={0.012} focalLength={0.018} bokehScale={bokeh} height={480} />
      )}
      <primitive object={film} />
    </EffectComposer>
  )
}
