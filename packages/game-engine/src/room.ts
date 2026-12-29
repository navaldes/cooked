import type { Room, Player, Pack } from '@fuud/content-schema'

const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

export function generateRoomCode(): string {
  return Array.from({ length: 6 }, () => CHARS[Math.floor(Math.random() * CHARS.length)]).join('')
}

export function createRoom(hostId: string, hostName: string, pack: Pack, maxPlayers = 8): Room {
  const host: Player = { id: hostId, displayName: hostName, isHost: true, isReady: true }
  return {
    code: generateRoomCode(),
    hostId,
    players: [host],
    status: 'lobby',
    pack,
    maxPlayers,
    rounds: [],
    currentRound: 0,
  }
}

export function addPlayer(room: Room, player: Player): Room {
  if (room.players.length >= room.maxPlayers) throw new Error('Room is full')
  if (room.status !== 'lobby') throw new Error('Game already started')
  return { ...room, players: [...room.players, player] }
}

export function removePlayer(room: Room, playerId: string): Room {
  return { ...room, players: room.players.filter((p) => p.id !== playerId) }
}
