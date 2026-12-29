import type { Server, Socket } from 'socket.io'
import type { Room } from '@fuud/content-schema'
import { JoinRoomPayloadSchema, VotePayloadSchema } from '@fuud/content-schema'
import { z } from 'zod'
import {
  createRoom,
  addPlayer,
  removePlayer,
  createFirstRound,
  resolveRound,
  buildNextRound,
  getChampion,
  generateCommentary,
} from '@fuud/game-engine'
import { getPackById, PACKS } from '../packs'
import { prisma } from '../db'

/** Verifies an access token and returns the user id, or throws. */
export type VerifyToken = (token: string) => string

const CreateRoomPayloadSchema = z.object({
  displayName: z.string().min(1).max(24),
  maxPlayers: z.number().min(2).max(8).default(8),
})

const StartGamePayloadSchema = z.object({
  packId: z.string(),
})

// In-memory store — Phase 1 prototype
const rooms = new Map<string, Room>()
const votes = new Map<string, Map<string, Map<string, string>>>()
const timers = new Map<string, ReturnType<typeof setTimeout>>()

function getRoomBySocket(socketId: string): Room | undefined {
  for (const room of rooms.values()) {
    if (room.players.some((p) => p.id === socketId)) return room
  }
}

function broadcastRoom(io: Server, room: Room) {
  io.to(room.code).emit('room:updated', room)
}

export function registerSocketHandlers(io: Server, verifyToken: VerifyToken) {
  // Optional auth: a valid token links this socket to an account; anything
  // else (no token, expired, invalid) plays as a guest.
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token
    if (typeof token === 'string' && token) {
      try {
        socket.data.userId = verifyToken(token)
      } catch {
        socket.data.authError = true
      }
    }
    next()
  })

  io.on('connection', (socket: Socket) => {
    console.log(`[socket] connected: ${socket.id}${socket.data.userId ? ` (user ${socket.data.userId})` : ' (guest)'}`)
    socket.emit('auth:status', {
      authenticated: Boolean(socket.data.userId),
      tokenRejected: Boolean(socket.data.authError),
    })

    // ── Create Room ──────────────────────────────────────────────────────────
    socket.on('room:create', (raw: unknown) => {
      const parsed = CreateRoomPayloadSchema.safeParse(raw)
      if (!parsed.success) {
        socket.emit('error', { message: 'Invalid payload' })
        return
      }
      const { displayName, maxPlayers } = parsed.data
      const room = createRoom(socket.id, displayName, PACKS[0], maxPlayers)
      rooms.set(room.code, room)
      votes.set(room.code, new Map())
      socket.join(room.code)
      socket.emit('room:created', room)
      console.log(`[room] created: ${room.code} by ${displayName}`)
    })

    // ── Join Room ────────────────────────────────────────────────────────────
    socket.on('room:join', (raw: unknown) => {
      const parsed = JoinRoomPayloadSchema.safeParse(raw)
      if (!parsed.success) {
        socket.emit('error', { message: 'Invalid payload' })
        return
      }
      const { code, displayName } = parsed.data
      const room = rooms.get(code.toUpperCase())
      if (!room) { socket.emit('error', { message: 'Room not found' }); return }
      if (room.status !== 'lobby') { socket.emit('error', { message: 'Game already started' }); return }
      if (room.players.length >= room.maxPlayers) { socket.emit('error', { message: 'Room is full' }); return }

      const updated = addPlayer(room, { id: socket.id, displayName, isHost: false, isReady: false })
      rooms.set(code.toUpperCase(), updated)
      socket.join(code.toUpperCase())
      socket.emit('room:joined', updated)
      broadcastRoom(io, updated)
      console.log(`[room] ${displayName} joined ${code}`)
    })

    // ── Start Game ───────────────────────────────────────────────────────────
    socket.on('game:start', (raw: unknown) => {
      const room = getRoomBySocket(socket.id)
      if (!room) { socket.emit('error', { message: 'Not in a room' }); return }
      if (room.hostId !== socket.id) { socket.emit('error', { message: 'Only the host can start' }); return }
      if (room.players.length < 1) { socket.emit('error', { message: 'Need at least 2 players' }); return }

      const parsed = StartGamePayloadSchema.safeParse(raw)
      const packId = parsed.success ? parsed.data.packId : room.pack?.id ?? PACKS[0].id
      const pack = getPackById(packId) ?? PACKS[0]

      const firstRound = createFirstRound(pack.entries)
      const updated: Room = { ...room, pack, status: 'playing', rounds: [firstRound], currentRound: 1 }
      rooms.set(room.code, updated)
      broadcastRoom(io, updated)
      startRoundTimer(io, room.code, firstRound.timeLimit)
      console.log(`[game] started in ${room.code} with pack: ${pack.name}`)
    })

    // ── Vote ─────────────────────────────────────────────────────────────────
    socket.on('round:vote', (raw: unknown) => {
      const parsed = VotePayloadSchema.safeParse(raw)
      if (!parsed.success) { socket.emit('error', { message: 'Invalid vote' }); return }
      const room = getRoomBySocket(socket.id)
      if (!room || room.status !== 'playing') return
      const roomVotes = votes.get(room.code)!
      if (!roomVotes.has(socket.id)) roomVotes.set(socket.id, new Map())
      roomVotes.get(socket.id)!.set(parsed.data.matchupId, parsed.data.entryId)
      socket.emit('vote:acknowledged', parsed.data)
    })

    // ── Disconnect ───────────────────────────────────────────────────────────
    socket.on('disconnect', () => {
      const room = getRoomBySocket(socket.id)
      if (!room) return
      const updated = removePlayer(room, socket.id)
      if (updated.players.length === 0) {
        rooms.delete(room.code)
        votes.delete(room.code)
        const t = timers.get(room.code)
        if (t) { clearTimeout(t); timers.delete(room.code) }
      } else {
        rooms.set(room.code, updated)
        broadcastRoom(io, updated)
      }
      console.log(`[socket] disconnected: ${socket.id}`)
    })
  })
}

