/**
 * The desk sits on a flat patch inside a shallow bowl. The long slope ahead
 * of the man (-Z) makes the high horizon. Gentler rises behind and to the
 * sides keep a grass horizon when the camera arcs round in Phase 2.
 */
function rise(distance: number, start: number, end: number, height: number) {
  if (distance <= start) return 0
  const t = (distance - start) / (end - start)
  // Past the crest the ground falls away, which gives a clean skyline.
  return t <= 1 ? height * Math.pow(t, 1.5) : Math.max(0, height - (distance - end) * 0.3)
}

export function terrainHeight(x: number, z: number) {
  const front = rise(-z, 7, 75, 13.2)
  const back = rise(z, 30, 90, 11)
  const sides = rise(Math.abs(x), 38, 85, 11)
  return Math.pow(front ** 4 + back ** 4 + sides ** 4, 0.25)
}
