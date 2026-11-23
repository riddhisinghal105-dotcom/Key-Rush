export function calculateAccuracy(target: string, typed: string): number {
  if (typed.length === 0) {
    return 100
  }

  let correct = 0
  for (let i = 0; i < typed.length; i++) {
    if (typed[i] === target[i]) {
      correct++
    }
  }

  return Math.round((correct / typed.length) * 100)
}
export function calculateWpm(charCount: number, seconds: number): number {
  if (seconds <= 0) {
    return 0
  }
  const words = charCount / 5
  return Math.round(words / (seconds / 60))
}
export function calculateCombo(target: string, typed: string): number {
  let combo = 0
  for (let i = typed.length - 1; i >= 0; i--) {
    if (typed[i] !== target[i]) {
      break
    }
    combo++
  }
  return combo
}
export function calculateLiveWpm(
  target: string,
  typed: string,
  seconds: number
): number {
  if (seconds < 1 || typed.length === 0) {
    return 0
  }

  let correct = 0
  for (let i = 0; i < typed.length; i++) {
    if (typed[i] === target[i]) {
      correct++
    }
  }

  return calculateWpm(correct, seconds)
}
export function getRank(wpm: number): string {
  if (wpm >= 100) return 'Legend'
  if (wpm >= 75) return 'Netrunner'
  if (wpm >= 50) return 'Hacker'
  if (wpm >= 30) return 'Operator'
  return 'Rookie'
}