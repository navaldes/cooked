'use client'

import { useState, useEffect } from 'react'
import { useRoomStore } from '../../../store/roomStore'
import { useSocket } from '../../../hooks/useSocket'
import type { Matchup } from '@fuud/content-schema'

const GRAD_A = 'linear-gradient(135deg, #EC4899 0%, #8B5CF6 100%)'
const GRAD_B = 'linear-gradient(135deg, #3B82F6 0%, #10B981 100%)'

function CountdownTimer({ endsAt }: { endsAt: number }) {
  const [secs, setSecs] = useState(Math.max(0, Math.ceil((endsAt - Date.now()) / 1000)))

  useEffect(() => {
    const id = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000))
      setSecs(remaining)
      if (remaining === 0) clearInterval(id)
    }, 500)
    return () => clearInterval(id)
  }, [endsAt])

  const pct = Math.min(100, (secs / 30) * 100)
  const urgent = secs <= 5

  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-fuud-surface2 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${urgent ? 'bg-red-500' : 'bg-brand'}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className={`text-xs font-bold tabular-nums ${urgent ? 'text-red-500' : 'text-fuud-muted'}`}>
        {secs}s
      </span>
    </div>
  )
}

function MatchupCard({ matchup, onVote, voted }: {
  matchup: Matchup
  onVote: (matchupId: string, entryId: string) => void
  voted: string | null
}) {
  return (
    <div className="flex flex-col gap-0 w-full">
      {/* Entry A */}
      <button
        onClick={() => onVote(matchup.id, matchup.entryA.id)}
        disabled={!!voted}
        className="w-full rounded-3xl p-6 text-left transition-all active:scale-[0.98] disabled:opacity-80"
        style={{
          background: GRAD_A,
          boxShadow: voted === matchup.entryA.id
            ? '0 0 0 4px rgba(236,72,153,0.6), 0 8px 32px rgba(139,92,246,0.4)'
            : '0 4px 24px rgba(0,0,0,0.15)',
        }}
      >
        <p className="text-white text-2xl font-black">{matchup.entryA.name}</p>
        {voted === matchup.entryA.id && (
          <p className="text-white/80 text-sm font-semibold mt-1">✓ Your vote</p>
        )}
      </button>

      {/* VS */}
      <div className="flex items-center justify-center py-2">
        <span className="text-fuud text-5xl font-black tracking-tight">VS</span>
      </div>

      {/* Entry B */}
      <button
        onClick={() => onVote(matchup.id, matchup.entryB.id)}
        disabled={!!voted}
        className="w-full rounded-3xl p-6 text-left transition-all active:scale-[0.98] disabled:opacity-80"
        style={{
          background: GRAD_B,
          boxShadow: voted === matchup.entryB.id
            ? '0 0 0 4px rgba(59,130,246,0.6), 0 8px 32px rgba(16,185,129,0.4)'
            : '0 4px 24px rgba(0,0,0,0.15)',
        }}
      >
        <p className="text-white text-2xl font-black">{matchup.entryB.name}</p>
        {voted === matchup.entryB.id && (
          <p className="text-white/80 text-sm font-semibold mt-1">✓ Your vote</p>
        )}
      </button>
    </div>
  )
}

export default function GamePage() {
  const room = useRoomStore((s) => s.room)
  const { vote } = useSocket()
  const [myVotes, setMyVotes] = useState<Record<string, string>>({})

  const handleVote = (matchupId: string, entryId: string) => {
    if (myVotes[matchupId]) return
    setMyVotes((prev) => ({ ...prev, [matchupId]: entryId }))
    vote(matchupId, entryId)
  }

  if (!room) {
    return (
      <main className="min-h-screen bg-fuud-bg flex items-center justify-center">
        <p className="text-fuud-muted">Loading...</p>
      </main>
    )
  }

  // Champion screen
  if (room.status === 'finished' && room.champion) {
    return (
      <main className="min-h-screen bg-fuud-bg flex flex-col items-center justify-center px-6 text-center">
        <div
          className="w-full max-w-sm rounded-3xl p-8 mb-6"
          style={{ background: GRAD_A, boxShadow: '0 16px 48px rgba(139,92,246,0.4)' }}
        >
          <p className="text-white/70 text-sm font-semibold uppercase tracking-widest mb-2">Champion</p>
          <p className="text-6xl mb-4">👑</p>
          <p className="text-white text-4xl font-black">{room.champion.name}</p>
        </div>
        <div className="w-full max-w-sm bg-fuud-surface rounded-3xl p-5 shadow-sm">
          <p className="text-fuud font-bold mb-1">The verdict</p>
          <p className="text-fuud-muted text-sm leading-relaxed">{room.commentary}</p>
        </div>
      </main>
    )
  }

  const currentRound = room.rounds[room.currentRound - 1]
  const totalRounds = room.pack ? Math.log2(room.pack.entries.length) : 3

  if (!currentRound) {
    return (
      <main className="min-h-screen bg-fuud-bg flex items-center justify-center">
        <p className="text-fuud-muted">Starting...</p>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-fuud-bg flex flex-col max-w-sm mx-auto px-5 pt-6 pb-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-fuud font-black text-sm tracking-widest">ROOM {room.code}</p>
        <p className="text-fuud font-black text-sm">
          Round {room.currentRound}/{totalRounds}
        </p>
      </div>

      {/* Timer */}
      {currentRound.endsAt && (
        <div className="mb-5">
          <CountdownTimer endsAt={currentRound.endsAt} />
        </div>
      )}

      {/* Matchups */}
      <div className="flex flex-col gap-8 flex-1">
        {currentRound.matchups.map((matchup) => (
          <MatchupCard
            key={matchup.id}
            matchup={matchup}
            onVote={handleVote}
            voted={myVotes[matchup.id] ?? null}
          />
        ))}
      </div>

      {/* Info card */}
      <div className="mt-6 bg-fuud-surface rounded-3xl p-5 shadow-sm border border-fuud">
        <p className="text-fuud font-bold mb-1">Everyone votes now</p>
        <p className="text-fuud-muted text-sm leading-relaxed">
          Results hit instantly. The AI host keeps the room loud between rounds.
        </p>
      </div>
    </main>
  )
}
