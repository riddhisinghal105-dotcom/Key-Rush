import type { Server } from 'socket.io'
import { validateRun, type Keystroke } from './validateRun.js'
import {
  createRoom,
  joinRoom,
  leaveRoom,
  startRace,
  findRoomOf,
  recordResult,
  allFinished,
  endRace,
} from './rooms.js'

function cleanName(v: unknown): string {
  return typeof v === 'string' && v.trim() ? v.trim().slice(0, 20) : 'Guest'
}

function num(v: unknown, max: number): number {
  const n = Number(v)
  return Number.isFinite(n) ? Math.min(max, Math.max(0, n)) : 0
}

export function registerSocketHandlers(io: Server) {
  // ends a race and tells everyone the results
  function finishRace(code: string, seed?: string) {
    const ended = endRace(code, seed)
    if (!ended) return
    io.to(code).emit('race:results', ended.results)
    io.to(code).emit('room:update', ended.room)
  }

  io.on('connection', (socket) => {
    socket.on('room:create', (name: unknown, ack?: (r: unknown) => void) => {
      const room = createRoom(socket.id, cleanName(name))
      socket.join(room.code)
      ack?.({ ok: true, code: room.code })
      io.to(room.code).emit('room:update', room)
    })

    socket.on(
      'room:join',
      (data: { code?: string; name?: string }, ack?: (r: unknown) => void) => {
        const code = String(data?.code ?? '').toUpperCase().trim()
        const result = joinRoom(code, socket.id, cleanName(data?.name))
        if ('error' in result) {
          ack?.({ ok: false, error: result.error })
          return
        }
        socket.join(code)
        ack?.({ ok: true, code })
        io.to(code).emit('room:update', result.room)
      }
    )

    socket.on('room:start', (ack?: (r: unknown) => void) => {
      const result = startRace(socket.id)
      if ('error' in result) {
        ack?.({ ok: false, error: result.error })
        return
      }
      ack?.({ ok: true })
      const { code, seed } = result.room
      io.to(code).emit('room:update', result.room)
      io.to(code).emit('race:start', { seed, countdownSec: 3 })

      // safety timer: 3s countdown + 60s race + 7s slack
      setTimeout(() => finishRace(code, seed), 70_000)
    })

    // live progress: forward to everyone else in the room
    socket.on('race:progress', (data: { chars?: number; wpm?: number }) => {
      const room = findRoomOf(socket.id)
      if (!room || room.state !== 'racing') return
      socket.to(room.code).emit('race:progress', {
        id: socket.id,
        chars: num(data?.chars, 5000),
        wpm: num(data?.wpm, 300),
      })
    })

        // a player finished: server recomputes their score from the keystroke log
    socket.on(
      'race:finish',
      (data: {
        wpm?: number
        accuracy?: number
        durationMs?: number
        keystrokes?: unknown
      }) => {
        const check = validateRun({
          wpm: num(data?.wpm, 300),
          accuracy: num(data?.accuracy, 100),
          durationMs: num(data?.durationMs, 61_000),
          keystrokes: Array.isArray(data?.keystrokes) ? (data.keystrokes as Keystroke[]) : [],
        })
        const wpm = check.ok ? check.wpm : 0
        const accuracy = check.ok ? check.accuracy : 0
        if (!check.ok) console.log(`Race result rejected for ${socket.id}: ${check.reason}`)

        const room = recordResult(socket.id, wpm, accuracy)
        if (room && allFinished(room)) finishRace(room.code)
      }
    )

    socket.on('room:leave', () => {
      const left = leaveRoom(socket.id)
      if (left) {
        socket.leave(left.code)
        if (left.room) {
          io.to(left.code).emit('room:update', left.room)
          if (left.room.state === 'racing' && allFinished(left.room)) finishRace(left.code)
        }
      }
    })

    socket.on('disconnect', () => {
      const left = leaveRoom(socket.id)
      if (left?.room) {
        io.to(left.code).emit('room:update', left.room)
        if (left.room.state === 'racing' && allFinished(left.room)) finishRace(left.code)
      }
    })
  })
}