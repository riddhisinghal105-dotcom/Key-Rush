import { describe, it, expect } from 'vitest'
import { calculateKeyStats } from './keyStats'
import type { Keystroke } from './typingEngine'

describe('calculateKeyStats', () => {
  it('computes error rate and average time per expected key', () => {
    const log: Keystroke[] = [
      { kind: 'type', char: 'a', expected: 'a', correct: true, time: 0 },
      { kind: 'type', char: 'x', expected: 'b', correct: false, time: 300 },
      { kind: 'type', char: 'b', expected: 'b', correct: true, time: 500 },
    ]

    const stats = calculateKeyStats(log)
    const a = stats.find((s) => s.key === 'a')
    const b = stats.find((s) => s.key === 'b')

    expect(a).toEqual({ key: 'a', count: 1, errorRate: 0, avgTime: 0 })
    expect(b).toEqual({ key: 'b', count: 2, errorRate: 0.5, avgTime: 250 })
  })
})