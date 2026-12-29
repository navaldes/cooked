import type { BracketEntry, Matchup, Round } from '@fuud/content-schema'
import { v4 as uuid } from 'uuid'

export function createFirstRound(entries: BracketEntry[], timeLimit = 30): Round {
  if (entries.length < 2) throw new Error('Need at least 2 entries')

  const shuffled = [...entries].sort(() => Math.random() - 0.5)
  const matchups: Matchup[] = []

  for (let i = 0; i < shuffled.length - 1; i += 2) {
    matchups.push({
      id: uuid(),
      entryA: shuffled[i],
      entryB: shuffled[i + 1],
    })
  }

  return { number: 1, matchups, status: 'pending', timeLimit }
}

export function resolveRound(
  round: Round,
  votes: Map<string, Map<string, string>>
): Round {
  const resolvedMatchups = round.matchups.map((matchup) => {
    const tally: Record<string, number> = { [matchup.entryA.id]: 0, [matchup.entryB.id]: 0 }

    for (const playerVotes of votes.values()) {
      const vote = playerVotes.get(matchup.id)
      if (vote && tally[vote] !== undefined) tally[vote]++
    }

    const winnerId =
      tally[matchup.entryA.id] >= tally[matchup.entryB.id]
        ? matchup.entryA.id
        : matchup.entryB.id

    return { ...matchup, winnerId }
  })

  return { ...round, matchups: resolvedMatchups, status: 'finished' }
}

export function buildNextRound(finishedRound: Round, timeLimit = 30): Round | null {
  const winners = finishedRound.matchups
    .map((m) => (m.winnerId === m.entryA.id ? m.entryA : m.entryB))

  if (winners.length === 1) return null

  const matchups: Matchup[] = []
  for (let i = 0; i < winners.length - 1; i += 2) {
    matchups.push({ id: uuid(), entryA: winners[i], entryB: winners[i + 1] })
  }

  return {
    number: finishedRound.number + 1,
    matchups,
    status: 'pending',
    timeLimit,
  }
}

export function getChampion(finishedRound: Round): BracketEntry | null {
  if (finishedRound.matchups.length !== 1) return null
  const m = finishedRound.matchups[0]
  if (!m.winnerId) return null
  return m.winnerId === m.entryA.id ? m.entryA : m.entryB
}

export function generateCommentary(champion: BracketEntry, round: number): string {
  const lines = [
    `${champion.name} CLEARS THE BRACKET IN ${round} ROUNDS. NO CONTEST.`,
    `The people have spoken. ${champion.name} is the undisputed champion.`,
    `${round} rounds. Zero losses. ${champion.name} is built different.`,
    `Chat is going INSANE. ${champion.name} takes the crown!`,
    `It's not even close. ${champion.name} dominates the bracket.`,
  ]
  return lines[Math.floor(Math.random() * lines.length)]
}
