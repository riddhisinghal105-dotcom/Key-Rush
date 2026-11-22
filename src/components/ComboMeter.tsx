interface ComboMeterProps {
  combo: number
  best: number
}

function ComboMeter({ combo, best }: ComboMeterProps) {
  let tier = 'tier-1'
  if (combo >= 20) {
    tier = 'tier-3'
  } else if (combo >= 10) {
    tier = 'tier-2'
  }

  const fill = Math.min(combo, 30) / 30

  return (
    <div className="combo">
      <div className="combo-header">
        <span className="combo-label">Combo</span>
        <span className={`combo-count ${tier}`}>x{combo}</span>
        <span className="combo-best">Best x{best}</span>
      </div>
      <div className="combo-track">
        <div
          className={`combo-fill ${tier}`}
          style={{ transform: `scaleX(${fill})` }}
        ></div>
      </div>
    </div>
  )
}

export default ComboMeter