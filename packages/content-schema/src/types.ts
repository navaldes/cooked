import { z } from 'zod'

// ── Bracket Entry ────────────────────────────────────────────────────────────

export const BracketEntrySchema = z.object({
  id: z.string(),
  name: z.string(),
  imageUrl: z.string().optional(),
  fandom: z.string(),
})

export type BracketEntry = z.infer<typeof BracketEntrySchema>

// ── Pack ─────────────────────────────────────────────────────────────────────

export const PackSchema = z.object({
  id: z.string(),
  name: z.string(),
  fandom: z.string(),
  coverImageUrl: z.string().optional(),
  entries: z.array(BracketEntrySchema),
})

export type Pack = z.infer<typeof PackSchema>

// ── Player ───────────────────────────────────────────────────────────────────

export const PlayerSchema = z.object({
  id: z.string(),
  displayName: z.string(),
  avatarUrl: z.string().optional(),
  isHost: z.boolean(),
  isReady: z.boolean().default(false),
})

export type Player = z.infer<typeof PlayerSchema>

// ── Matchup ──────────────────────────────────────────────────────────────────

export const MatchupSchema = z.object({
  id: z.string(),
  entryA: BracketEntrySchema,
  entryB: BracketEntrySchema,
  winnerId: z.string().optional(),
})

export type Matchup = z.infer<typeof MatchupSchema>

// ── Round ─────────────────────────────────────────────────────────────────────

export const RoundSchema = z.object({
  number: z.number(),
  matchups: z.array(MatchupSchema),
  status: z.enum(['pending', 'voting', 'finished']),
  timeLimit: z.number().default(30),
  endsAt: z.number().optional(),
})

export type Round = z.infer<typeof RoundSchema>

// ── Room ─────────────────────────────────────────────────────────────────────

export const RoomStatusSchema = z.enum(['lobby', 'playing', 'finished'])
export type RoomStatus = z.infer<typeof RoomStatusSchema>

export const RoomSchema = z.object({
  code: z.string(),
  hostId: z.string(),
  players: z.array(PlayerSchema),
  status: RoomStatusSchema,
  pack: PackSchema.optional(),
  maxPlayers: z.number().default(8),
  rounds: z.array(RoundSchema),
  currentRound: z.number().default(0),
  champion: BracketEntrySchema.optional(),
  commentary: z.string().optional(),
})

export type Room = z.infer<typeof RoomSchema>

// ── Socket Event Payloads ─────────────────────────────────────────────────────

export const JoinRoomPayloadSchema = z.object({
  code: z.string().length(6),
  displayName: z.string().min(1).max(24),
})

export type JoinRoomPayload = z.infer<typeof JoinRoomPayloadSchema>

export const CreateRoomPayloadSchema = z.object({
  packId: z.string(),
  maxPlayers: z.number().min(2).max(8).default(8),
  displayName: z.string().min(1).max(24),
})

export type CreateRoomPayload = z.infer<typeof CreateRoomPayloadSchema>

export const VotePayloadSchema = z.object({
  matchupId: z.string(),
  entryId: z.string(),
})

export type VotePayload = z.infer<typeof VotePayloadSchema>
