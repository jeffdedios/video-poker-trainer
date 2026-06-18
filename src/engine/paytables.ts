import type { Paytable, VariantId } from './types'

const DOUBLE_DOUBLE_BONUS: Paytable = [
  { hand: 'royal-flush', label: 'Royal Flush', payout: 800 },
  { hand: 'straight-flush', label: 'Straight Flush', payout: 50 },
  { hand: 'four-aces-with-kicker', label: 'Four Aces + 2/3/4', payout: 400 },
  { hand: 'four-2s-3s-4s-with-kicker', label: 'Four 2s-4s + A/2/3/4', payout: 160 },
  { hand: 'four-aces', label: 'Four Aces', payout: 160 },
  { hand: 'four-2s-3s-4s', label: 'Four 2s, 3s, 4s', payout: 80 },
  { hand: 'four-5s-ks', label: 'Four 5s-Ks', payout: 50 },
  { hand: 'full-house', label: 'Full House', payout: 9 },
  { hand: 'flush', label: 'Flush', payout: 6 },
  { hand: 'straight', label: 'Straight', payout: 4 },
  { hand: 'three-of-a-kind', label: 'Three of a Kind', payout: 3 },
  { hand: 'two-pair', label: 'Two Pair', payout: 1 },
  { hand: 'jacks-or-better', label: 'Jacks or Better', payout: 1 },
  { hand: 'nothing', label: 'No Win', payout: 0 },
]

const BONUS_POKER_DELUXE: Paytable = [
  { hand: 'royal-flush', label: 'Royal Flush', payout: 800 },
  { hand: 'straight-flush', label: 'Straight Flush', payout: 50 },
  { hand: 'four-aces-with-kicker', label: 'Four of a Kind', payout: 80 },
  { hand: 'four-2s-3s-4s-with-kicker', label: 'Four of a Kind', payout: 80 },
  { hand: 'four-aces', label: 'Four of a Kind', payout: 80 },
  { hand: 'four-2s-3s-4s', label: 'Four of a Kind', payout: 80 },
  { hand: 'four-5s-ks', label: 'Four of a Kind', payout: 80 },
  { hand: 'full-house', label: 'Full House', payout: 8 },
  { hand: 'flush', label: 'Flush', payout: 5 },
  { hand: 'straight', label: 'Straight', payout: 4 },
  { hand: 'three-of-a-kind', label: 'Three of a Kind', payout: 3 },
  { hand: 'two-pair', label: 'Two Pair', payout: 1 },
  { hand: 'jacks-or-better', label: 'Jacks or Better', payout: 1 },
  { hand: 'nothing', label: 'No Win', payout: 0 },
]

const TRIPLE_TRIPLE_BONUS: Paytable = [
  { hand: 'royal-flush', label: 'Royal Flush', payout: 800 },
  { hand: 'straight-flush', label: 'Straight Flush', payout: 100 },
  { hand: 'four-aces-with-kicker', label: 'Four Aces + 2/3/4', payout: 800 },
  { hand: 'four-2s-3s-4s-with-kicker', label: 'Four 2s-4s + A/2/3/4', payout: 400 },
  { hand: 'four-aces', label: 'Four Aces', payout: 240 },
  { hand: 'four-2s-3s-4s', label: 'Four 2s, 3s, 4s', payout: 120 },
  { hand: 'four-5s-ks', label: 'Four 5s-Ks', payout: 75 },
  { hand: 'full-house', label: 'Full House', payout: 9 },
  { hand: 'flush', label: 'Flush', payout: 5 },
  { hand: 'straight', label: 'Straight', payout: 4 },
  { hand: 'three-of-a-kind', label: 'Three of a Kind', payout: 2 },
  { hand: 'two-pair', label: 'Two Pair', payout: 1 },
  { hand: 'jacks-or-better', label: 'Jacks or Better', payout: 1 },
  { hand: 'nothing', label: 'No Win', payout: 0 },
]

export const PAYTABLES: Record<VariantId, Paytable> = {
  'double-double-bonus': DOUBLE_DOUBLE_BONUS,
  'bonus-poker-deluxe': BONUS_POKER_DELUXE,
  'triple-triple-bonus': TRIPLE_TRIPLE_BONUS,
}

export function getPayout(handRank: string, variant: VariantId, bet: number): number {
  const entry = PAYTABLES[variant].find(e => e.hand === handRank)
  return (entry?.payout ?? 0) * bet
}
