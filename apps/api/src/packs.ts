import type { Pack } from '@fuud/content-schema'

export const PACKS: Pack[] = [
  {
    id: 'demo-jjk',
    name: 'Jujutsu Kaisen',
    fandom: 'anime',
    entries: [
      { id: 'gojo',    name: 'Gojo Satoru',      fandom: 'anime' },
      { id: 'sukuna',  name: 'Ryomen Sukuna',     fandom: 'anime' },
      { id: 'yuji',    name: 'Yuji Itadori',      fandom: 'anime' },
      { id: 'megumi',  name: 'Megumi Fushiguro',  fandom: 'anime' },
      { id: 'nobara',  name: 'Nobara Kugisaki',   fandom: 'anime' },
      { id: 'nanami',  name: 'Kento Nanami',      fandom: 'anime' },
      { id: 'toji',    name: 'Toji Fushiguro',    fandom: 'anime' },
      { id: 'yuta',    name: 'Yuta Okkotsu',      fandom: 'anime' },
    ],
  },
  {
    id: 'demo-bts',
    name: 'BTS Members',
    fandom: 'kpop',
    entries: [
      { id: 'rm',      name: 'RM',       fandom: 'kpop' },
      { id: 'jin',     name: 'Jin',      fandom: 'kpop' },
      { id: 'suga',    name: 'Suga',     fandom: 'kpop' },
      { id: 'jhope',   name: 'J-Hope',   fandom: 'kpop' },
      { id: 'jimin',   name: 'Jimin',    fandom: 'kpop' },
      { id: 'v',       name: 'V',        fandom: 'kpop' },
      { id: 'jk',      name: 'Jungkook', fandom: 'kpop' },
      { id: 'army',    name: 'ARMY',     fandom: 'kpop' },
    ],
  },
  {
    id: 'demo-valorant',
    name: 'Valorant Agents',
    fandom: 'gaming',
    entries: [
      { id: 'jett',    name: 'Jett',     fandom: 'gaming' },
      { id: 'reyna',   name: 'Reyna',    fandom: 'gaming' },
      { id: 'raze',    name: 'Raze',     fandom: 'gaming' },
      { id: 'neon',    name: 'Neon',     fandom: 'gaming' },
      { id: 'phoenix', name: 'Phoenix',  fandom: 'gaming' },
      { id: 'sage',    name: 'Sage',     fandom: 'gaming' },
      { id: 'omen',    name: 'Omen',     fandom: 'gaming' },
      { id: 'cypher',  name: 'Cypher',   fandom: 'gaming' },
    ],
  },
  {
    id: 'demo-mha',
    name: 'My Hero Academia',
    fandom: 'anime',
    entries: [
      { id: 'deku',     name: 'Deku',           fandom: 'anime' },
      { id: 'bakugo',   name: 'Bakugo',         fandom: 'anime' },
      { id: 'todoroki', name: 'Todoroki',       fandom: 'anime' },
      { id: 'allmight', name: 'All Might',      fandom: 'anime' },
      { id: 'uraraka',  name: 'Uraraka',        fandom: 'anime' },
      { id: 'iida',     name: 'Iida',           fandom: 'anime' },
      { id: 'hawks',    name: 'Hawks',          fandom: 'anime' },
      { id: 'endeavor', name: 'Endeavor',       fandom: 'anime' },
    ],
  },
]

export const PACK_META = PACKS.map(({ id, name, fandom, entries }) => ({
  id,
  name,
  fandom,
  entryCount: entries.length,
}))

export function getPackById(id: string): Pack | undefined {
  return PACKS.find((p) => p.id === id)
}
