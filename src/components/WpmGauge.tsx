interface WpmGaugeProps {
  wpm: number
  max?: number
}

function WpmGauge({ wpm, max = 120 }: WpmGaugeProps) {
  const ratio = Math.min(wpm / max, 1)
  const arc = 'M 20 100 A 80 80 0 0 1 180 100'

  return (
    <div className="gauge">
      <svg viewBox="0 0 200 120" className="gauge-svg">
        <defs>
          <linearGradient id="gauge-gradient" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#00f0ff" />
            <stop offset="55%" stopColor="#ff2e97" />
            <stop offset="100%" stopColor="#f5e642" />
          </linearGradient>
        </defs>

        <path d={arc} pathLength={100} className="gauge-track" />
        <path
          d={arc}
          pathLength={100}
          className="gauge-fill"
          style={{
            strokeDashoffset: 100 - ratio * 100,
            opacity: ratio === 0 ? 0 : 1,
          }}
        />

        <text x="100" y="90" textAnchor="middle" className="gauge-value">
          {Math.round(wpm)}
        </text>
        <text x="100" y="112" textAnchor="middle" className="gauge-unit">
          WPM
        </text>
      </svg>
    </div>
  )
}

export default WpmGauge