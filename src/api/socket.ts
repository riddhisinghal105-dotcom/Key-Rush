import { io, type Socket } from 'socket.io-client'
import { API_URL } from './config'

export type Player = { id: string; name: string }

export type Room = {
  code: string
  hostId: string
  players: Player[]
  state: 'lobby' | 'racing' | 'finished'
  seed: string
}

export function createSocket(): Socket {
  return io(API_URL)
}