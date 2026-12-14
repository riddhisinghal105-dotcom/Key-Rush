import { describe, it, expect } from 'vitest'
import { createRoom, joinRoom, leaveRoom, startRace, recordResult, allFinished, endRace } from './rooms.js'

describe('rooms', () => {
  it('creates a room with a 4-letter code and the creator as host', () => {
    const room = createRoom('h1', 'Alice')
    expect(room.code).toMatch(/^[A-Z0-9]{4}$/)
    expect(room.hostId).toBe('h1')
    expect(room.state).toBe('lobby')
  })

  it('lets a player join, and rejects an unknown code', () => {
    const room = createRoom('h2', 'Alice')
    const ok = joinRoom(room.code, 'p2', 'Bob')
    expect('room' in ok && ok.room.players).toHaveLength(2)
    expect(joinRoom('ZZZZ', 'p3', 'Cara')).toEqual({ error: 'Room not found' })
  })

  it('rejects the 9th player', () => {
    const room = createRoom('h3', 'Host')
    for (let i = 1; i < 8; i++) joinRoom(room.code, `f${i}`, `P${i}`)
    expect(joinRoom(room.code, 'extra', 'Late')).toEqual({ error: 'Room is full' })
  })

  it('passes host to the next player when the host leaves', () => {
    const room = createRoom('h4', 'Alice')
    joinRoom(room.code, 'p4', 'Bob')
    const left = leaveRoom('h4')
    expect(left?.room?.hostId).toBe('p4')
  })

  it('deletes the room when the last player leaves', () => {
    const room = createRoom('h5', 'Alice')
    const left = leaveRoom('h5')
    expect(left?.room).toBeNull()
    expect(joinRoom(room.code, 'x5', 'Bob')).toEqual({ error: 'Room not found' })
  })

  it('only the host can start, and nobody can join after the start', () => {
    const room = createRoom('h6', 'Alice')
    joinRoom(room.code, 'p6', 'Bob')
    expect(startRace('p6')).toEqual({ error: 'Only the host can start' })
    const started = startRace('h6')
    expect('room' in started && started.room.state).toBe('racing')
    expect(joinRoom(room.code, 'late6', 'Cara')).toEqual({ error: 'Race already started' })
  })

  it('ends the race when everyone finished, sorts by WPM and returns to lobby', () => {
    const room = createRoom('h7', 'Alice')
    joinRoom(room.code, 'p7', 'Bob')
    startRace('h7')

    recordResult('h7', 50, 95)
    const r = recordResult('p7', 80, 99)
    expect(r && allFinished(r)).toBe(true)

    const ended = endRace(room.code)
    expect(ended?.results.map((x) => x.name)).toEqual(['Bob', 'Alice'])
    expect(ended?.room.state).toBe('lobby')
  })

  it('ignores a stale timer from an earlier race', () => {
    const room = createRoom('h8', 'Alice')
    const first = startRace('h8')
    const oldSeed = 'room' in first ? first.room.seed : ''
    endRace(room.code)
    startRace('h8')
    expect(endRace(room.code, oldSeed)).toBeNull()
  })
})