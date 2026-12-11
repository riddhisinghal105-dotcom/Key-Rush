export type LeaderboardRow = {
  rank: number
  username: string
  wpm: number
}

export async function getLeaderboard(): Promise<LeaderboardRow[]> {
  const res = await fetch('http://localhost:4000/api/leaderboard')
  if (!res.ok) throw new Error('Could not load leaderboard')
  return res.json()
}