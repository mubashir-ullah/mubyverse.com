const base = import.meta.env.BASE_URL

export type Track = {
  id: string
  title: string
  artist: string
  /** File under public/audio/ */
  src: string
  /** Square cover under public/audio/covers/ — gradient fallback if missing. */
  cover: string
}

function audioFile(name: string) {
  // encodeURI keeps commas and & intact. Fully encoding those makes Vite miss the file.
  return `${base}audio/${encodeURI(name)}`
}

/** Cassette order. Alfaaz X Khowar plays first. */
export const PLAYLIST: Track[] = [
  {
    id: 'alfaaz-x-khowar',
    title: 'Alfaaz X Khowar',
    artist: 'Alfaaz',
    src: audioFile('Alfaaz X Khowar.wav'),
    cover: `${base}audio/covers/alfaaz-x-khowar.jpg`,
  },
  {
    id: 'kamalo-jawab',
    title: 'Kamalo Jawab',
    artist: 'Qashqarian Band × Zara Madani',
    src: audioFile('Kamalo Jawab - Qashqarian Band x Zara Madani (Official Music Video).mp3'),
    cover: `${base}audio/covers/kamalo-jawab.jpg`,
  },
  {
    id: 'yarman-hameen',
    title: 'Yarman Hameen',
    artist: 'Baba Siyaro',
    src: audioFile('YARMAN HAMEEN -Lyrics BABA SIYARO.mp3'),
    cover: `${base}audio/covers/yarman-hameen.jpg`,
  },
  {
    id: 'eastside',
    title: 'Eastside',
    artist: 'Benny Blanco, Halsey & Khalid',
    src: audioFile('Eastside.mp3'),
    cover: `${base}audio/covers/eastside.jpg`,
  },
  {
    id: 'awa-ki-ta-laliman-jan',
    title: 'Awa Ki Ta Laliman Jan',
    artist: 'Yarman Hameen',
    src: audioFile('Awa Ki Ta Laliman Jan _ Yarman Hameen _ Khowar Old Folk Song (320kbps).mp3'),
    cover: `${base}audio/covers/awa-ki-ta-laliman-jan.jpg`,
  },
  {
    id: 'kos-ki-andreni',
    title: 'Kos Ki Andreni Oshoy Ishqo Maraz',
    artist: 'Ansar Elahi',
    src: audioFile('Kos Ki Andreni Oshoy Ishqo Maraz Khowar Old Song by Ansar Elahi.mp3'),
    cover: `${base}audio/covers/kos-ki-andreni.jpg`,
  },
  {
    id: 'aru-had-a-ma',
    title: 'Aru Had a Ma Xano Nas',
    artist: 'Khowar',
    src: audioFile('Aru had a ma xano nas best song.mp3'),
    cover: `${base}audio/covers/aru-had-a-ma.jpg`,
  },
  {
    id: 'dreamlight',
    title: 'Dreamlight',
    artist: 'Brain.fm',
    src: audioFile('1. Dreamlight -Focus ⚡ Brain.fm.mp3'),
    cover: `${base}audio/covers/dreamlight.jpg`,
  },
  {
    id: 'groove',
    title: 'Groove',
    artist: 'Brain.fm',
    src: audioFile('2. Groove _ Brain.fm-Focus, Relax & Sleep.mp3'),
    cover: `${base}audio/covers/groove.jpg`,
  },
  {
    id: 'focus-sprint',
    title: 'Focus Sprint',
    artist: 'Brain.fm',
    src: audioFile('3. Focus Sprint _  Brain.fm.mp3'),
    cover: `${base}audio/covers/focus-sprint.jpg`,
  },
  {
    id: 'deep-work',
    title: 'Deep Work',
    artist: 'Brain.fm',
    src: audioFile('4. Deep Work ⚡  Brain.fm.mp3'),
    cover: `${base}audio/covers/deep-work.jpg`,
  },
  {
    id: 'binaural-beats',
    title: 'Binaural Beats',
    artist: 'Brain.fm',
    src: audioFile('5. Binaural Beats.mp3'),
    cover: `${base}audio/covers/binaural-beats.jpg`,
  },
  {
    id: 'grooves',
    title: 'Grooves',
    artist: 'Brain.fm',
    src: audioFile('6. Grooves Focus Brain.fm.mp3'),
    cover: `${base}audio/covers/grooves.jpg`,
  },
  {
    id: 'lofi-focus',
    title: 'LoFi Focus',
    artist: 'Brain.fm',
    src: audioFile('7. LoFi Focus Music by  Brain.fm.mp3'),
    cover: `${base}audio/covers/lofi-focus.jpg`,
  },
  {
    id: 'quantum-focus',
    title: 'Quantum Focus',
    artist: 'Brain.fm',
    src: audioFile('8. Quantum Focus - Increase Focus  Binaural Beats.mp3'),
    cover: `${base}audio/covers/quantum-focus.jpg`,
  },
  {
    id: 'productivity',
    title: 'Productivity',
    artist: 'Brain.fm',
    src: audioFile('9. Productivity  Focus Music by Brain FM.m4a'),
    cover: `${base}audio/covers/productivity.jpg`,
  },
  {
    id: 'happiness-frequency',
    title: 'Happiness Frequency',
    artist: 'Brain.fm',
    src: audioFile('10. Happiness Frequency_ Serotonin, Dopamine, Endorphin Release Music, Binaural Beats Meditation Music.mp3'),
    cover: `${base}audio/covers/happiness-frequency.jpg`,
  },
]
