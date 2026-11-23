import { useState, useEffect } from 'react'
import {
  calculateAccuracy,
  calculateWpm,
  calculateCombo,
  calculateLiveWpm, // NEW
} from './engine/typingEngine'
import { getRandomText } from './data/texts'
import Hero from './components/Hero'
import TextDisplay from './components/TextDisplay'
import StatsPanel from './components/StatsPanel'
import ComboMeter from './components/ComboMeter'
import WpmGauge from './components/WpmGauge' // NEW

function App() {
  const [target, setTarget] = useState(() => getRandomText())
  const [typed, setTyped] = useState('')
  const [startTime, setStartTime] = useState<number | null>(null)
  const [endTime, setEndTime] = useState<number | null>(null)
  const [now, setNow] = useState(Date.now())
  const [bestCombo, setBestCombo] = useState(0)

  const accuracy = calculateAccuracy(target, typed)
  const combo = calculateCombo(target, typed)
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

  const liveWpm = calculateLiveWpm(target, typed, elapsedSeconds) // NEW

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

    const newCombo = calculateCombo(target, value)
    if (newCombo > bestCombo) {
      setBestCombo(newCombo)
    }

    setTyped(value)
  }

  function handleRestart() {
    setTyped('')
    setStartTime(null)
    setEndTime(null)
    setBestCombo(0)
    setTarget(getRandomText(target))
  }

  return (
    <div>
      <Hero />

      <div className="panel">
        <TextDisplay target={target} typed={typed} />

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

      <WpmGauge wpm={liveWpm} /> {/* NEW */}

      <ComboMeter combo={combo} best={bestCombo} />

      <StatsPanel
        elapsedSeconds={elapsedSeconds}
        accuracy={accuracy}
        wpm={finished ? wpm : null}
      />

      {finished && <p className="result">Run complete!</p>}
    </div>
  )
}

export default App