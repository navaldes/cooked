'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSocket } from '../hooks/useSocket'
import { useTheme } from '../components/ThemeProvider'
import type { Room } from '@fuud/content-schema'

export default function Home() {
  const router = useRouter()
  const { createRoom, joinRoom } = useSocket()
  const { theme, toggle } = useTheme()
  const [mode, setMode] = useState<'home' | 'create' | 'join'>('home')
  const [displayName, setDisplayName] = useState('')
  const [roomCode, setRoomCode] = useState('')

  const handleCreate = () => {
    if (!displayName.trim()) return
    createRoom(displayName.trim(), (room: Room) => router.push(`/lobby/${room.code}`))
  }

  const handleJoin = () => {
    if (!displayName.trim() || !roomCode.trim()) return
    joinRoom(roomCode.trim().toUpperCase(), displayName.trim(), (room: Room) =>
      router.push(`/lobby/${room.code}`)
    )
  }

  return (
    <main className="min-h-screen bg-fuud-bg flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-6 pt-10 pb-4">
        <div className="w-8" />
        <h1 className="text-3xl font-black tracking-tight text-fuud" style={{ fontStyle: 'italic' }}>
          <span className="text-brand">Fuud</span>
        </h1>
        <button
          onClick={toggle}
          className="w-8 h-8 flex items-center justify-center rounded-full bg-fuud-surface text-fuud-muted text-sm"
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>
      </header>

      <div className="flex-1 flex flex-col items-center justify-center px-6 pb-16 gap-6 max-w-sm mx-auto w-full">

        {mode === 'home' && (
          <>
            {/* Hero card */}
            <div className="w-full rounded-3xl overflow-hidden shadow-lg">
              <div className="bg-grad-a p-6 pb-4">
                <p className="text-white/70 text-xs font-semibold uppercase tracking-widest mb-1">Bracket Wars</p>
                <h2 className="text-white text-2xl font-black leading-tight">Who's the ultimate GOAT?</h2>
              </div>
              <div className="bg-fuud-surface px-6 py-4 flex items-center justify-between">
                <div>
                  <p className="text-fuud text-sm font-semibold">Live voting with friends</p>
                  <p className="text-fuud-muted text-xs mt-0.5">4–8 players · 5 rounds</p>
                </div>
                <span className="text-2xl">🏆</span>
              </div>
            </div>

            {/* Pack previews */}
            <div className="w-full">
              <p className="text-fuud-muted text-xs font-semibold uppercase tracking-widest mb-3">Packs Available</p>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { name: 'Jujutsu Kaisen', emoji: '💀', grad: 'bg-grad-a' },
                  { name: 'BTS Members',    emoji: '🎤', grad: 'bg-grad-b' },
                  { name: 'Valorant',       emoji: '🎮', grad: 'bg-grad-c' },
                  { name: 'My Hero Academia', emoji: '🦸', grad: 'bg-grad-d' },
                ].map((p) => (
                  <div key={p.name} className={`${p.grad} rounded-2xl p-4 flex flex-col gap-1`}>
                    <span className="text-2xl">{p.emoji}</span>
                    <p className="text-white font-bold text-sm leading-tight">{p.name}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* CTA buttons */}
            <div className="w-full flex flex-col gap-3">
              <button
                onClick={() => setMode('create')}
                className="w-full bg-accent text-white py-4 rounded-2xl font-bold text-base"
              >
                Create Room
              </button>
              <button
                onClick={() => setMode('join')}
                className="w-full bg-fuud-surface border border-fuud text-fuud py-4 rounded-2xl font-bold text-base"
              >
                Join Room
              </button>
            </div>
          </>
        )}

        {(mode === 'create' || mode === 'join') && (
          <div className="w-full flex flex-col gap-3">
            <h2 className="text-fuud text-2xl font-black mb-2">
              {mode === 'create' ? 'Create Room' : 'Join Room'}
            </h2>
            <input
              className="w-full bg-fuud-surface border border-fuud text-fuud rounded-2xl px-4 py-4 text-base outline-none placeholder:text-fuud-muted"
              placeholder="Your name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              maxLength={24}
              autoFocus
            />
            {mode === 'join' && (
              <input
                className="w-full bg-fuud-surface border border-fuud text-fuud rounded-2xl px-4 py-4 text-base outline-none placeholder:text-fuud-muted uppercase tracking-[0.25em] font-bold"
                placeholder="Room code"
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                maxLength={6}
              />
            )}
            <button
              onClick={mode === 'create' ? handleCreate : handleJoin}
              className="w-full bg-accent text-white py-4 rounded-2xl font-bold text-base mt-1"
            >
              {mode === 'create' ? 'Create' : 'Join'}
            </button>
            <button onClick={() => setMode('home')} className="text-fuud-muted text-sm text-center py-2">
              ← Back
            </button>
          </div>
        )}
      </div>
    </main>
  )
}
