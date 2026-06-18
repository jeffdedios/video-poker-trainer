import type { Card, HandRank, VariantId } from './types'

function counts(hand: Card[]): { rankCounts: Map<number, number>; suitCounts: Map<string, number> } {
  const rankCounts = new Map<number, number>()
  const suitCounts = new Map<string, number>()
  for (const c of hand) {
    rankCounts.set(c.rank, (rankCounts.get(c.rank) ?? 0) + 1)
    suitCounts.set(c.suit, (suitCounts.get(c.suit) ?? 0) + 1)
  }
  return { rankCounts, suitCounts }
}

function isFlush(hand: Card[]): boolean {
  return hand.every(c => c.suit === hand[0].suit)
}

function isStraight(hand: Card[]): boolean {
  const ranks = hand.map(c => c.rank).sort((a, b) => a - b)
  // A-2-3-4-5 wheel
  if (ranks.join() === '2,3,4,5,14') return true
  return ranks[4] - ranks[0] === 4 && new Set(ranks).size === 5
}

export function evaluateHand(hand: Card[], variant: VariantId): HandRank {
  const { rankCounts } = counts(hand)
  const flush = isFlush(hand)
  const straight = isStraight(hand)
  const ranks = hand.map(c => c.rank).sort((a, b) => a - b)
  const maxOfAKind = Math.max(...rankCounts.values())

  if (flush && straight && ranks[0] === 10) return 'royal-flush'
  if (flush && straight) return 'straight-flush'

  if (maxOfAKind === 4) {
    const quadRank = [...rankCounts.entries()].find(([, v]) => v === 4)![0]
    const kicker = [...rankCounts.entries()].find(([, v]) => v === 1)![0]

    if (variant === 'double-double-bonus' || variant === 'triple-triple-bonus') {
      if (quadRank === 14) {
        if ([2, 3, 4].includes(kicker)) return 'four-aces-with-kicker'
        return 'four-aces'
      }
      if ([2, 3, 4].includes(quadRank)) {
        if ([14, 2, 3, 4].includes(kicker)) return 'four-2s-3s-4s-with-kicker'
        return 'four-2s-3s-4s'
      }
    }
    if (variant === 'bonus-poker-deluxe') {
      // BPD pays same for all quads
      return 'four-5s-ks'
    }
    return 'four-5s-ks'
  }

  const vals = [...rankCounts.values()].sort((a, b) => b - a)
  if (vals[0] === 3 && vals[1] === 2) return 'full-house'
  if (flush) return 'flush'
  if (straight) return 'straight'
  if (maxOfAKind === 3) return 'three-of-a-kind'
  if (vals[0] === 2 && vals[1] === 2) return 'two-pair'

  // Jacks or better: pair of J, Q, K, A
  if (maxOfAKind === 2) {
    const pairRank = [...rankCounts.entries()].find(([, v]) => v === 2)![0]
    if (pairRank >= 11) return 'jacks-or-better'
  }

  return 'nothing'
}
