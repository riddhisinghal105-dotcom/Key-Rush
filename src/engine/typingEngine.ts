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