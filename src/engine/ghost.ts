type Entry = { kind: string; time: number }

// how many characters the ghost had typed at a given time
export function ghostChars(log: Entry[], elapsedMs: number): number {
  let chars = 0
  for (const k of log) {
    if (k.time > elapsedMs) break
    chars += k.kind === 'type' ? 1 : -1
  }
  return Math.max(0, chars)
}