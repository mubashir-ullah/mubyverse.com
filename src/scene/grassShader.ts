import { Color, Vector2 } from 'three'

/** Shared by the ground and the blades so they read as one surface. */
export const GRASS_COMMON = /* glsl */ `
  uniform vec3 uDeep;
  uniform vec3 uMid;
  uniform vec3 uLight;
  uniform vec3 uDry;
  uniform vec3 uHaze;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x),
               mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }

  vec3 grassColor(vec2 w) {
    // Broad patches, then long horizontal streaks like uneven mowing.
    float patches = noise(w * 0.11) * 0.65 + noise(w * 0.34 + 7.0) * 0.35;
    float streak = noise(vec2(w.x * 0.22, w.y * 0.9)) * 0.6 + noise(vec2(w.x * 0.7, w.y * 2.3)) * 0.4;
    vec3 c = mix(uDeep, uMid, smoothstep(0.1, 0.78, patches) * 0.8 + 0.2);
    c = mix(c, uLight, smoothstep(0.46, 0.9, streak) * 0.46);
    c = mix(c, uDry, smoothstep(0.62, 0.9, noise(w * 0.8 + 31.0)) * 0.16);
    // A low band of evening light across the desk.
    c *= 1.0 + 0.13 * exp(-pow((w.y - 0.6) / 3.2, 2.0));
    // The foreground falls slightly into shade.
    c *= 1.0 - 0.18 * smoothstep(3.0, 11.0, w.y);
    return c;
  }

  // Soft contact shadows. The low sun comes from the left, so they lean right.
  float blob(vec2 w, vec2 centre, vec2 radius) {
    return 1.0 - smoothstep(0.25, 1.0, length((w - centre) / radius));
  }
  float deskShadow(vec2 w) {
    float wide = blob(w, vec2(0.6, -0.45), vec2(1.7, 0.85)) * 0.4;
    float table = blob(w, vec2(0.22, -0.55), vec2(0.88, 0.52)) * 0.34;
    float stool = blob(w, vec2(-0.18, 0.08), vec2(0.46, 0.36)) * 0.34;
    return 1.0 - min(0.68, wide + table + stool);
  }

  vec3 haze(vec3 c, vec2 w) {
    float far = smoothstep(18.0, 80.0, -w.y);
    c = mix(c, c * 1.12 + vec3(0.006, 0.008, 0.004), far);
    // Thin warm edge where the slope meets the sky.
    return mix(c, uHaze, smoothstep(68.0, 76.0, -w.y) * 0.55);
  }
`

export function grassUniforms() {
  return {
    uDeep: { value: new Color('#35522a') },
    uMid: { value: new Color('#4a6934') },
    uLight: { value: new Color('#6b8545') },
    uDry: { value: new Color('#7d7c45') },
    uHaze: { value: new Color('#a39468') },
    uTime: { value: 0 },
    uWind: { value: new Vector2(1, 1) },
  }
}
