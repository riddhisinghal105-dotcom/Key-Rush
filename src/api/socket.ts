import { io, type Socket } from 'socket.io-client'
import { API_URL } from './config'

export type Player = { id: string; name: string }

export type RaceResult = {
  id: string
  name: string
  wpm: number
  accuracy: number
}

export type Room = {
  code: string
  hostId: string
  players: Player[]
  state: 'lobby' | 'racing' | 'finished'
  seed: string
  results: RaceResult[]
}

export type Progress = { chars: number; wpm: number }

export function createSocket(): Socket {
  return io(API_URL)
}