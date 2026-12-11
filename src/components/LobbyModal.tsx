import { useState, useEffect } from 'react'
import type { useRoom } from '../hooks/useRoom'

type Props = {
  r: ReturnType<typeof useRoom>
  onClose: () => void
}

export default function LobbyModal({ r, onClose }: Props) {
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const { room, myId, connected, error } = r
  const isHost = room !== null && room.hostId === myId

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={onClose}>
          ✕
        </button>
        <h2 className="modal-title">RACE LOBBY</h2>

        {!connected && (
          <p className="modal-switch">
            Connecting... (can take up to a minute if the server was asleep)
          </p>
        )}
        {error && <p className="modal-error">{error}</p>}

        {connected && !room && (
          <>
            <input
              className="modal-input"
              placeholder="Your name"
              maxLength={20}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <button className="btn" onClick={() => r.create(name)}>
              Create room
            </button>

            <p className="modal-switch">or join with a code</p>
            <input
              className="modal-input lobby-code"
              placeholder="CODE"
              maxLength={4}
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
            />
            <button
              className="btn"
              onClick={() => r.join(code, name)}
              disabled={code.length !== 4}
            >
              Join room
            </button>
          </>
        )}

        {room && (
          <>
            <p className="modal-switch">Share this code</p>
            <div className="lobby-big-code">{room.code}</div>

            <ul className="lobby-players">
              {room.players.map((p) => (
                <li key={p.id}>
                  {p.name}
                  {p.id === room.hostId && <span className="lobby-tag">HOST</span>}
                  {p.id === myId && <span className="lobby-tag you">YOU</span>}
                </li>
              ))}
            </ul>

            {isHost && room.state === 'lobby' && (
              <button className="btn" onClick={r.start}>
                Start race
              </button>
            )}
            {!isHost && room.state === 'lobby' && (
              <p className="modal-switch">Waiting for the host to start...</p>
            )}

            <button className="btn" onClick={r.leave}>
              Leave room
            </button>
          </>
        )}
      </div>
    </div>
  )
}