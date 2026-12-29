'use client'

import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useSocket } from '../../../hooks/useSocket'
import type { Room } from '@fuud/content-schema'

export default function JoinPage() {
  const { code } = useParams<{ code: string }>()
  const router = useRouter()
  const { joinRoom } = useSocket()
  const [displayName, setDisplayName] = useState('')
  const [loading, setLoading] = useState(false)

  const handle = () => {
    if (!displayName.trim() || loading) return
    setLoading(true)
    joinRoom(code.toUpperCase(), displayName.trim(), (room: Room) => {
      router.push(`/lobby/${room.code}`)
    })
  }

  return (
    <main className="min-h-screen bg-fuud-bg flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-xs">
        <h1 className="text-fuud text-3xl font-black mb-1">
          <span className="text-brand">Fuud</span>
        </h1>
        <p className="text-fuud-muted text-sm mb-8">
          Joining room <span className="text-accent font-black tracking-widest">{code}</span>
        </p>

        <input
          className="w-full bg-fuud-surface border border-fuud text-fuud rounded-2xl px-4 py-4 text-base outline-none placeholder:text-fuud-muted mb-3"
          placeholder="Enter your name"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          maxLength={24}
          autoFocus
          onKeyDown={(e) => e.key === 'Enter' && handle()}
        />
        <button
          onClick={handle}
          disabled={!displayName.trim() || loading}
          className="w-full bg-accent text-white py-4 rounded-2xl font-bold text-base disabled:opacity-50"
        >
          {loading ? 'Joining...' : 'Join Room'}
        </button>
      </div>
    </main>
  )
}
