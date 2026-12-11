import { useState, useEffect, useRef } from 'react'
import type { Socket } from 'socket.io-client'
import { createSocket, type Room } from '../api/socket'

export default function LobbyModal({ onClose }: { onClose: () => void }) {
  const socketRef = useRef<Socket | null>(null)
  const [myId, setMyId] = useState('')
  const [connected, setConnected] = useState(false)
  const [room, setRoom] = useState<Room | null>(null)
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [error, setError] = useState('')

  // connect when the popup opens, disconnect when it closes
  useEffect(() => {
    const socket = createSocket()
    socketRef.current = socket

    socket.on('connect', () => {
      setMyId(socket.id ?? '')
      setConnected(true)
    })
    socket.on('disconnect', () => setConnected(false))
    socket.on('room:update', (r: Room) => setRoom(r))

    return () => {
      socket.disconnect()
    }
  }, [])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  function handleCreate() {
    setError('')
    socketRef.current?.emit('room:create', name, () => {})
  }

  function handleJoin() {
    setError('')
    socketRef.current?.emit(
      'room:join',
      { code, name },
      (res: { ok: boolean; error?: string }) => {
        if (!res.ok) setError(res.error ?? 'Could not join')
      }
    )
  }

  function handleLeave() {
    // reconnecting makes the server remove us from the room
    socketRef.current?.disconnect()
    setRoom(null)
    setConnected(false)
    socketRef.current?.connect()
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={onClose}>
          ✕
        </button>
        <h2 className="modal-title">RACE LOBBY</h2>

        {!connected && <p className="modal-switch">Connecting... (can take up to a minute if the server was asleep)</p>}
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
            <button className="btn" onClick={handleCreate}>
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
            <button className="btn" onClick={handleJoin} disabled={code.length !== 4}>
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

            <button className="btn" onClick={handleLeave}>
              Leave room
            </button>
          </>
        )}
      </div>
    </div>
  )
}