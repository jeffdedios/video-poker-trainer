export type Suit = 'spades' | 'hearts' | 'diamonds' | 'clubs'
export type Rank = 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14

export interface Card {
  rank: Rank
  suit: Suit
}

export type HandRank =
  | 'royal-flush'
  | 'straight-flush'
  | 'four-aces-with-kicker'
  | 'four-2s-3s-4s-with-kicker'
  | 'four-aces'
  | 'four-2s-3s-4s'
  | 'four-5s-ks'
  | 'full-house'
  | 'flush'
  | 'straight'
  | 'three-of-a-kind'
  | 'two-pair'
  | 'jacks-or-better'
  | 'nothing'

export type VariantId = 'double-double-bonus' | 'bonus-poker-deluxe' | 'triple-triple-bonus'

export interface PayEntry {
  hand: HandRank
  label: string
  payout: number
}

export type Paytable = PayEntry[]

export interface GameState {
  deck: Card[]
  hand: Card[]
  held: boolean[]
  phase: 'deal' | 'draw' | 'result'
  credits: number
  bet: number
  lastHandRank: HandRank | null
  lastPayout: number
  variant: VariantId
  originalHand: Card[]
  optimalHeld: boolean[] | null
  madeOptimalPlay: boolean | null
}
