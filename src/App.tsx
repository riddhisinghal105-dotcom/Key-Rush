import { useState } from 'react'
import { calculateAccuracy, calculateWpm } from './engine/typingEngine'

function App() {
  const target = 'The quick brown fox jumps over the lazy dog.'
  const [typed, setTyped] = useState('')
  const [startTime, setStartTime] = useState<number | null>(null)
  const [endTime, setEndTime] = useState<number | null>(null)

  const accuracy = calculateAccuracy(target, typed)
  const finished = typed.length === target.length

  let wpm = 0
  if (startTime !== null && endTime !== null) {
    wpm = calculateWpm(target.length, (endTime - startTime) / 1000)
  }

  function handleChange(value: string) {
    if (startTime === null && value.length > 0) {
      setStartTime(Date.now())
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
          let color = 'gray'
          if (index < typed.length) {
            color = typed[index] === char ? 'green' : 'red'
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

      <p>Accuracy: {accuracy}%</p>
      {finished && (
        <p>
          Finished! Speed: {wpm} WPM
        </p>
      )}
    </div>
  )
}

export default App