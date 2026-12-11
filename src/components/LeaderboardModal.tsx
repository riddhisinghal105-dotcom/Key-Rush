import { useState, useEffect } from 'react'
import { getLeaderboard, type LeaderboardRow, type Board } from '../api/leaderboard'

export default function LeaderboardModal({ onClose }: { onClose: () => void }) {
  const [board, setBoard] = useState<Board>('alltime')
  const [rows, setRows] = useState<LeaderboardRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true)
    setError('')
    getLeaderboard(board)
      .then(setRows)
      .catch((e) => setError((e as Error).message))
      .finally(() => setLoading(false))
  }, [board])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal-wide" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={onClose}>
          ✕
        </button>
        <h2 className="modal-title">LEADERBOARD</h2>

        <div className="heatmap-toggle" style={{ textAlign: 'center' }}>
          <button
            type="button"
            className={board === 'alltime' ? 'active' : ''}
            onClick={() => setBoard('alltime')}
          >
            All-time
          </button>
          <button
            type="button"
            className={board === 'daily' ? 'active' : ''}
            onClick={() => setBoard('daily')}
          >
            Today
          </button>
        </div>

        {loading && <p className="modal-switch">Loading...</p>}
        {error && <p className="modal-error">{error}</p>}
        {!loading && !error && rows.length === 0 && (
          <p className="modal-switch">No scores yet. Be the first!</p>
        )}

        {rows.length > 0 && (
          <div className="history-scroll">
            <table className="history-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Player</th>
                  <th>Best WPM</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.username}>
                    <td>{r.rank}</td>
                    <td>{r.username}</td>
                    <td>{r.wpm}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}