interface StatsPanelProps {
  elapsedSeconds: number
  accuracy: number
  wpm: number | null
}

function StatsPanel({ elapsedSeconds, accuracy, wpm }: StatsPanelProps) {
  return (
    <div className="hud">
      <div className="stat">
        <div className="stat-label">Time</div>
        <div className="stat-value">{elapsedSeconds.toFixed(1)}s</div>
      </div>
      <div className="stat">
        <div className="stat-label">Accuracy</div>
        <div className="stat-value pink">{accuracy}%</div>
      </div>
      <div className="stat">
        <div className="stat-label">WPM</div>
        <div className="stat-value yellow">{wpm !== null ? wpm : '--'}</div>
      </div>
    </div>
  )
}

export default StatsPanel