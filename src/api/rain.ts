import { API_URL } from './config'
import { getToken } from './auth'

export type RainRow = { rank: number; username: string; score: number }

export async function submitRainScore(score: number, durationMs: number) {
  const token = getToken()
  if (!token) return null
  const res = await fetch(`${API_URL}/api/rain`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ score, durationMs }),
  })
  if (!res.ok) throw new Error('Could not save score')
  return res.json()
}

export async function getRainBoard(): Promise<RainRow[]> {
  const res = await fetch(`${API_URL}/api/rain`)
  if (!res.ok) throw new Error('Could not load board')
  return res.json()
}