import type { VariantId } from './types'

export interface HandRecord {
  timestamp: number
  variant: VariantId
  bet: number
  payout: number
  handRank: string
  wasOptimal: boolean
}

export interface Stats {
  hands: HandRecord[]
  credits: number
}

const STORAGE_KEY = 'vp-trainer-stats'

export function loadStats(): Stats {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {}
  return { hands: [], credits: 1000 }
}

export function saveStats(stats: Stats): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stats))
  } catch {}
}

export function recordHand(stats: Stats, record: HandRecord): Stats {
  const next: Stats = {
    hands: [...stats.hands, record],
    credits: stats.credits - record.bet + record.payout,
  }
  saveStats(next)
  return next
}

export function resetStats(currentCredits: number): Stats {
  const fresh: Stats = { hands: [], credits: currentCredits }
  saveStats(fresh)
  return fresh
}

// ── Derived metrics ──────────────────────────────────────────

export interface DerivedStats {
  handsPlayed: number
  netCredits: number
  winRate: number          // % hands with payout > 0
  errorRate: number        // % hands where play was suboptimal
  avgBet: number
  biggestWin: number
  currentStreak: { type: 'win' | 'loss'; count: number }
  byVariant: Record<string, { hands: number; net: number; errors: number }>
  recentHands: HandRecord[]
  handRankCounts: Record<string, number>
}

export function deriveStats(stats: Stats, startingCredits: number): DerivedStats {
  const { hands } = stats
  if (hands.length === 0) {
    return {
      handsPlayed: 0,
      netCredits: 0,
      winRate: 0,
      errorRate: 0,
      avgBet: 0,
      biggestWin: 0,
      currentStreak: { type: 'win', count: 0 },
      byVariant: {},
      recentHands: [],
      handRankCounts: {},
    }
  }

  const wins = hands.filter(h => h.payout > 0)
  const errors = hands.filter(h => !h.wasOptimal)
  const totalBet = hands.reduce((s, h) => s + h.bet, 0)
  const biggestWin = Math.max(...hands.map(h => h.payout))

  // Current streak
  let streakType: 'win' | 'loss' = hands[hands.length - 1].payout > 0 ? 'win' : 'loss'
  let streakCount = 0
  for (let i = hands.length - 1; i >= 0; i--) {
    const isWin = hands[i].payout > 0
    if ((streakType === 'win') === isWin) streakCount++
    else break
  }

  // By variant
  const byVariant: Record<string, { hands: number; net: number; errors: number }> = {}
  for (const h of hands) {
    if (!byVariant[h.variant]) byVariant[h.variant] = { hands: 0, net: 0, errors: 0 }
    byVariant[h.variant].hands++
    byVariant[h.variant].net += h.payout - h.bet
    if (!h.wasOptimal) byVariant[h.variant].errors++
  }

  // Hand rank frequency
  const handRankCounts: Record<string, number> = {}
  for (const h of hands) {
    if (h.handRank !== 'nothing') {
      handRankCounts[h.handRank] = (handRankCounts[h.handRank] ?? 0) + 1
    }
  }

  return {
    handsPlayed: hands.length,
    netCredits: stats.credits - startingCredits,
    winRate: (wins.length / hands.length) * 100,
    errorRate: (errors.length / hands.length) * 100,
    avgBet: totalBet / hands.length,
    biggestWin,
    currentStreak: { type: streakType, count: streakCount },
    byVariant,
    recentHands: hands.slice(-20).reverse(),
    handRankCounts,
  }
}
