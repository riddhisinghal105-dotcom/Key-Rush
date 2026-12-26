import { useState, useEffect, useRef } from 'react'
import {
  calculateCombo,
  calculateLiveWpm,
  calculateKeystrokeAccuracy,
  buildKeystrokes,
  type Keystroke,
} from './engine/typingEngine'
import { calculateKeyStats } from './engine/keyStats'
import { ghostChars } from './engine/ghost'
import { generateWords, generateDailyWords, generateSeededWords } from './data/words'
import { generateCodeText } from './data/code'
import Hero from './components/Hero'
import TextDisplay from './components/TextDisplay'
import StatsPanel from './components/StatsPanel'
import ComboMeter from './components/ComboMeter'
import WpmGauge from './components/WpmGauge'
import ResultScreen from './components/ResultScreen'
import AuthForm from './components/AuthForm'
import HistoryModal from './components/HistoryModal'
import LiveKeyboard from './components/LiveKeyboard'
import ThemeSwitcher from './components/ThemeSwitcher'
import LeaderboardModal from './components/LeaderboardModal'
import LobbyModal from './components/LobbyModal'
import RaceBars from './components/RaceBars'
import RaceResults from './components/RaceResults'
import ModeSwitcher, { type Mode } from './components/ModeSwitcher'
import { useRoom, type RaceStart } from './hooks/useRoom'
import { getToken, logout, saveRun, getBestRun, getStreak } from './api/auth'
import { playBeep } from './engine/sound'

const TIME_LIMIT_MS = 60_000 // 1 minute

// daily: same text for everyone today; code: snippets; others: random words
function makeTarget(m: Mode): string {
  if (m === 'daily') return generateDailyWords()
  if (m === 'code') return generateCodeText()
  return generateWords()
}

