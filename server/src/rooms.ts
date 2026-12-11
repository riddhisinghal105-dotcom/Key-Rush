export interface Player {
  id: string // socket id
  name: string
}

export interface Room {
  code: string
  hostId: string
  players: Player[]
  state: 'lobby' | 'racing' | 'finished'
  seed: string
}

const MAX_PLAYERS = 8
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789' // no 0/O/1/I to avoid mix-ups
const rooms = new Map<string, Room>()

function newCode(): string {
  let code = ''
  do {
    code = Array.from({ length: 4 }, () =>
      ALPHABET[Math.floor(Math.random() * ALPHABET.length)]
    ).join('')
  } while (rooms.has(code))
  return code
}

export function createRoom(hostId: string, name: string): Room {
  const room: Room = {
    code: newCode(),
    hostId,
    players: [{ id: hostId, name }],
    state: 'lobby',
    seed: '',
  }
  rooms.set(room.code, room)
  return room
}

export function joinRoom(
  code: string,
  id: string,
  name: string
): { room: Room } | { error: string } {
  const room = rooms.get(code)
  if (!room) return { error: 'Room not found' }
  if (room.state !== 'lobby') return { error: 'Race already started' }
  if (room.players.length >= MAX_PLAYERS) return { error: 'Room is full' }
  if (!room.players.some((p) => p.id === id)) {
    room.players.push({ id, name })
  }
  return { room }
}

// removes the player from whichever room they are in
export function leaveRoom(id: string): { code: string; room: Room | null } | null {
  for (const room of rooms.values()) {
    const i = room.players.findIndex((p) => p.id === id)
    if (i === -1) continue

    room.players.splice(i, 1)
    if (room.players.length === 0) {
      rooms.delete(room.code)
      return { code: room.code, room: null }
    }
    if (room.hostId === id) room.hostId = room.players[0].id
    return { code: room.code, room }
  }
  return null
}

export function findRoomOf(id: string): Room | undefined {
  for (const room of rooms.values()) {
    if (room.players.some((p) => p.id === id)) return room
  }
  return undefined
}

// only the host can start, and only from the lobby
export function startRace(id: string): { room: Room } | { error: string } {
  const room = findRoomOf(id)
  if (!room) return { error: 'You are not in a room' }
  if (room.hostId !== id) return { error: 'Only the host can start' }
  if (room.state !== 'lobby') return { error: 'Race already started' }
  room.state = 'racing'
  room.seed = Math.random().toString(36).slice(2, 10)
  return { room }
}