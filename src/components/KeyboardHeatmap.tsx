import { useState } from 'react'
import type { KeyStat } from '../engine/keyStats'

type Props = {
  stats: KeyStat[]
}

const ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm']

type Metric = 'errors' | 'speed'

export default function KeyboardHeatmap({ stats }: Props) {
  const [metric, setMetric] = useState<Metric>('errors')

  const byKey = new Map(stats.map((s) => [s.key, s]))
  const maxTime = Math.max(1, ...stats.map((s) => s.avgTime))

  // returns 0 (good) to 1 (bad), or null if the key was never needed
  function heat(key: string): number | null {
    const s = byKey.get(key)
    if (!s) return null
    return metric === 'errors' ? s.errorRate : s.avgTime / maxTime
  }

  function renderKey(key: string, extraClass = '') {
    const h = heat(key)
    const style =
      h === null
        ? undefined
        : { '--heat': h.toFixed(2) } as React.CSSProperties
    const label = key === ' ' ? 'space' : key
    return (
      <div
        key={key}
        className={`hkey ${h === null ? 'hkey-empty' : ''} ${extraClass}`}
        style={style}
      >
        {label}
      </div>
    )
  }

  return (
    <div className="heatmap">
      <div className="heatmap-header">
        <span className="heatmap-title">KEY HEATMAP</span>
        <div className="heatmap-toggle">
          <button
            type="button"
            className={metric === 'errors' ? 'active' : ''}
            onClick={() => setMetric('errors')}
          >
            Errors
          </button>
          <button
            type="button"
            className={metric === 'speed' ? 'active' : ''}
            onClick={() => setMetric('speed')}
          >
            Speed
          </button>
        </div>
      </div>

      {ROWS.map((row) => (
        <div key={row} className="heatmap-row">
          {row.split('').map((k) => renderKey(k))}
        </div>
      ))}
      <div className="heatmap-row">{renderKey(' ', 'hkey-space')}</div>

            <div className="heatmap-legend">
        <span>good</span>
        <div className="heatmap-legend-bar" />
        <span>worst</span>
      </div>
    </div>
  )
}