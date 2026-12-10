import { validateRun, type Keystroke } from './validateRun.js'

function makeLog(n: number, gapMs: number): Keystroke[] {
  return Array.from({ length: n }, (_, i) => ({
    kind: 'type' as const,
    char: 'a',
    expected: 'a',
    correct: true,
    time: i * gapMs,
  }))
}

// 10 correct chars over 1000ms = 120 WPM
console.log('honest   :', validateRun({ wpm: 120, accuracy: 100, durationMs: 1000, keystrokes: makeLog(10, 100) }))
console.log('cheater  :', validateRun({ wpm: 200, accuracy: 100, durationMs: 1000, keystrokes: makeLog(10, 100) }))
console.log('pasted   :', validateRun({ wpm: 120, accuracy: 100, durationMs: 1000, keystrokes: makeLog(10, 0) }))
console.log('empty log:', validateRun({ wpm: 120, accuracy: 100, durationMs: 1000, keystrokes: [] }))