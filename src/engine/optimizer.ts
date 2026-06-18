import type { Card, VariantId } from './types'
import { evaluateHand } from './evaluator'
import { getPayout } from './paytables'
import { buildDeck } from './deck'

// Fast EV for gameplay — exact for 0-2 draws, Monte Carlo for 3-5
function computeEVFast(hand: Card[], mask: number, variant: VariantId, bet: number): number {
  const drawSlots: number[] = []
  for (let i = 0; i < 5; i++) {
    if (!(mask & (1 << i))) drawSlots.push(i)
  }

  const usedKeys = new Set(hand.map(c => `${c.rank}-${c.suit}`))
  const remaining = buildDeck().filter(c => !usedKeys.has(`${c.rank}-${c.suit}`))
  const drawCount = drawSlots.length

  if (drawCount === 0) {
    return getPayout(evaluateHand(hand, variant), variant, bet)
  }

  if (drawCount === 1) {
    let total = 0
    const trial = [...hand]
    for (const c of remaining) {
      trial[drawSlots[0]] = c
      total += getPayout(evaluateHand(trial, variant), variant, bet)
    }
    return total / remaining.length
  }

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

  // 3 draws — exact: C(47,3) = 16,215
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

  // 4-5 draws — Monte Carlo with high sample count
  const SAMPLES = drawCount === 4 ? 25000 : 10000
  let total = 0
  const trial = [...hand]
  for (let s = 0; s < SAMPLES; s++) {
    const picked = new Set<number>()
    for (const slot of drawSlots) {
      let ri: number
      do { ri = Math.floor(Math.random() * remaining.length) } while (picked.has(ri))
      picked.add(ri)
      trial[slot] = remaining[ri]
    }
    total += getPayout(evaluateHand(trial, variant), variant, bet)
  }
  return total / SAMPLES
}

export function getOptimalHold(hand: Card[], variant: VariantId, bet: number): boolean[] {
  let bestEV = -1
  let bestMask = 0b11111

  for (let mask = 0; mask < 32; mask++) {
    const ev = computeEVFast(hand, mask, variant, bet)
    if (ev > bestEV) {
      bestEV = ev
      bestMask = mask
    }
  }

  return [0, 1, 2, 3, 4].map(i => !!(bestMask & (1 << i)))
}
