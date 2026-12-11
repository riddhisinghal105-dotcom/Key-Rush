import { API_URL } from './config'

export type LeaderboardRow = {
  rank: number
  username: string
  wpm: number
}

export type Board = 'alltime' | 'daily'

export async function getLeaderboard(board: Board = 'alltime'): Promise<LeaderboardRow[]> {
  const res = await fetch(`${API_URL}/api/leaderboard?board=${board}`)
  if (!res.ok) throw new Error('Could not load leaderboard')
  return res.json()
}