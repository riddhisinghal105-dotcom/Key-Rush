import { useState } from 'react'

function App() {
  const target = 'The quick brown fox jumps over the lazy dog.'
  const [typed, setTyped] = useState('')

  return (
    <div>
      <h1>Typing Test</h1>
      <p>{target}</p>
      <input
        value={typed}
        onChange={(e) => setTyped(e.target.value)}
      />
      <p>You typed: {typed}</p>
    </div>
  )
}

export default App