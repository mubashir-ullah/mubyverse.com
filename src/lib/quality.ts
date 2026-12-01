export type Tier = 'high' | 'medium' | 'low'

export interface Quality {
  tier: Tier
  /** Blades per square metre in the inner and outer grass rings. */
  grassNear: number
  grassFar: number
  maxDpr: number
  msaa: number
  shadowSize: number
  shadows: boolean
  postprocessing: boolean
  dof: boolean
}

const PRESETS: Record<Tier, Omit<Quality, 'tier'>> = {
  high: {
    grassNear: 200,
    grassFar: 36,
    maxDpr: 1.5,
    msaa: 2,
    shadowSize: 1536,
    shadows: true,
    postprocessing: true,
    dof: true,
  },
  medium: {
    grassNear: 110,
    grassFar: 18,
    maxDpr: 1.25,
    msaa: 0,
    shadowSize: 1024,
    shadows: true,
    postprocessing: true,
    dof: false,
  },
  low: {
    grassNear: 48,
    grassFar: 8,
    maxDpr: 1,
    msaa: 0,
    shadowSize: 512,
    shadows: false,
    postprocessing: false,
    dof: false,
  },
}

/** A first guess from device hints. Append ?quality=low|medium|high to override. */
export function detectQuality(): Quality {
  const forced = new URLSearchParams(location.search).get('quality')
  let tier: Tier
  if (forced === 'high' || forced === 'medium' || forced === 'low') {
    tier = forced
  } else {
    const cores = navigator.hardwareConcurrency ?? 4
    const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8
    const touch = window.matchMedia('(pointer: coarse)').matches
    const portrait = window.matchMedia('(orientation: portrait)').matches
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
    if (saveData || memory <= 2 || cores <= 2) tier = 'low'
    else if (touch || portrait || memory <= 4 || cores <= 4) tier = 'medium'
    else tier = 'high'
  }
  return { tier, ...PRESETS[tier] }
}

export function canUseWebGL() {
  if (new URLSearchParams(location.search).get('fallback') === '1') return false
  try {
    const canvas = document.createElement('canvas')
    return !!(canvas.getContext('webgl2') || canvas.getContext('webgl'))
  } catch {
    return false
  }
}
