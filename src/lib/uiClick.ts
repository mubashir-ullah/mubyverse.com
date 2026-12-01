/** Short mechanical CRT / beige-PC click via Web Audio (no asset file). */

let ctx: AudioContext | null = null

function getCtx() {
  if (typeof window === 'undefined') return null
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    ctx = new AC()
  }
  return ctx
}

export function playUiClick(kind: 'soft' | 'hard' = 'soft') {
  const ac = getCtx()
  if (!ac) return
  if (ac.state === 'suspended') void ac.resume()

  const now = ac.currentTime
  const dur = kind === 'hard' ? 0.045 : 0.028

  const osc = ac.createOscillator()
  const gain = ac.createGain()
  const filter = ac.createBiquadFilter()

  osc.type = 'square'
  osc.frequency.setValueAtTime(kind === 'hard' ? 920 : 1400, now)
  osc.frequency.exponentialRampToValueAtTime(kind === 'hard' ? 180 : 420, now + dur)

  filter.type = 'bandpass'
  filter.frequency.value = kind === 'hard' ? 1100 : 1800
  filter.Q.value = 1.2

  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(kind === 'hard' ? 0.09 : 0.055, now + 0.004)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + dur)

  osc.connect(filter)
  filter.connect(gain)
  gain.connect(ac.destination)

  osc.start(now)
  osc.stop(now + dur + 0.01)
}
