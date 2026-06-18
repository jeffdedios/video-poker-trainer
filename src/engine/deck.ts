import type { Card, Rank, Suit } from './types'

const SUITS: Suit[] = ['spades', 'hearts', 'diamonds', 'clubs']
const RANKS: Rank[] = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]

export function buildDeck(): Card[] {
  const deck: Card[] = []
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({ rank, suit })
    }
  }
  return deck
}

export function shuffle(deck: Card[]): Card[] {
  const d = [...deck]
  for (let i = d.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[d[i], d[j]] = [d[j], d[i]]
  }
  return d
}

export function dealHand(deck: Card[]): { hand: Card[]; remaining: Card[] } {
  return { hand: deck.slice(0, 5), remaining: deck.slice(5) }
}

export function drawCards(hand: Card[], held: boolean[], remaining: Card[]): Card[] {
  const result = [...hand]
  let ri = 0
  for (let i = 0; i < 5; i++) {
    if (!held[i]) {
      result[i] = remaining[ri++]
    }
  }
  return result
}
