import { useEffect, useRef, useState } from 'react'
import { submitRainScore, getRainBoard, type RainRow } from '../api/rain'
import { getToken } from '../api/auth'

type Drop = { x: number; y: number; ch: string }

const CHARS = 'abcdefghijklmnopqrstuvwxyz'

export default function LetterRain() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [score, setScore] = useState(0)
  const [lives, setLives] = useState(3)
  const [over, setOver] = useState(false)
  const [round, setRound] = useState(0)
  const [breather, setBreather] = useState(false)
  const [board, setBoard] = useState<RainRow[]>([])
  const [showBoard, setShowBoard] = useState(false)
  const [best, setBest] = useState(() => {
    try {
      return Number(localStorage.getItem('rainBest')) || 0
    } catch {
      return 0
    }
  })

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    canvas.width = canvas.clientWidth
    canvas.height = canvas.clientHeight
    const w = canvas.width
    const h = canvas.height

    const css = getComputedStyle(document.documentElement)
    const ink = css.getPropertyValue('--text-correct').trim() || '#14213d'
    const colors = ['--neon-cyan', '--neon-magenta', '--neon-yellow', '--neon-green'].map(
      (v) => css.getPropertyValue(v).trim() || '#3a6bff'
    )
    

    let drops: Drop[] = []
    let s = 0
    let l = 3
    let spawnT = 0
    let last = performance.now()
    let raf = 0
    let dead = false
    const startedAt = Date.now()
    setBoard([])
    let slowUntil = 0 // timestamp until which the game runs slow
    let ease = 1 // 1 = normal difficulty, lower = easier
    let calmFlag = false

    setScore(0)
    setLives(3)
    setOver(false)

    function finish() {
      dead = true
      cancelAnimationFrame(raf)
      setOver(true)
      submitRainScore(s, Date.now() - startedAt)
        .catch(() => {})
        .finally(() => getRainBoard().then(setBoard).catch(() => {}))
      setBest((b) => {
        const nb = Math.max(b, s)
        try {
          localStorage.setItem('rainBest', String(nb))
        } catch {
          // ignore
        }
        return nb
      })
    }

    function frame(now: number) {
      if (dead) return
      const dt = Math.min(50, now - last)
      last = now

            const calm = now < slowUntil
      if (calm !== calmFlag) {
        calmFlag = calm
        setBreather(calm)
      }
      const speed = (60 + s * 0.6) * ease * (calm ? 0.3 : 1)
      const every = Math.max(450, 1300 - s * 6) * (calm ? 3 : 1)

      spawnT += dt
      if (spawnT >= every) {
        spawnT = 0
        drops.push({
          x: 24 + Math.random() * (w - 48),
          y: -20,
          ch: CHARS[Math.floor(Math.random() * CHARS.length)],
        })
      }

      for (const d of drops) d.y += (speed * dt) / 1000

      const missed = drops.filter((d) => d.y > h - 8).length
      if (missed > 0) {
        drops = drops.filter((d) => d.y <= h - 8)
        l -= missed
        setLives(Math.max(0, l))
        slowUntil = now + 4000
        spawnT = -1500 // no new letters for 1.5s
        ease = Math.max(0.6, ease - 0.15) // stay a bit easier afterwards
        drops = []
        if (l <= 0) {
          finish()
          return
        }
      }

      ctx!.clearRect(0, 0, w, h)
      ctx!.font = '700 30px "JetBrains Mono", monospace'
      ctx!.textAlign = 'center'
      drops.forEach((d, i) => {
        ctx!.fillStyle = colors[i % colors.length]
        ctx!.fillText(d.ch, d.x, d.y)
      })
      ctx!.fillStyle = ink
      ctx!.globalAlpha = 0.15
      ctx!.fillRect(0, h - 6, w, 6)
      ctx!.globalAlpha = 1

      raf = requestAnimationFrame(frame)
    }

    function onKey(e: KeyboardEvent) {
      if (dead || e.key.length !== 1) return
      const key = e.key.toLowerCase()
      // pop the lowest matching letter (closest to the bottom)
      let idx = -1
      drops.forEach((d, i) => {
        if (d.ch === key && (idx === -1 || d.y > drops[idx].y)) idx = i
      })
      if (idx !== -1) {
        drops.splice(idx, 1)
        s += 10
        ease = Math.min(1, ease + 0.02) // difficulty slowly returns as you do well
        setScore(s)
      }
    }

    window.addEventListener('keydown', onKey)
    raf = requestAnimationFrame(frame)
    return () => {
      dead = true
      cancelAnimationFrame(raf)
      window.removeEventListener('keydown', onKey)
    }
  }, [round])

  return (
    <div className="rain">
      <div className="rain-bar">
        <span>Score {score}</span>
        <span>Lives {'♥'.repeat(lives)}</span>
        <span>Best {best}</span>
      </div>
      <div style={{ textAlign: 'center', margin: '0.5rem 0' }}>
        <button
          className="btn"
          onClick={() => {
            setShowBoard(true)
            getRainBoard().then(setBoard).catch(() => {})
          }}
        >
          Leaderboard
        </button>
      </div>

            <div style={{ textAlign: 'center', margin: '0.5rem 0' }}>
        <button
          className="btn"
          onClick={() => {
            setShowBoard(true)
            getRainBoard().then(setBoard).catch(() => {})
          }}
        >
          Leaderboard
        </button>
      </div>

      {showBoard && (
        <div className="modal-overlay" onClick={() => setShowBoard(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modal-close" onClick={() => setShowBoard(false)}>
              ✕
            </button>
            <h2 className="modal-title">RAIN LEADERBOARD</h2>
            {board.length === 0 && <p className="modal-switch">No scores yet.</p>}
            {board.length > 0 && (
              <ol className="rain-board" style={{ width: '100%', maxHeight: 'none' }}>
                {board.map((r) => (
                  <li key={r.username}>
                    <span>{r.rank}. {r.username}</span>
                    <b>{r.score}</b>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      )}

      {showBoard && (
        <div className="modal-overlay" onClick={() => setShowBoard(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modal-close" onClick={() => setShowBoard(false)}>
              ✕
            </button>
            <h2 className="modal-title">RAIN LEADERBOARD</h2>
            {board.length === 0 && <p className="modal-switch">No scores yet.</p>}
            {board.length > 0 && (
              <ol className="rain-board" style={{ width: '100%', maxHeight: 'none' }}>
                {board.map((r) => (
                  <li key={r.username}>
                    <span>{r.rank}. {r.username}</span>
                    <b>{r.score}</b>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      )}
      <div className={`rain-stage ${breather ? 'calm' : ''}`}>
        <canvas ref={canvasRef} className="rain-canvas" />
        {breather && !over && <div className="rain-breathe">Breathe...</div>}
        {over && (
          <div className="rain-over">
            <h2>Game over</h2>
            <p>Score {score}</p>
            {!getToken() && <p className="rain-note">Log in on the typing page to save scores.</p>}
            {board.length > 0 && (
              <ol className="rain-board">
                {board.map((r) => (
                  <li key={r.username}>
                    <span>{r.rank}. {r.username}</span>
                    <b>{r.score}</b>
                  </li>
                ))}
              </ol>
            )}
            <button className="btn" onClick={() => setRound((r) => r + 1)}>
              Play again
            </button>
          </div>
        )}
      </div>
      <p className="rain-hint">Type the letters before they hit the floor. 3 misses and it's over.</p>
    </div>
  )
}