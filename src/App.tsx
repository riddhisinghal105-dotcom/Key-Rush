import { useState } from 'react'
import { calculateAccuracy } from './engine/typingEngine'

function App() {
  const target = 'The quick brown fox jumps over the lazy dog.'
  const [typed, setTyped] = useState('')

  const accuracy = calculateAccuracy(target, typed)
  const finished = typed.length === target.length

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
        onChange={(e) => setTyped(e.target.value)}
      />

      <p>Accuracy: {accuracy}%</p>
      {finished && <p>Finished!</p>}
    </div>
  )
}

export default App