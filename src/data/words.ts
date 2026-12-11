const WORDS = [
  'time', 'people', 'water', 'light', 'world', 'house', 'night', 'river', 'music', 'dream',
  'green', 'story', 'mountain', 'window', 'garden', 'planet', 'silver', 'thunder', 'bridge', 'ocean',
  'market', 'engine', 'pocket', 'rocket', 'forest', 'castle', 'shadow', 'summer', 'winter', 'coffee',
  'paper', 'pencil', 'screen', 'signal', 'button', 'travel', 'simple', 'bright', 'quick', 'happy',
  'change', 'follow', 'create', 'listen', 'repeat', 'finish', 'launch', 'search', 'gather', 'select',
  'about', 'above', 'after', 'again', 'along', 'among', 'begin', 'black', 'blue', 'bring',
  'build', 'carry', 'catch', 'clean', 'clear', 'close', 'cloud', 'color', 'count', 'cover',
  'cross', 'drive', 'early', 'earth', 'every', 'field', 'first', 'floor', 'focus', 'force',
  'found', 'fresh', 'front', 'giant', 'glass', 'grand', 'great', 'group', 'heart', 'heavy',
  'horse', 'human', 'index', 'juice', 'keep', 'knife', 'large', 'learn', 'level', 'lucky',
]

export function generateWords(count = 250): string {
  const out: string[] = []
  let prev = ''
  while (out.length < count) {
    const w = WORDS[Math.floor(Math.random() * WORDS.length)]
    if (w !== prev) {
      out.push(w)
      prev = w
    }
  }
  return out.join(' ')
}
// turns a string like "2026-12-11" into a number
function hashString(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

// small seeded random generator: same seed gives the same sequence
function mulberry32(seed: number): () => number {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function todayKey(): string {
  return new Date().toISOString().slice(0, 10)
}

export function generateDailyWords(count = 250): string {
  const rand = mulberry32(hashString(todayKey()))
  const out: string[] = []
  let prev = ''
  while (out.length < count) {
    const w = WORDS[Math.floor(rand() * WORDS.length)]
    if (w !== prev) {
      out.push(w)
      prev = w
    }
  }
  return out.join(' ')
}

// same as generateDailyWords, but the seed comes from the server
export function generateSeededWords(seed: string, count = 250): string {
  const rand = mulberry32(hashString(seed))
  const out: string[] = []
  let prev = ''
  while (out.length < count) {
    const w = WORDS[Math.floor(rand() * WORDS.length)]
    if (w !== prev) {
      out.push(w)
      prev = w
    }
  }
  return out.join(' ')
}