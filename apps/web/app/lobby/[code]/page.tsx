'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { QRCodeSVG } from 'qrcode.react'
import { useRoomStore } from '../../../store/roomStore'
import { useSocket } from '../../../hooks/useSocket'

const PACK_OPTIONS = [
  { id: 'demo-jjk',      name: 'Jujutsu Kaisen',    emoji: '💀', grad: 'from-pink-500 to-purple-600' },
  { id: 'demo-bts',      name: 'BTS Members',        emoji: '🎤', grad: 'from-blue-500 to-teal-400' },
  { id: 'demo-valorant', name: 'Valorant Agents',    emoji: '🎮', grad: 'from-amber-500 to-red-500' },
  { id: 'demo-mha',      name: 'My Hero Academia',   emoji: '🦸', grad: 'from-indigo-500 to-pink-500' },
]

export default function LobbyPage() {
  const { code } = useParams<{ code: string }>()
  const room = useRoomStore((s) => s.room)
  const { startGame } = useSocket()
  const [selectedPack, setSelectedPack] = useState('demo-jjk')
  const [joinUrl, setJoinUrl] = useState('')

  useEffect(() => {
    fetch('/api/local-ip')
      .then((r) => r.json())
      .then(({ ip }) => {
        const port = window.location.port || '3000'
        setJoinUrl(`http://${ip}:${port}/join/${code}`)
      })
      .catch(() => setJoinUrl(`${window.location.origin}/join/${code}`))
  }, [code])

  if (!room) {
    return (
      <main className="min-h-screen bg-fuud-bg flex items-center justify-center">
        <p className="text-fuud-muted">Connecting...</p>
      </main>
    )
  }

  const isHost = room.players.find((p) => p.id === room.hostId)?.isHost
  const meIsHost = isHost && room.players[0]?.isHost

  return (
    <main className="min-h-screen bg-fuud-bg flex flex-col max-w-sm mx-auto px-6 pt-10 pb-8">

      {/* Room code + QR */}
      <div className="bg-fuud-surface rounded-3xl p-5 mb-5 text-center shadow-sm">
        <p className="text-fuud-muted text-xs uppercase tracking-widest mb-1">Room Code</p>
        <h1 className="text-5xl font-black text-accent tracking-[0.3em] mb-4">{code}</h1>
        {joinUrl && (
          <div className="flex flex-col items-center gap-2">
            <div className="bg-white p-3 rounded-2xl inline-block">
              <QRCodeSVG value={joinUrl} size={120} />
            </div>
            <p className="text-fuud-muted text-xs">Scan to join on mobile</p>
          </div>
        )}
      </div>

      {/* Players */}
      <div className="mb-5">
        <p className="text-fuud-muted text-xs font-semibold uppercase tracking-widest mb-3">
          Players ({room.players.length}/{room.maxPlayers})
        </p>
        <div className="flex flex-col gap-2">
          {room.players.map((p) => (
            <div key={p.id} className="bg-fuud-surface rounded-2xl px-4 py-3 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-grad-a flex items-center justify-center text-white text-sm font-bold">
                {p.displayName[0].toUpperCase()}
              </div>
              <span className="text-fuud font-medium flex-1">{p.displayName}</span>
              {p.isHost && <span className="text-xs bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 px-2 py-0.5 rounded-full font-semibold">Host 👑</span>}
            </div>
          ))}
        </div>
      </div>

      {/* Pack selection — host only */}
      <div className="mb-6">
        <p className="text-fuud-muted text-xs font-semibold uppercase tracking-widest mb-3">Choose a Pack</p>
        <div className="grid grid-cols-2 gap-3">
          {PACK_OPTIONS.map((pack) => (
            <button
              key={pack.id}
              onClick={() => setSelectedPack(pack.id)}
              className={`bg-gradient-to-br ${pack.grad} rounded-2xl p-4 text-left transition-all ${
                selectedPack === pack.id
                  ? 'ring-2 ring-offset-2 ring-offset-fuud-bg ring-white scale-[1.03]'
                  : 'opacity-70'
              }`}
            >
              <span className="text-2xl block mb-1">{pack.emoji}</span>
              <span className="text-white font-bold text-sm leading-tight block">{pack.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Start / waiting */}
      <div className="mt-auto">
        <button
          onClick={() => startGame(selectedPack)}
          className="w-full bg-accent text-white py-4 rounded-2xl font-bold text-base"
        >
          Start Game
        </button>
        <p className="text-center text-fuud-muted text-xs mt-3">
          {room.players.length < 2 ? 'Waiting for at least 2 players...' : 'Ready to start!'}
        </p>
      </div>
    </main>
  )
}
