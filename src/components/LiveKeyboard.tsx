import type { Keystroke } from '../engine/typingEngine'

type Props = {
  last: Keystroke | null // the most recent log entry
  pressId: number // changes on every keypress
}

const ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm']

export default function LiveKeyboard({ last, pressId }: Props) {
  const pressedKey = last && last.kind === 'type' ? last.char.toLowerCase() : null
  const result = last?.correct ? 'ok' : 'bad'

  function renderKey(k: string, extra = '') {
    return (
      <div key={k} className={`lkey ${extra}`}>
        {k === ' ' ? 'space' : k}
        {pressedKey === k && <span key={pressId} className={`lkey-flash ${result}`} />}
      </div>
    )
  }

  return (
    <div className="lkeyboard">
      {ROWS.map((row) => (
        <div key={row} className="heatmap-row">
          {row.split('').map((k) => renderKey(k))}
        </div>
      ))}
      <div className="heatmap-row">{renderKey(' ', 'lkey-space')}</div>
    </div>
  )
}