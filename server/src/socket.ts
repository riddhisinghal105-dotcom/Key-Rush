import type { Server } from 'socket.io'
import { createRoom, joinRoom, leaveRoom } from './rooms.js'

function cleanName(v: unknown): string {
  return typeof v === 'string' && v.trim() ? v.trim().slice(0, 20) : 'Guest'
}

export function registerSocketHandlers(io: Server) {
  io.on('connection', (socket) => {
    // create a room, reply with its code
    socket.on('room:create', (name: unknown, ack?: (r: unknown) => void) => {
      const room = createRoom(socket.id, cleanName(name))
      socket.join(room.code)
      ack?.({ ok: true, code: room.code })
      io.to(room.code).emit('room:update', room)
    })

    // join an existing room by code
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

    // tab closed, wifi lost, etc.
    socket.on('disconnect', () => {
      const left = leaveRoom(socket.id)
      if (left?.room) io.to(left.code).emit('room:update', left.room)
    })
  })
}