import { useState, useEffect } from 'react'
import { calculateAccuracy, calculateWpm } from './engine/typingEngine'
import { getRandomText } from './data/texts' // NEW

function App() {
  const [target, setTarget] = useState(() => getRandomText()) // NEW
  const [typed, setTyped] = useState('')
  const [startTime, setStartTime] = useState<number | null>(null)
  const [endTime, setEndTime] = useState<number | null>(null)
  const [now, setNow] = useState(Date.now())

  const accuracy = calculateAccuracy(target, typed)
  const finished = typed.length === target.length
  const running = startTime !== null && endTime === null

  useEffect(() => {
    let id: number | undefined
    if (running) {
      id = window.setInterval(() => setNow(Date.now()), 100)
    }
    return () => clearInterval(id)
  }, [running])

  let elapsedSeconds = 0
  if (startTime !== null) {
    const end = endTime !== null ? endTime : now
    elapsedSeconds = Math.max(0, (end - startTime) / 1000)
  }

  let wpm = 0
  if (finished) {
    wpm = calculateWpm(target.length, elapsedSeconds)
  }

  function handleChange(value: string) {
    if (startTime === null && value.length > 0) {
      const t = Date.now()
      setStartTime(t)
      setNow(t)
    }
    if (value.length === target.length) {
      setEndTime(Date.now())
    } else {
      setEndTime(null)
    }
    setTyped(value)
  }

  function handleRestart() {
    setTyped('')
    setStartTime(null)
    setEndTime(null)
    setTarget(getRandomText(target)) // NEW
  }

  return (
    <div>
      <div className="hero">
        <div className="sun"></div>
        <h1 className="title">Typing Test</h1>
      </div>

      <div className="panel">
        <p className="text">
          {target.split('').map((char, index) => {
            let cls = 'char-untyped'
            if (index < typed.length) {
              cls = typed[index] === char ? 'char-correct' : 'char-wrong'
            } else if (index === typed.length) {
              cls = 'char-current'
            }
            return (
              <span key={index} className={cls}>
                {char}
              </span>
            )
          })}
        </p>

        <div className="controls">
          <input
            className="input"
            value={typed}
            maxLength={target.length}
            autoFocus
            onChange={(e) => handleChange(e.target.value)}
          />
          <button className="btn" onClick={handleRestart}>
            Restart
          </button>
        </div>
      </div>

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
          <div className="stat-value yellow">{finished ? wpm : '--'}</div>
        </div>
      </div>

      {finished && <p className="result">Run complete!</p>}
    </div>
  )
}

export default App