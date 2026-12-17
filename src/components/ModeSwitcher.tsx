export type Mode = 'normal' | 'blind' | 'survival' | 'daily' | 'code'

const MODES: Mode[] = ['normal', 'blind', 'survival', 'daily', 'code']

type Props = {
  mode: Mode
  onChange: (m: Mode) => void
}

export default function ModeSwitcher({ mode, onChange }: Props) {
  function next() {
    onChange(MODES[(MODES.indexOf(mode) + 1) % MODES.length])
  }

  return (
    <button className="btn" onClick={next}>
      Mode: {mode}
    </button>
  )
}