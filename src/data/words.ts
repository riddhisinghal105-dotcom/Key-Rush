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