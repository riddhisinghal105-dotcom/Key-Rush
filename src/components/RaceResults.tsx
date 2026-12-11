import { useEffect } from 'react'
import type { RaceResult } from '../api/socket'

type Props = {
  results: RaceResult[]
  myId: string
  onClose: () => void
}

export default function RaceResults({ results, myId, onClose }: Props) {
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
        <h2 className="modal-title">RACE RESULTS</h2>
        <table className="history-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Player</th>
              <th>WPM</th>
              <th>Acc</th>
            </tr>
          </thead>
          <tbody>
            {results.map((r, i) => (
              <tr key={r.id}>
                <td>{i + 1}</td>
                <td>
                  {r.name}
                  {r.id === myId && ' (you)'}
                </td>
                <td>{r.wpm}</td>
                <td>{r.accuracy}%</td>
              </tr>
            ))}
          </tbody>
        </table>
        <button className="btn" onClick={onClose}>
          Back to lobby
        </button>
      </div>
    </div>
  )
}