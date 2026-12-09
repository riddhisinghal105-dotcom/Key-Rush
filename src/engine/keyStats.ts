import type { Keystroke } from './typingEngine'

export interface KeyStat {
  key: string
  count: number // how many times this key was needed
  errorRate: number // 0 to 1 (0.25 = 25% of presses were wrong)
  avgTime: number // average ms since the previous keystroke
}

export function calculateKeyStats(log: Keystroke[]): KeyStat[] {
  const totals = new Map<
    string,
    { count: number; errors: number; timeSum: number; timeCount: number }
  >()

  for (let i = 0; i < log.length; i++) {
    const k = log[i]
    if (k.kind !== 'type' || k.expected === '') continue

    const key = k.expected.toLowerCase()
    const entry = totals.get(key) ?? { count: 0, errors: 0, timeSum: 0, timeCount: 0 }

    entry.count++
    if (!k.correct) entry.errors++
    if (i > 0) {
      entry.timeSum += k.time - log[i - 1].time
      entry.timeCount++
    }

    totals.set(key, entry)
  }

  return Array.from(totals, ([key, e]) => ({
    key,
    count: e.count,
    errorRate: e.errors / e.count,
    avgTime: e.timeCount === 0 ? 0 : e.timeSum / e.timeCount,
  }))
}