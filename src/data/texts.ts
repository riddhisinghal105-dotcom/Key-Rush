export const texts: string[] = [
  'The quick brown fox jumps over the lazy dog.',
  'Practice makes progress, so keep your fingers moving.',
  'Neon lights flicker above the rainy midnight street.',
  'A small step each day builds a very strong habit.',
  'The server checks every score before it counts.',
  'Debugging is just solving a puzzle you wrote yourself.',
  'Fast hands are built slowly, one clean word at a time.',
  'Rain taps the window while the code finally compiles.',
  'Every great project begins with a single working file.',
  'Keep your eyes on the text and trust your fingers.',
]

export function getRandomText(exclude?: string): string {
  const options = texts.filter((t) => t !== exclude)
  const index = Math.floor(Math.random() * options.length)
  return options[index]
}