/** Face indices: U R F D L B */
export type Face = 0 | 1 | 2 | 3 | 4 | 5

export const FACE = { U: 0, R: 1, F: 2, D: 3, L: 4, B: 5 } as const

/** Classic sticker colours matching a physical cube. */
export const FACE_COLORS = [
  '#f5f5f5', // U white
  '#c62828', // R red
  '#2e7d32', // F green
  '#f9a825', // D yellow
  '#ef6c00', // L orange
  '#1565c0', // B blue
] as const

export type Move =
  | 'U'
  | "U'"
  | 'U2'
  | 'R'
  | "R'"
  | 'R2'
  | 'F'
  | "F'"
  | 'F2'
  | 'D'
  | "D'"
  | 'D2'
  | 'L'
  | "L'"
  | 'L2'
  | 'B'
  | "B'"
  | 'B2'
  | 'M'
  | "M'"
  | 'M2'
  | 'E'
  | "E'"
  | 'E2'
  | 'S'
  | "S'"
  | 'S2'

/** 54 stickers, 9 per face in row-major order (0..8). */
export type CubeState = Face[]

export type Axis = 'x' | 'y' | 'z'
export type Layer = -1 | 0 | 1

export function solvedCube(): CubeState {
  const s: Face[] = []
  for (let f = 0; f < 6; f++) for (let i = 0; i < 9; i++) s.push(f as Face)
  return s
}

export function isSolved(state: CubeState): boolean {
  for (let f = 0; f < 6; f++) {
    const c = state[f * 9]
    for (let i = 1; i < 9; i++) if (state[f * 9 + i] !== c) return false
  }
  return true
}

/**
 * Sticker slot on a face for a cubie at integer coords in {-1,0,1}.
 * Coords: +x R, +y U, +z F.
 */
export function faceletIndex(face: Face, x: number, y: number, z: number): number {
  switch (face) {
    case FACE.U:
      return (z + 1) * 3 + (x + 1)
    case FACE.D:
      return (1 - z) * 3 + (x + 1)
    case FACE.F:
      return (1 - y) * 3 + (x + 1)
    case FACE.B:
      return (1 - y) * 3 + (1 - x)
    case FACE.R:
      return (1 - y) * 3 + (1 - z)
    case FACE.L:
      return (1 - y) * 3 + (z + 1)
    default:
      return 4
  }
}

/** Colour indices for the stickers present on cubie (x,y,z). */
export function cubieColors(state: CubeState, x: number, y: number, z: number) {
  const out: { face: Face; color: Face }[] = []
  if (y === 1) out.push({ face: FACE.U, color: state[FACE.U * 9 + faceletIndex(FACE.U, x, y, z)] })
  if (x === 1) out.push({ face: FACE.R, color: state[FACE.R * 9 + faceletIndex(FACE.R, x, y, z)] })
  if (z === 1) out.push({ face: FACE.F, color: state[FACE.F * 9 + faceletIndex(FACE.F, x, y, z)] })
  if (y === -1) out.push({ face: FACE.D, color: state[FACE.D * 9 + faceletIndex(FACE.D, x, y, z)] })
  if (x === -1) out.push({ face: FACE.L, color: state[FACE.L * 9 + faceletIndex(FACE.L, x, y, z)] })
  if (z === -1) out.push({ face: FACE.B, color: state[FACE.B * 9 + faceletIndex(FACE.B, x, y, z)] })
  return out
}

function rotateFaceCW(state: CubeState, face: Face) {
  const o = face * 9
  const a = state.slice(o, o + 9)
  const map = [6, 3, 0, 7, 4, 1, 8, 5, 2]
  for (let i = 0; i < 9; i++) state[o + i] = a[map[i]]
}

