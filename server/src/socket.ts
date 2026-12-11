import type { Server } from 'socket.io'
import { createRoom, joinRoom, leaveRoom, startRace } from './rooms.js'

function cleanName(v: unknown): string {
  return typeof v === 'string' && v.trim() ? v.trim().slice(0, 20) : 'Guest'
}

export function registerSocketHandlers(io: Server) {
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

    // host starts the race: everyone gets the same seed + a countdown
    socket.on('room:start', (ack?: (r: unknown) => void) => {
      const result = startRace(socket.id)
      if ('error' in result) {
        ack?.({ ok: false, error: result.error })
        return
      }
      ack?.({ ok: true })
      io.to(result.room.code).emit('room:update', result.room)
      io.to(result.room.code).emit('race:start', {
        seed: result.room.seed,
        countdownSec: 3,
      })
    })

    // leave the room but stay connected
    socket.on('room:leave', () => {
      const left = leaveRoom(socket.id)
      if (left) {
        socket.leave(left.code)
        if (left.room) io.to(left.code).emit('room:update', left.room)
      }
    })

    socket.on('disconnect', () => {
      const left = leaveRoom(socket.id)
      if (left?.room) io.to(left.code).emit('room:update', left.room)
    })
  })
}