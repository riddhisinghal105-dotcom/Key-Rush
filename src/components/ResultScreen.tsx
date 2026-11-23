import { getRank } from '../engine/typingEngine'
import { useCountUp } from '../hooks/useCountUp'

interface ResultScreenProps {
  wpm: number
  accuracy: number
  seconds: number
  bestCombo: number
  onRestart: () => void
}

function ResultScreen({
  wpm,
  accuracy,
  seconds,
  bestCombo,
  onRestart,
}: ResultScreenProps) {
  const shownWpm = useCountUp(wpm)
  const shownAccuracy = useCountUp(accuracy)
  const rank = getRank(wpm)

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

        <button className="btn result-btn" autoFocus onClick={onRestart}>
          Try again
        </button>
      </div>
    </div>
  )
}

export default ResultScreen