function App() {
  const [target, setTarget] = useState(() => generateWords())
  const [typed, setTyped] = useState('')
  const [startTime, setStartTime] = useState<number | null>(null)
  const [endTime, setEndTime] = useState<number | null>(null)
  const [now, setNow] = useState(Date.now())
  const [bestCombo, setBestCombo] = useState(0)
  const [keystrokes, setKeystrokes] = useState<Keystroke[]>([])
  const [loggedIn, setLoggedIn] = useState(!!getToken())
  const [showAuth, setShowAuth] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const [showBoard, setShowBoard] = useState(false)
  const [showLobby, setShowLobby] = useState(false)
  const [showGhost, setShowGhost] = useState(true)
  const [mode, setMode] = useState<Mode>('normal')
  const [countdown, setCountdown] = useState<number | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  // multiplayer: the server tells us when the race starts
  const room = useRoom(handleRaceStart)
  const racing = room.room?.state === 'racing'

  const accuracy = calculateKeystrokeAccuracy(keystrokes)
  const keyStats = calculateKeyStats(keystrokes)
  const combo = calculateCombo(target, typed)
  const finished = endTime !== null // time is up OR all text typed OR survival fail
  const running = startTime !== null && endTime === null
  const lastKeystroke = keystrokes.length > 0 ? keystrokes[keystrokes.length - 1] : null

  // GHOST: load my best run when logged in, and reload after each finished run
  const [ghost, setGhost] = useState<{ wpm: number; log: { kind: string; time: number }[] } | null>(null)
  useEffect(() => {
    if (!loggedIn || finished) return
    getBestRun()
      .then((b) => setGhost(b ? { wpm: Math.round(Number(b.wpm)), log: b.keystrokes } : null))
      .catch(() => setGhost(null))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loggedIn, finished])

    // STREAK: load on login, and again shortly after each finished run is saved
  const [streak, setStreak] = useState(0)
  useEffect(() => {
    if (!loggedIn) {
      setStreak(0)
      return
    }
    const id = window.setTimeout(
      () => getStreak().then((s) => setStreak(s?.streak ?? 0)).catch(() => {}),
      finished ? 1500 : 0
    )
    return () => clearTimeout(id)
  }, [loggedIn, finished])

  // clock: ticks every 100ms while running, and ends the run at 60s
  useEffect(() => {
    if (!running || startTime === null) return
    const id = window.setInterval(() => {
      const n = Date.now()
      setNow(n)
      if (n - startTime >= TIME_LIMIT_MS) {
        setEndTime(startTime + TIME_LIMIT_MS)
      }
    }, 100)
    return () => clearInterval(id)
  }, [running, startTime])

  // race countdown: 3, 2, 1, then unlock typing AND start the clock for everyone
  useEffect(() => {
    if (countdown === null) return
    if (countdown <= 0) {
      setCountdown(null)
      if (racing) {
        const t = Date.now()
        setStartTime(t)
        setNow(t)
      }
      inputRef.current?.focus()
      return
    }
    const id = window.setTimeout(() => {
      setCountdown((c) => (c === null ? null : c - 1))
    }, 1000)
    return () => clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [countdown])

  // keep the current line visible (shows 3 lines, current one is the 2nd)
  useEffect(() => {
    const box = scrollRef.current
    const cur = box?.querySelector<HTMLElement>('.char-current')
    if (!box || !cur) return
    const lineH = parseFloat(getComputedStyle(document.documentElement).fontSize) * 2.6
    box.scrollTop = Math.max(0, cur.offsetTop - lineH)
  }, [typed])

  let elapsedSeconds = 0
  if (startTime !== null) {
    const end = endTime !== null ? endTime : now
    elapsedSeconds = Math.max(0, (end - startTime) / 1000)
  }
  const timeLeft = Math.max(0, TIME_LIMIT_MS / 1000 - elapsedSeconds)

  const liveWpm = calculateLiveWpm(target, typed, elapsedSeconds)

  // RACE: tell the others how far we are, on every keystroke
  useEffect(() => {
    if (racing && countdown === null) {
      room.sendProgress(typed.length, liveWpm)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [typed])

  // RACE: send our keystroke log so the server can validate our result
  useEffect(() => {
    if (finished && racing) {
      room.sendFinish({
        wpm: liveWpm,
        accuracy,
        durationMs: Math.round(elapsedSeconds * 1000),
        keystrokes,
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished])

    // sound when the run ends
  useEffect(() => {
    if (finished) playBeep()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished])

    // stop the typing box from catching keys after the run ends
  useEffect(() => {
    if (finished) inputRef.current?.blur()
  }, [finished])

  // save the run to the server (solo or race)
  useEffect(() => {
    if (finished && loggedIn && keystrokes.length > 0) {
      saveRun({
        wpm: liveWpm,
        accuracy,
        durationMs: Math.round(elapsedSeconds * 1000),
        textLength: typed.length,
        keystrokes,
        mode,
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
      setEndTime(t) // typed every character before time ran out
    }

    // SURVIVAL: a wrong new character ends the run right away
    if (mode === 'survival' && value.length > typed.length) {
      const i = value.length - 1
      if (value[i] !== target[i]) {
        setEndTime(t)
      }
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

  // reset everything; use the given text, or make one for the mode
  function resetRun(m: Mode, text?: string) {
    setTyped('')
    setStartTime(null)
    setEndTime(null)
    setBestCombo(0)
    setKeystrokes([])
    setTarget(text ?? makeTarget(m))
    inputRef.current?.focus()
  }

  function handleRestart() {
    resetRun(mode)
  }

  function changeMode(m: Mode) {
    setMode(m)
    resetRun(m)
  }

  // the host pressed Start: same words for everyone, then a countdown
  function handleRaceStart(info: RaceStart) {
    setMode('normal')
    resetRun('normal', generateSeededWords(info.seed))
    setShowLobby(false)
    setCountdown(info.countdownSec)
  }

  return (
    <div>
      <div className="topbar">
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
            <span className="streak-chip">Streak: {streak}</span>
          </>
        ) : (
          <button className="btn" onClick={() => setShowAuth(true)}>
            Login
          </button>
        )}

        <ThemeSwitcher />

        <ModeSwitcher mode={mode} onChange={changeMode} />

        <button className="btn" onClick={() => setShowBoard(true)}>
          Leaderboard
        </button>

        <button className="btn" onClick={() => setShowGhost(!showGhost)}>
          Ghost: {showGhost ? 'on' : 'off'}
        </button>

        <button
          className="btn"
          onClick={() => {
            room.connect()
            setShowLobby(true)
          }}
        >
          Race
        </button>
      </div>

      {showBoard && <LeaderboardModal onClose={() => setShowBoard(false)} />}

      {showLobby && <LobbyModal r={room} onClose={() => setShowLobby(false)} />}

      {room.results && (
        <RaceResults
          results={room.results}
          myId={room.myId}
          onClose={() => {
            room.clearResults()
            setShowLobby(true)
          }}
        />
      )}

      {countdown !== null && countdown > 0 && <div className="countdown">{countdown}</div>}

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

      <div className={`panel ${mode === 'blind' ? 'blind' : ''}`}>
        <div className="text-scroll" ref={scrollRef}>
          <TextDisplay target={target} typed={typed} />
        </div>

        <div className="controls">
          <input
            ref={inputRef}
            className="input"
            value={typed}
            maxLength={target.length}
            readOnly={finished || countdown !== null}
            autoFocus
            spellCheck={false}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            onChange={(e) => handleChange(e.target.value)}
          />
          <button className="btn" onClick={handleRestart}>
            Restart
          </button>
        </div>
      </div>

      {!racing && showGhost && ghost && (
        <RaceBars
          players={[
            { id: 'me', name: 'You' },
            { id: 'ghost', name: 'Ghost' },
          ]}
          myId="me"
          myChars={typed.length}
          myWpm={liveWpm}
          progress={{
            ghost: {
              chars: startTime === null ? 0 : ghostChars(ghost.log, elapsedSeconds * 1000),
              wpm: ghost.wpm,
            },
          }}
        />
      )}

      {racing && room.room && (
        <RaceBars
          players={room.room.players}
          myId={room.myId}
          myChars={typed.length}
          myWpm={liveWpm}
          progress={room.progress}
        />
      )}

      <LiveKeyboard last={lastKeystroke} pressId={keystrokes.length} />

      <div className="dash">
        <WpmGauge wpm={liveWpm} />
        <div className="dash-side">
          <StatsPanel
            elapsedSeconds={timeLeft}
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