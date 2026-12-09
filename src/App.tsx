import { useState, useEffect, useRef } from 'react'
import {
  calculateCombo,
  calculateLiveWpm,
  calculateKeystrokeAccuracy,
  buildKeystrokes,
  type Keystroke,
} from './engine/typingEngine'
import { getRandomText } from './data/texts'
import Hero from './components/Hero'
import TextDisplay from './components/TextDisplay'
import StatsPanel from './components/StatsPanel'
import ComboMeter from './components/ComboMeter'
import WpmGauge from './components/WpmGauge'
import ResultScreen from './components/ResultScreen'
import AuthForm from './components/AuthForm'
import HistoryModal from './components/HistoryModal' // HISTORY
import LiveKeyboard from './components/LiveKeyboard' // LIVE KEYBOARD
import { getToken, logout, saveRun } from './api/auth'
import { calculateKeyStats } from './engine/keyStats'

function App() {
  const [target, setTarget] = useState(() => getRandomText())
  const [typed, setTyped] = useState('')
  const [startTime, setStartTime] = useState<number | null>(null)
  const [endTime, setEndTime] = useState<number | null>(null)
  const [now, setNow] = useState(Date.now())
  const [bestCombo, setBestCombo] = useState(0)
  const [keystrokes, setKeystrokes] = useState<Keystroke[]>([])
  const [loggedIn, setLoggedIn] = useState(!!getToken())
  const [showAuth, setShowAuth] = useState(false)
  const [showHistory, setShowHistory] = useState(false) // HISTORY
  const inputRef = useRef<HTMLInputElement>(null)

  const accuracy = calculateKeystrokeAccuracy(keystrokes)
  const keyStats = calculateKeyStats(keystrokes)
  const combo = calculateCombo(target, typed)
  const finished = typed.length === target.length
  const running = startTime !== null && endTime === null
  const lastKeystroke = keystrokes.length > 0 ? keystrokes[keystrokes.length - 1] : null // LIVE KEYBOARD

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

  const liveWpm = calculateLiveWpm(target, typed, elapsedSeconds)

  useEffect(() => {
    if (finished && loggedIn) {
      saveRun({
        wpm: liveWpm,
        accuracy,
        durationMs: Math.round(elapsedSeconds * 1000),
        textLength: target.length,
        keystrokes,
      }).catch(console.error)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished])

  function handleChange(value: string) {
    const t = Date.now()
    const begin = startTime ?? t

    if (startTime === null && value.length > 0) {
      setStartTime(t)
      setNow(t)
    }
    if (value.length === target.length) {
      setEndTime(t)
    } else {
      setEndTime(null)
    }

    const newCombo = calculateCombo(target, value)
    if (newCombo > bestCombo) {
      setBestCombo(newCombo)
    }

    const newKeys = buildKeystrokes(target, typed, value, t - begin)
    if (newKeys.length > 0) {
      setKeystrokes([...keystrokes, ...newKeys])
    }

    setTyped(value)
  }

  function handleRestart() {
    setTyped('')
    setStartTime(null)
    setEndTime(null)
    setBestCombo(0)
    setKeystrokes([])
    setTarget(getRandomText(target))
    inputRef.current?.focus()
  }

  return (
    <div>
      {loggedIn ? (
        <>
          <button className="btn" onClick={() => setShowHistory(true)}>
            History
          </button>
          <button
            className="btn"
            onClick={() => {
              logout()
              setLoggedIn(false)
              setShowHistory(false)
            }}
          >
            Logout
          </button>
        </>
      ) : (
        <button className="btn" onClick={() => setShowAuth(true)}>
          Login
        </button>
      )}

      {showAuth && !loggedIn && (
        <AuthForm
          onLoggedIn={() => {
            setLoggedIn(true)
            setShowAuth(false)
          }}
          onClose={() => setShowAuth(false)}
        />
      )}

      {showHistory && loggedIn && (
        <HistoryModal onClose={() => setShowHistory(false)} />
      )}

      <Hero />

      <div className="panel">
        <TextDisplay target={target} typed={typed} />

        <div className="controls">
          <input
            ref={inputRef}
            className="input"
            value={typed}
            maxLength={target.length}
            readOnly={finished}
            autoFocus
            onChange={(e) => handleChange(e.target.value)}
          />
          <button className="btn" onClick={handleRestart}>
            Restart
          </button>
        </div>
      </div>

      {/* LIVE KEYBOARD: flashes the key you just pressed */}
      <LiveKeyboard last={lastKeystroke} pressId={keystrokes.length} />

      {/* DASHBOARD: gauge on the left, stats + combo on the right */}
      <div className="dash">
        <WpmGauge wpm={liveWpm} />
        <div className="dash-side">
          <StatsPanel
            elapsedSeconds={elapsedSeconds}
            accuracy={accuracy}
            wpm={finished ? liveWpm : null}
          />
          <ComboMeter combo={combo} best={bestCombo} />
        </div>
      </div>

      <details className="debug">
        <summary>Keystroke log ({keystrokes.length})</summary>
        <pre>
          {keystrokes
            .slice(-8)
            .map(
              (k) =>
                `${k.time}ms  ${k.kind}  "${k.char}"  expected "${k.expected}"  ${k.correct ? 'ok' : 'MISS'}`
            )
            .join('\n')}
        </pre>
      </details>

      {finished && (
        <ResultScreen
          wpm={liveWpm}
          accuracy={accuracy}
          seconds={elapsedSeconds}
          bestCombo={bestCombo}
          keyStats={keyStats}
          onRestart={handleRestart}
        />
      )}
    </div>
  )
}

export default App