function startRoundTimer(io: Server, code: string, seconds: number) {
  const existing = timers.get(code)
  if (existing) clearTimeout(existing)
  const room = rooms.get(code)!
  const roundIndex = room.currentRound - 1
  const withTimer: Room = {
    ...room,
    rounds: room.rounds.map((r, i) =>
      i === roundIndex ? { ...r, status: 'voting', endsAt: Date.now() + seconds * 1000 } : r
    ),
  }
  rooms.set(code, withTimer)
  broadcastRoom(io, withTimer)
  const t = setTimeout(() => endRound(io, code), seconds * 1000)
  timers.set(code, t)
}

function endRound(io: Server, code: string) {
  const room = rooms.get(code)
  if (!room || room.status !== 'playing') return
  const roundIndex = room.currentRound - 1
  const currentRound = room.rounds[roundIndex]
  const roomVotes = votes.get(code) ?? new Map()
  const resolved = resolveRound(currentRound, roomVotes)
  const champion = getChampion(resolved)

  if (champion) {
    const commentary = generateCommentary(champion, room.currentRound)
    const finished: Room = {
      ...room,
      rounds: room.rounds.map((r, i) => (i === roundIndex ? resolved : r)),
      status: 'finished',
      champion,
      commentary,
    }
    rooms.set(code, finished)
    broadcastRoom(io, finished)
    io.to(code).emit('game:ended', { champion, commentary })
    void saveGameResults(io, finished)
    return
  }

  const nextRound = buildNextRound(resolved)
  if (!nextRound) return
  const updated: Room = {
    ...room,
    rounds: [...room.rounds.map((r, i) => (i === roundIndex ? resolved : r)), nextRound],
    currentRound: room.currentRound + 1,
  }
  rooms.set(code, updated)
  votes.set(code, new Map())
  broadcastRoom(io, updated)
  startRoundTimer(io, code, nextRound.timeLimit)
}

async function saveGameResults(io: Server, room: Room) {
  if (!room.pack || !room.champion) return
  const userIds = new Set<string>()
  for (const player of room.players) {
    const userId = io.sockets.sockets.get(player.id)?.data.userId
    if (typeof userId === 'string') userIds.add(userId)
  }
  if (userIds.size === 0) return

  const ids = [...userIds]
  const now = new Date()
  try {
    await prisma.$transaction([
      prisma.gameResult.createMany({
        data: ids.map((userId) => ({
          userId,
          packId: room.pack!.id,
          packName: room.pack!.name,
          champion: room.champion!.name,
          totalRounds: room.currentRound,
        })),
      }),
      prisma.user.updateMany({ where: { id: { in: ids } }, data: { lastPlayedAt: now } }),
    ])
    console.log(`[game] saved results for ${ids.length} player(s) in ${room.code}`)
  } catch (err) {
    console.error(`[game] failed to save results for ${room.code}:`, err)
  }
}
