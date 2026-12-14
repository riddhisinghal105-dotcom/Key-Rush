import { describe, it, expect } from 'vitest'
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

describe('validateRun', () => {
  it('accepts an honest run and returns server-computed numbers', () => {
    const r = validateRun({ wpm: 120, accuracy: 100, durationMs: 1000, keystrokes: makeLog(10, 100) })
    expect(r).toEqual({ ok: true, wpm: 120, accuracy: 100 })
  })

  it('rejects an inflated WPM claim', () => {
    const r = validateRun({ wpm: 200, accuracy: 100, durationMs: 1000, keystrokes: makeLog(10, 100) })
    expect(r.ok).toBe(false)
  })

  it('rejects keys typed impossibly fast (paste or bot)', () => {
    const r = validateRun({ wpm: 120, accuracy: 100, durationMs: 1000, keystrokes: makeLog(10, 0) })
    expect(r).toEqual({ ok: false, reason: 'Keys typed too fast' })
  })

  it('rejects an empty log', () => {
    const r = validateRun({ wpm: 120, accuracy: 100, durationMs: 1000, keystrokes: [] })
    expect(r).toEqual({ ok: false, reason: 'No keystrokes' })
  })

  it('rejects timestamps that go backwards', () => {
    const log = makeLog(3, 100)
    log[2].time = 10
    const r = validateRun({ wpm: 36, accuracy: 100, durationMs: 1000, keystrokes: log })
    expect(r).toEqual({ ok: false, reason: 'Timestamps out of order' })
  })

  it('rejects a duration over the limit', () => {
    const r = validateRun({ wpm: 10, accuracy: 100, durationMs: 90_000, keystrokes: makeLog(5, 100) })
    expect(r).toEqual({ ok: false, reason: 'Invalid duration' })
  })

  it('counts a deleted character as removed', () => {
    const log: Keystroke[] = [
      ...makeLog(10, 100),
      { kind: 'delete', char: '', expected: '', correct: true, time: 1000 },
    ]
    // 9 correct chars left on screen over 1000ms = 108 WPM
    const r = validateRun({ wpm: 108, accuracy: 100, durationMs: 1000, keystrokes: log })
    expect(r).toEqual({ ok: true, wpm: 108, accuracy: 100 })
  })
})