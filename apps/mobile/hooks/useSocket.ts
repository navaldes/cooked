import { useEffect, useRef } from 'react'
import { io, Socket } from 'socket.io-client'
import type { Room } from '@fuud/content-schema'
import { useRoomStore } from '../store/roomStore'
import { router } from 'expo-router'
import { Alert } from 'react-native'

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:4000'

let socket: Socket | null = null

function getSocket(): Socket {
  if (!socket) socket = io(API_URL, { transports: ['websocket'] })
  return socket
}

export function useSocket() {
  const setRoom = useRoomStore((s) => s.setRoom)
  const socketRef = useRef(getSocket())

  useEffect(() => {
    const s = socketRef.current

    s.on('room:updated', (room: Room) => {
      setRoom(room)
      if (room.status === 'playing') router.push(`/game/${room.code}`)
    })
    s.on('room:created', (room: Room) => setRoom(room))
    s.on('room:joined', (room: Room) => setRoom(room))
    s.on('error', (err: { message: string }) => Alert.alert('Error', err.message))

    return () => {
      s.off('room:updated')
      s.off('room:created')
      s.off('room:joined')
      s.off('error')
    }
  }, [setRoom])

  return {
    createRoom: (displayName: string, onCreated: (room: Room) => void) => {
      socketRef.current.once('room:created', onCreated)
      socketRef.current.emit('room:create', { displayName, packId: 'demo-jjk', maxPlayers: 8 })
    },
    joinRoom: (code: string, displayName: string, onJoined: (room: Room) => void) => {
      socketRef.current.once('room:joined', onJoined)
      socketRef.current.emit('room:join', { code, displayName })
    },
    startGame: () => socketRef.current.emit('game:start'),
    vote: (matchupId: string, entryId: string) =>
      socketRef.current.emit('round:vote', { matchupId, entryId }),
  }
}