/** Cycle a ← d ← c ← b ← a (each array is parallel sticker indices). */
function cycle4(state: CubeState, a: number[], b: number[], c: number[], d: number[]) {
  const tmp = a.map((i) => state[i])
  for (let i = 0; i < a.length; i++) state[a[i]] = state[d[i]]
  for (let i = 0; i < a.length; i++) state[d[i]] = state[c[i]]
  for (let i = 0; i < a.length; i++) state[c[i]] = state[b[i]]
  for (let i = 0; i < a.length; i++) state[b[i]] = tmp[i]
}

function applyQuarter(state: CubeState, faceChar: string) {
  if (faceChar === 'U' || faceChar === 'R' || faceChar === 'F' || faceChar === 'D' || faceChar === 'L' || faceChar === 'B') {
    rotateFaceCW(state, FACE[faceChar as keyof typeof FACE])
  }

  if (faceChar === 'U') {
    cycle4(
      state,
      [FACE.F * 9 + 0, FACE.F * 9 + 1, FACE.F * 9 + 2],
      [FACE.R * 9 + 0, FACE.R * 9 + 1, FACE.R * 9 + 2],
      [FACE.B * 9 + 0, FACE.B * 9 + 1, FACE.B * 9 + 2],
      [FACE.L * 9 + 0, FACE.L * 9 + 1, FACE.L * 9 + 2],
    )
  } else if (faceChar === 'D') {
    cycle4(
      state,
      [FACE.F * 9 + 6, FACE.F * 9 + 7, FACE.F * 9 + 8],
      [FACE.L * 9 + 6, FACE.L * 9 + 7, FACE.L * 9 + 8],
      [FACE.B * 9 + 6, FACE.B * 9 + 7, FACE.B * 9 + 8],
      [FACE.R * 9 + 6, FACE.R * 9 + 7, FACE.R * 9 + 8],
    )
  } else if (faceChar === 'R') {
    cycle4(
      state,
      [FACE.U * 9 + 2, FACE.U * 9 + 5, FACE.U * 9 + 8],
      [FACE.F * 9 + 2, FACE.F * 9 + 5, FACE.F * 9 + 8],
      [FACE.D * 9 + 2, FACE.D * 9 + 5, FACE.D * 9 + 8],
      [FACE.B * 9 + 6, FACE.B * 9 + 3, FACE.B * 9 + 0],
    )
  } else if (faceChar === 'L') {
    cycle4(
      state,
      [FACE.U * 9 + 0, FACE.U * 9 + 3, FACE.U * 9 + 6],
      [FACE.F * 9 + 0, FACE.F * 9 + 3, FACE.F * 9 + 6],
      [FACE.D * 9 + 0, FACE.D * 9 + 3, FACE.D * 9 + 6],
      [FACE.B * 9 + 8, FACE.B * 9 + 5, FACE.B * 9 + 2],
    )
  } else if (faceChar === 'F') {
    cycle4(
      state,
      [FACE.U * 9 + 6, FACE.U * 9 + 7, FACE.U * 9 + 8],
      [FACE.R * 9 + 0, FACE.R * 9 + 3, FACE.R * 9 + 6],
      [FACE.D * 9 + 2, FACE.D * 9 + 1, FACE.D * 9 + 0],
      [FACE.L * 9 + 8, FACE.L * 9 + 5, FACE.L * 9 + 2],
    )
  } else if (faceChar === 'B') {
    cycle4(
      state,
      [FACE.U * 9 + 0, FACE.U * 9 + 1, FACE.U * 9 + 2],
      [FACE.L * 9 + 0, FACE.L * 9 + 3, FACE.L * 9 + 6],
      [FACE.D * 9 + 6, FACE.D * 9 + 7, FACE.D * 9 + 8],
      [FACE.R * 9 + 8, FACE.R * 9 + 5, FACE.R * 9 + 2],
    )
  } else if (faceChar === 'M') {
    // Same direction as L.
    cycle4(
      state,
      [FACE.U * 9 + 1, FACE.U * 9 + 4, FACE.U * 9 + 7],
      [FACE.F * 9 + 1, FACE.F * 9 + 4, FACE.F * 9 + 7],
      [FACE.D * 9 + 1, FACE.D * 9 + 4, FACE.D * 9 + 7],
      [FACE.B * 9 + 7, FACE.B * 9 + 4, FACE.B * 9 + 1],
    )
  } else if (faceChar === 'E') {
    // Same direction as D.
    cycle4(
      state,
      [FACE.F * 9 + 3, FACE.F * 9 + 4, FACE.F * 9 + 5],
      [FACE.L * 9 + 3, FACE.L * 9 + 4, FACE.L * 9 + 5],
      [FACE.B * 9 + 3, FACE.B * 9 + 4, FACE.B * 9 + 5],
      [FACE.R * 9 + 3, FACE.R * 9 + 4, FACE.R * 9 + 5],
    )
  } else if (faceChar === 'S') {
    // Same direction as F.
    cycle4(
      state,
      [FACE.U * 9 + 3, FACE.U * 9 + 4, FACE.U * 9 + 5],
      [FACE.R * 9 + 1, FACE.R * 9 + 4, FACE.R * 9 + 7],
      [FACE.D * 9 + 5, FACE.D * 9 + 4, FACE.D * 9 + 3],
      [FACE.L * 9 + 7, FACE.L * 9 + 4, FACE.L * 9 + 1],
    )
  }
}

