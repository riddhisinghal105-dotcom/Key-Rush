import type { Player, Progress } from '../api/socket'

type Props = {
  players: Player[]
  myId: string
  myChars: number
  myWpm: number
  progress: Record<string, Progress>
}

const FULL_BAR_CHARS = 500 // about 100 WPM over 60 seconds

export default function RaceBars({ players, myId, myChars, myWpm, progress }: Props) {
  return (
    <div className="racebars">
      {players.map((p) => {
        const isMe = p.id === myId
        const chars = isMe ? myChars : progress[p.id]?.chars ?? 0
        const wpm = isMe ? myWpm : progress[p.id]?.wpm ?? 0
        const pct = Math.min(100, (chars / FULL_BAR_CHARS) * 100)
        return (
          <div key={p.id} className="racebar-row">
            <span className="racebar-name">
              {p.name}
              {isMe && ' (you)'}
            </span>
            <div className="racebar-track">
              <div className={`racebar-fill ${isMe ? 'me' : ''}`} style={{ width: `${pct}%` }} />
            </div>
            <span className="racebar-wpm">{wpm}</span>
          </div>
        )
      })}
    </div>
  )
}