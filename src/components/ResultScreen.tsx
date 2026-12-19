import { useEffect, useState } from 'react'
import { getRank } from '../engine/typingEngine'
import type { KeyStat } from '../engine/keyStats'
import { useCountUp } from '../hooks/useCountUp'
import KeyboardHeatmap from './KeyboardHeatmap'

interface ResultScreenProps {
  wpm: number
  accuracy: number
  seconds: number
  bestCombo: number
  keyStats: KeyStat[]
  onRestart: () => void
}

function ResultScreen({
  wpm,
  accuracy,
  seconds,
  bestCombo,
  keyStats,
  onRestart,
}: ResultScreenProps) {
  const shownWpm = useCountUp(wpm)
  const shownAccuracy = useCountUp(accuracy)
  const rank = getRank(wpm)

  // ignore clicks for 1.5s so late keystrokes can't dismiss the result
  const [locked, setLocked] = useState(true)
  useEffect(() => {
    const id = window.setTimeout(() => setLocked(false), 1500)
    return () => clearTimeout(id)
  }, [])

  return (
    <div className="result-backdrop">
      <div
        className="result-card"
        role="dialog"
        aria-modal="true"
        aria-label="Run complete"
      >
        <div className="result-tag">Run complete</div>
        <div className="result-rank">{rank}</div>
        <div className="result-wpm">{shownWpm}</div>
        <div className="result-unit">WPM</div>

        <div className="hud">
          <div className="stat">
            <div className="stat-label">Accuracy</div>
            <div className="stat-value pink">{shownAccuracy}%</div>
          </div>
          <div className="stat">
            <div className="stat-label">Time</div>
            <div className="stat-value">{seconds.toFixed(1)}s</div>
          </div>
          <div className="stat">
            <div className="stat-label">Best combo</div>
            <div className="stat-value yellow">x{bestCombo}</div>
          </div>
        </div>

        <KeyboardHeatmap stats={keyStats} />

        <button
          className="btn result-btn"
          disabled={locked}
          onClick={onRestart}
        >
          {locked ? 'Take a breath...' : 'Try again'}
        </button>
      </div>
    </div>
  )
}

export default ResultScreen