/** Apply a single face / slice turn. */
export function applyMove(state: CubeState, move: Move): CubeState {
  const next = state.slice() as CubeState
  const faceChar = move[0]
  const times = move.endsWith('2') ? 2 : move.endsWith("'") ? 3 : 1
  for (let t = 0; t < times; t++) applyQuarter(next, faceChar)
  return next
}

export function applyMoves(state: CubeState, moves: Move[]): CubeState {
  return moves.reduce((s, m) => applyMove(s, m), state)
}

const ALL_MOVES: Move[] = [
  'U',
  "U'",
  'U2',
  'R',
  "R'",
  'R2',
  'F',
  "F'",
  'F2',
  'D',
  "D'",
  'D2',
  'L',
  "L'",
  'L2',
  'B',
  "B'",
  'B2',
]

/** Random scramble that avoids consecutive turns on the same face. */
export function scrambleCube(length = 20): { state: CubeState; moves: Move[] } {
  const moves: Move[] = []
  let lastFace = ''
  for (let i = 0; i < length; i++) {
    let m: Move
    do {
      m = ALL_MOVES[(Math.random() * ALL_MOVES.length) | 0]
    } while (m[0] === lastFace)
    moves.push(m)
    lastFace = m[0]
  }
  return { state: applyMoves(solvedCube(), moves), moves }
}

/**
 * Map a layer spin to a move.
 * `signedQuarters` is +1 for a right-hand 90° around +axis (Three.js), -1 the other way.
 */
export function moveFromLayer(axis: Axis, layer: Layer, signedQuarters: 1 | -1): Move {
  // Matched to Three.js RH rotations on +x/+y/+z with +x=R, +y=U, +z=F.
  if (axis === 'y') {
    if (layer === 1) return signedQuarters > 0 ? "U'" : 'U'
    if (layer === -1) return signedQuarters > 0 ? "D'" : 'D'
    return signedQuarters > 0 ? "E'" : 'E'
  }
  if (axis === 'x') {
    if (layer === 1) return signedQuarters > 0 ? "R'" : 'R'
    if (layer === -1) return signedQuarters > 0 ? 'L' : "L'"
    return signedQuarters > 0 ? 'M' : "M'"
  }
  // z
  if (layer === 1) return signedQuarters > 0 ? "F'" : 'F'
  if (layer === -1) return signedQuarters > 0 ? 'B' : "B'"
  return signedQuarters > 0 ? "S'" : 'S'
}

/** Axis vector for Three.js layer rotation. */
export function axisVector(axis: Axis): [number, number, number] {
  if (axis === 'x') return [1, 0, 0]
  if (axis === 'y') return [0, 1, 0]
  return [0, 0, 1]
}
