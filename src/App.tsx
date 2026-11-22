import { useState, useEffect } from 'react'
import { calculateAccuracy, calculateWpm } from './engine/typingEngine'

function App() {
  const target = 'The quick brown fox jumps over the lazy dog.'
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
  }

  return (
    <div>
      <h1>Typing Test</h1>

      <p>
        {target.split('').map((char, index) => {
          let color = 'var(--text-dim)'
          if (index < typed.length) {
            color = typed[index] === char ? 'var(--text-correct)' : 'var(--error)'
          }
          return (
            <span key={index} style={{ color: color }}>
              {char}
            </span>
          )
        })}
      </p>

      <input
        value={typed}
        maxLength={target.length}
        onChange={(e) => handleChange(e.target.value)}
      />
      <button onClick={handleRestart}>Restart</button>

      <p>Time: {elapsedSeconds.toFixed(1)}s</p>
      <p>Accuracy: {accuracy}%</p>
      {finished && <p>Finished! Speed: {wpm} WPM</p>}
    </div>
  )
}

export default App