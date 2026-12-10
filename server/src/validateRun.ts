export interface Keystroke {
  kind: 'type' | 'delete'
  char: string
  expected: string
  correct: boolean
  time: number // ms since the first key
}

export interface RunClaim {
  wpm: number
  accuracy: number
  durationMs: number
  keystrokes: Keystroke[]
}

export type ValidationResult =
  | { ok: true; wpm: number; accuracy: number }
  | { ok: false; reason: string }

const MAX_DURATION_MS = 61_000
const MAX_WPM = 300
const MIN_GAP_MS = 5 // two typed keys closer than this = paste or bot
const WPM_TOLERANCE = 2
const ACC_TOLERANCE = 1

export function validateRun(claim: RunClaim): ValidationResult {
  const { keystrokes, durationMs } = claim

  if (!Array.isArray(keystrokes) || keystrokes.length === 0) {
    return { ok: false, reason: 'No keystrokes' }
  }
  if (!(durationMs >= 1000) || durationMs > MAX_DURATION_MS) {
    return { ok: false, reason: 'Invalid duration' }
  }

  // 1) timestamps must go forward and not be superhuman
  let prev = -1
  let prevWasType = false
  for (const k of keystrokes) {
    if (typeof k.time !== 'number' || k.time < prev) {
      return { ok: false, reason: 'Timestamps out of order' }
    }
    if (k.kind === 'type' && prevWasType && k.time - prev < MIN_GAP_MS) {
      return { ok: false, reason: 'Keys typed too fast' }
    }
    prev = k.time
    prevWasType = k.kind === 'type'
  }
  if (prev > durationMs + 500) {
    return { ok: false, reason: 'Keystrokes outside run duration' }
  }

  // 2) rebuild what ended up on screen: type pushes, delete pops
  const stack: boolean[] = [] // true = that char is correct
  let typedCount = 0
  let correctTyped = 0
  for (const k of keystrokes) {
    if (k.kind === 'type') {
      stack.push(k.correct)
      typedCount++
      if (k.correct) correctTyped++
    } else {
      stack.pop()
    }
  }
  const correctChars = stack.filter(Boolean).length

  // 3) recompute the numbers the same way the client does
  const wpm = Math.round(correctChars / 5 / (durationMs / 60_000))
  const accuracy = typedCount === 0 ? 100 : Math.round((correctTyped / typedCount) * 100)

  if (wpm > MAX_WPM) return { ok: false, reason: 'WPM not humanly possible' }
  if (Math.abs(wpm - claim.wpm) > WPM_TOLERANCE) {
    return { ok: false, reason: `WPM mismatch (claimed ${claim.wpm}, computed ${wpm})` }
  }
  if (Math.abs(accuracy - claim.accuracy) > ACC_TOLERANCE) {
    return { ok: false, reason: 'Accuracy mismatch' }
  }

  // the server's numbers are the ones we will save
  return { ok: true, wpm, accuracy }
}