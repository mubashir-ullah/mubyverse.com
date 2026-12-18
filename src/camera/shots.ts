export interface Pose {
  px: number
  py: number
  pz: number
  tx: number
  ty: number
  tz: number
  /** Vertical field of view in degrees. */
  fov: number
}

/** Half-width in metres that must stay visible around the desk. */
const MIN_HALF_WIDTH = 1.15
const DISTANCE = 21

/** Approximate seated head centre for look-at targets. */
const HEAD = { x: -0.2, y: 1.3, z: 0.02 }

/** 0 on landscape, 1 on tall phones. */
function portraitFactor(aspect: number) {
  if (aspect >= 1) return 0
  return Math.min(1, (1 - aspect) / 0.45)
}

/**
 * The opening frame, matched to the reference: man seen from behind,
 * horizon about 12% from the top, feet about 78% down.
 */
export function wideShot(aspect: number): Pose {
  const p = portraitFactor(aspect)
  // Tall screens crop the sides, so step back a little instead of moving in.
  const distance = DISTANCE + p * 4
  const base = 25 + p * 10
  const needed = (2 * Math.atan(MIN_HALF_WIDTH / (distance * Math.max(aspect, 0.45))) * 180) / Math.PI
  return {
    px: 0.14,
    py: 4.2 + p * 0.9,
    pz: distance,
    tx: 0.14,
    ty: 2.65,
    tz: 0,
    fov: Math.max(base, needed),
  }
}

/** Glide forward past the right shoulder toward the desk. */
export function passShot(aspect: number): Pose {
  const p = portraitFactor(aspect)
  return {
    px: 1.65 - p * 0.35,
    py: 1.55 + p * 0.3,
    pz: 2.2 + p * 1,
    tx: 0.15,
    ty: 1.05,
    tz: -0.55,
    fov: 34 + p * 10,
  }
}

/** Cross over the table — desk fills the frame, then we leave it behind. */
export function overDeskShot(aspect: number): Pose {
  const p = portraitFactor(aspect)
  return {
    px: 0.95 - p * 0.2,
    py: 1.7 + p * 0.25,
    pz: -1.55 - p * 0.75,
    tx: 0.05,
    ty: 1.05,
    tz: -0.15,
    fov: 36 + p * 10,
  }
}

/** Pull farther into the field in front of the desk before turning back. */
export function farFrontShot(aspect: number): Pose {
  const p = portraitFactor(aspect)
  return {
    px: 0.35,
    py: 1.55 + p * 0.25,
    pz: -5.2 - p * 1.9,
    tx: HEAD.x,
    ty: HEAD.y - 0.05,
    tz: HEAD.z,
    fov: 34 + p * 12,
  }
}

/**
 * Idle: person faces the camera, CRT back is visible, cassette + papers
 * sit clearly on the desk for clicking.
 */
export function faceShot(aspect: number): Pose {
  const p = portraitFactor(aspect)
  return {
    px: 0.22,
    py: 1.48 + p * 0.45,
    pz: -2.85 - p * 2.2,
    tx: HEAD.x + 0.05,
    ty: 1.05 + p * 0.08,
    tz: -0.15,
    fov: 38 + p * 16,
  }
}

function smoothstep(t: number) {
  const x = Math.min(1, Math.max(0, t))
  return x * x * (3 - 2 * x)
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t
}

export function lerpPose(a: Pose, b: Pose, t: number): Pose {
  const k = smoothstep(t)
  return {
    px: lerp(a.px, b.px, k),
    py: lerp(a.py, b.py, k),
    pz: lerp(a.pz, b.pz, k),
    tx: lerp(a.tx, b.tx, k),
    ty: lerp(a.ty, b.ty, k),
    tz: lerp(a.tz, b.tz, k),
    fov: lerp(a.fov, b.fov, k),
  }
}

type Key = { at: number; pose: Pose }

/** Map scroll progress 0..1 onto the pass-the-desk cinematic path. */
export function poseAt(progress: number, aspect: number): Pose {
  const p = Math.min(1, Math.max(0, progress))
  const keys: Key[] = [
    { at: 0, pose: wideShot(aspect) },
    { at: 0.28, pose: passShot(aspect) },
    { at: 0.52, pose: overDeskShot(aspect) },
    { at: 0.78, pose: farFrontShot(aspect) },
    { at: 1, pose: faceShot(aspect) },
  ]

  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i]
    const b = keys[i + 1]
    if (p <= b.at) {
      const t = (p - a.at) / (b.at - a.at)
      return lerpPose(a.pose, b.pose, t)
    }
  }
  return faceShot(aspect)
}

/** Dock square-on to the CRT so Still-OS sits in the glass with chassis visible. */
export function computerShot(aspect: number): Pose {
  const p = portraitFactor(aspect)
  // Screen world centre ≈ (0.487, 1.055, -0.562); face normal ≈ (-0.08, 0, 1).
  // Tall phones have a narrow horizontal view, so step back until the whole CRT fits.
  return {
    px: 0.41 - p * 0.08,
    py: 1.02 + p * 0.06,
    pz: 0.32 + p * 1.05,
    tx: 0.487,
    ty: 1.04,
    tz: -0.562,
    fov: 24 + p * 8,
  }
}

export function resumeShot(aspect: number): Pose {
  const p = portraitFactor(aspect)
  return {
    px: 0.12,
    py: 1.35 + p * 0.15,
    pz: -1.55 - p * 0.55,
    tx: 0.08,
    ty: 0.78,
    tz: -0.53,
    fov: 36 + p * 10,
  }
}

export function recorderShot(aspect: number): Pose {
  const p = portraitFactor(aspect)
  return {
    px: -0.28,
    py: 1.05 + p * 0.12,
    pz: -1.45 - p * 0.45,
    tx: -0.25,
    ty: 0.86,
    tz: -0.71,
    fov: 32 + p * 10,
  }
}

/** Close on the Rubik's cube held in the seated character's hands. */
export function cubeShot(aspect: number): Pose {
  const p = portraitFactor(aspect)
  return {
    px: -0.05,
    py: 1.05 + p * 0.18,
    pz: -1.15 - p * 0.85,
    tx: -0.12,
    ty: 0.8,
    tz: -0.18,
    fov: 30 + p * 14,
  }
}

/** Live portrait. On a tall phone the about card fills the bottom, so the face sits above it. */
export function portraitShot(aspect: number): Pose {
  const p = portraitFactor(aspect)
  return {
    px: HEAD.x - 0.06,
    py: HEAD.y - p * 0.05,
    pz: -1.5 - p * 0.7,
    tx: HEAD.x,
    ty: HEAD.y - p * 0.42,
    tz: HEAD.z,
    fov: 27 + p * 5,
  }
}

export function focusShot(
  mode: 'computer' | 'resume' | 'recorder' | 'portrait' | 'cube',
  aspect: number,
): Pose {
  if (mode === 'computer') return computerShot(aspect)
  if (mode === 'resume') return resumeShot(aspect)
  if (mode === 'recorder') return recorderShot(aspect)
  if (mode === 'cube') return cubeShot(aspect)
  return portraitShot(aspect)
}
