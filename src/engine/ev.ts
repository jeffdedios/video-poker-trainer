import type { Card, VariantId } from './types'
import { evaluateHand } from './evaluator'
import { getPayout } from './paytables'
import { buildDeck } from './deck'

export interface HoldOption {
  mask: number          // bitmask 0-31, bit i = hold card i
  heldIndices: number[]
  ev: number
  label: string
}

function maskToLabel(hand: Card[], mask: number): string {
  const RANK: Record<number, string> = {
    14: 'A', 13: 'K', 12: 'Q', 11: 'J', 10: '10',
    9: '9', 8: '8', 7: '7', 6: '6', 5: '5', 4: '4', 3: '3', 2: '2',
  }
  const SUIT: Record<string, string> = {
    spades: '♠', hearts: '♥', diamonds: '♦', clubs: '♣',
  }
  const held: string[] = []
  for (let i = 0; i < 5; i++) {
    if (mask & (1 << i)) held.push(`${RANK[hand[i].rank]}${SUIT[hand[i].suit]}`)
  }
  if (held.length === 0) return 'Draw 5 (hold nothing)'
  if (held.length === 5) return 'Hold all 5'
  return `Hold ${held.join(' ')}`
}

export function computeEV(hand: Card[], mask: number, variant: VariantId, bet: number): number {
  const drawSlots: number[] = []
  for (let i = 0; i < 5; i++) {
    if (!(mask & (1 << i))) drawSlots.push(i)
  }

  const usedKeys = new Set(hand.map(c => `${c.rank}-${c.suit}`))
  const remaining = buildDeck().filter(c => !usedKeys.has(`${c.rank}-${c.suit}`))
  const drawCount = drawSlots.length

  // Hold all 5 — no draw
  if (drawCount === 0) {
    return getPayout(evaluateHand(hand, variant), variant, bet)
  }

  // 1 draw — exact: 47 outcomes
  if (drawCount === 1) {
    let total = 0
    const trial = [...hand]
    for (const c of remaining) {
      trial[drawSlots[0]] = c
      total += getPayout(evaluateHand(trial, variant), variant, bet)
    }
    return total / remaining.length
  }

  // 2 draws — exact: C(47,2) = 1,081 outcomes
  if (drawCount === 2) {
    let total = 0, combos = 0
    const trial = [...hand]
    for (let a = 0; a < remaining.length; a++) {
      for (let b = a + 1; b < remaining.length; b++) {
        trial[drawSlots[0]] = remaining[a]
        trial[drawSlots[1]] = remaining[b]
        total += getPayout(evaluateHand(trial, variant), variant, bet)
        combos++
      }
    }
    return total / combos
  }

  // 3 draws — exact: C(47,3) = 16,215 outcomes
  if (drawCount === 3) {
    let total = 0, combos = 0
    const trial = [...hand]
    for (let a = 0; a < remaining.length; a++) {
      for (let b = a + 1; b < remaining.length; b++) {
        for (let c = b + 1; c < remaining.length; c++) {
          trial[drawSlots[0]] = remaining[a]
          trial[drawSlots[1]] = remaining[b]
          trial[drawSlots[2]] = remaining[c]
          total += getPayout(evaluateHand(trial, variant), variant, bet)
          combos++
        }
      }
    }
    return total / combos
  }

  // 4 draws — exact: C(47,4) = 178,365 outcomes
  if (drawCount === 4) {
    let total = 0, combos = 0
    const trial = [...hand]
    for (let a = 0; a < remaining.length; a++) {
      for (let b = a + 1; b < remaining.length; b++) {
        for (let c = b + 1; c < remaining.length; c++) {
          for (let d = c + 1; d < remaining.length; d++) {
            trial[drawSlots[0]] = remaining[a]
            trial[drawSlots[1]] = remaining[b]
            trial[drawSlots[2]] = remaining[c]
            trial[drawSlots[3]] = remaining[d]
            total += getPayout(evaluateHand(trial, variant), variant, bet)
            combos++
          }
        }
      }
    }
    return total / combos
  }

  // 5 draws — Monte Carlo (C(47,5) = 1.5M is too slow for browser main thread)
  {
    const SAMPLES = 10000
    let total = 0
    const trial = [...hand]
    for (let s = 0; s < SAMPLES; s++) {
      const picked = new Set<number>()
      for (let slot = 0; slot < 5; slot++) {
        let ri: number
        do { ri = Math.floor(Math.random() * remaining.length) } while (picked.has(ri))
        picked.add(ri)
        trial[slot] = remaining[ri]
      }
      total += getPayout(evaluateHand(trial, variant), variant, bet)
    }
    return total / SAMPLES
  }
}

export function rankAllHolds(hand: Card[], variant: VariantId, bet: number): HoldOption[] {
  const options: HoldOption[] = []
  for (let mask = 0; mask < 32; mask++) {
    const ev = computeEV(hand, mask, variant, bet)
    const heldIndices = [0, 1, 2, 3, 4].filter(i => mask & (1 << i))
    options.push({ mask, heldIndices, ev, label: maskToLabel(hand, mask) })
  }
  return options.sort((a, b) => b.ev - a.ev)
}
