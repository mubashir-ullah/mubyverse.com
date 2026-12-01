import { create } from 'zustand'
import { PLAYLIST } from '../config/playlist'

interface AudioState {
  index: number
  playing: boolean
  currentTime: number
  duration: number
  /** 1 = normal, >1 while fast-forward is held. */
  rate: number
  /** Slider level, 0–1. Kept when muted so unmute can restore it. */
  volume: number
  muted: boolean
  error: string | null
  play: () => void
  pause: () => void
  toggle: () => void
  next: () => void
  prev: () => void
  seek: (time: number) => void
  fastForward: (active: boolean) => void
  /** Skip ahead a chunk (tap fast). */
  skipAhead: (seconds?: number) => void
  setVolume: (volume: number) => void
  toggleMute: () => void
  setProgress: (currentTime: number, duration: number) => void
  setError: (message: string | null) => void
}

let audio: HTMLAudioElement | null = null

function applyLevel() {
  const el = getAudio()
  const { volume, muted } = useAudio.getState()
  el.volume = muted ? 0 : volume
}

function getAudio() {
  if (!audio) {
    audio = new Audio()
    audio.preload = 'metadata'
    audio.volume = 1
    audio.addEventListener('timeupdate', () => {
      useAudio.setState({ currentTime: audio!.currentTime, duration: audio!.duration || 0 })
    })
    audio.addEventListener('ended', () => {
      useAudio.getState().next()
    })
    audio.addEventListener('error', () => {
      useAudio.setState({
        playing: false,
        error: 'Add the track file under public/audio to hear it.',
      })
    })
  }
  return audio
}

async function loadAndPlay(index: number, shouldPlay: boolean) {
  const track = PLAYLIST[index]
  if (!track) return
  const el = getAudio()
  const nextUrl = new URL(track.src, location.href).href
  if (el.src !== nextUrl) {
    el.src = track.src
    el.load()
  }
  el.playbackRate = useAudio.getState().rate
  applyLevel()
  if (!shouldPlay) {
    el.pause()
    useAudio.setState({ index, playing: false, error: null, currentTime: 0 })
    return
  }
  try {
    await el.play()
    useAudio.setState({ index, playing: true, error: null })
  } catch {
    useAudio.setState({
      index,
      playing: false,
      error: 'Press play again after adding audio files, or check browser autoplay settings.',
    })
  }
}

export const useAudio = create<AudioState>((set, get) => ({
  index: 0,
  playing: false,
  currentTime: 0,
  duration: 0,
  rate: 1,
  volume: 1,
  muted: false,
  error: null,
  play: () => {
    void loadAndPlay(get().index, true)
  },
  pause: () => {
    getAudio().pause()
    set({ playing: false, rate: 1 })
    getAudio().playbackRate = 1
  },
  toggle: () => {
    if (get().playing) get().pause()
    else get().play()
  },
  next: () => {
    const next = (get().index + 1) % PLAYLIST.length
    void loadAndPlay(next, true)
  },
  prev: () => {
    const el = getAudio()
    if (el.currentTime > 3) {
      el.currentTime = 0
      set({ currentTime: 0 })
      return
    }
    const prev = (get().index - 1 + PLAYLIST.length) % PLAYLIST.length
    void loadAndPlay(prev, true)
  },
  seek: (time) => {
    const el = getAudio()
    const duration = el.duration || get().duration
    if (!Number.isFinite(duration) || duration <= 0) return
    el.currentTime = Math.min(duration, Math.max(0, time))
    set({ currentTime: el.currentTime })
  },
  fastForward: (active) => {
    const el = getAudio()
    const rate = active ? 2 : 1
    el.playbackRate = rate
    set({ rate })
    if (active && !get().playing) void loadAndPlay(get().index, true)
  },
  setVolume: (volume) => {
    const next = Math.min(1, Math.max(0, volume))
    set({ volume: next, muted: next === 0 })
    applyLevel()
  },
  toggleMute: () => {
    const { muted, volume } = get()
    if (muted || volume === 0) {
      const restored = volume === 0 ? 1 : volume
      set({ muted: false, volume: restored })
    } else {
      set({ muted: true })
    }
    applyLevel()
  },
  skipAhead: (seconds = 10) => {
    const el = getAudio()
    const duration = el.duration || get().duration
    if (!Number.isFinite(duration) || duration <= 0) {
      // No metadata yet — nudge state anyway after play attempt
      void loadAndPlay(get().index, true)
      return
    }
    el.currentTime = Math.min(duration, el.currentTime + seconds)
    set({ currentTime: el.currentTime })
  },
  setProgress: (currentTime, duration) => set({ currentTime, duration }),
  setError: (message) => set({ error: message }),
}))

export function currentTrack() {
  return PLAYLIST[useAudio.getState().index] ?? PLAYLIST[0]
}
