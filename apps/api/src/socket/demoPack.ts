import type { Pack } from '@fuud/content-schema'

// Seed pack for Phase 1 — no real images needed yet
export const DEMO_PACK: Pack = {
  id: 'demo-jjk',
  name: 'Jujutsu Kaisen',
  fandom: 'anime',
  entries: [
    { id: 'gojo',    name: 'Gojo Satoru',    fandom: 'anime' },
    { id: 'sukuna',  name: 'Ryomen Sukuna',  fandom: 'anime' },
    { id: 'yuji',    name: 'Yuji Itadori',   fandom: 'anime' },
    { id: 'megumi',  name: 'Megumi Fushiguro', fandom: 'anime' },
    { id: 'nobara',  name: 'Nobara Kugisaki', fandom: 'anime' },
    { id: 'nanami',  name: 'Kento Nanami',   fandom: 'anime' },
    { id: 'toji',    name: 'Toji Fushiguro', fandom: 'anime' },
    { id: 'yuta',    name: 'Yuta Okkotsu',   fandom: 'anime' },
  ],
}
