import { useEffect, useRef, useState } from 'react'
import type { Socket } from 'socket.io-client'
import { createSocket, type Room, type Progress, type RaceResult } from '../api/socket'

export type RaceStart = { seed: string; countdownSec: number }

// owns the socket for the whole app, so it survives the lobby popup closing
export function useRoom(onRaceStart: (info: RaceStart) => void) {
  const socketRef = useRef<Socket | null>(null)
  const startRef = useRef(onRaceStart)
  const [myId, setMyId] = useState('')
  const [connected, setConnected] = useState(false)
  const [room, setRoom] = useState<Room | null>(null)
  const [error, setError] = useState('')
  const [progress, setProgress] = useState<Record<string, Progress>>({})
  const [results, setResults] = useState<RaceResult[] | null>(null)

  // always call the newest onRaceStart
  useEffect(() => {
    startRef.current = onRaceStart
  })

  // disconnect when the whole app closes
  useEffect(() => {
    return () => {
      socketRef.current?.disconnect()
      socketRef.current = null
    }
  }, [])

  function connect() {
    if (socketRef.current) return
    const socket = createSocket()
    socketRef.current = socket
    socket.on('connect', () => {
      setMyId(socket.id ?? '')
      setConnected(true)
    })
    socket.on('disconnect', () => {
      setConnected(false)
      setRoom(null)
    })
    socket.on('room:update', (r: Room) => setRoom(r))
    socket.on('race:start', (info: RaceStart) => {
      setProgress({})
      setResults(null)
      startRef.current(info)
    })
    socket.on('race:progress', (p: { id: string; chars: number; wpm: number }) => {
      setProgress((old) => ({ ...old, [p.id]: { chars: p.chars, wpm: p.wpm } }))
    })
    socket.on('race:results', (r: RaceResult[]) => setResults(r))
  }

  function create(name: string) {
    setError('')
    socketRef.current?.emit('room:create', name, () => {})
  }

  function join(code: string, name: string) {
    setError('')
    socketRef.current?.emit(
      'room:join',
      { code, name },
      (res: { ok: boolean; error?: string }) => {
        if (!res.ok) setError(res.error ?? 'Could not join')
      }
    )
  }

  function start() {
    setError('')
    socketRef.current?.emit('room:start', (res: { ok: boolean; error?: string }) => {
      if (!res.ok) setError(res.error ?? 'Could not start')
    })
  }

  function leave() {
    socketRef.current?.emit('room:leave')
    setRoom(null)
  }

  function sendProgress(chars: number, wpm: number) {
    socketRef.current?.emit('race:progress', { chars, wpm })
  }

    function sendFinish(data: {
    wpm: number
    accuracy: number
    durationMs: number
    keystrokes: unknown[]
  }) {
    socketRef.current?.emit('race:finish', data)
  }

  function clearResults() {
    setResults(null)
  }

  return {
    connect,
    create,
    join,
    start,
    leave,
    sendProgress,
    sendFinish,
    clearResults,
    myId,
    connected,
    room,
    error,
    progress,
    results,
  }
}