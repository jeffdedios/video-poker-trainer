import type { Card, Rank, Suit } from './types'

const RANK_MAP: Record<string, Rank> = {
  'A': 14, 'ACE': 14,
  'K': 13, 'KING': 13,
  'Q': 12, 'QUEEN': 12,
  'J': 11, 'JACK': 11,
  '10': 10, 'T': 10, 'TEN': 10,
  '9': 9, '8': 8, '7': 7, '6': 6,
  '5': 5, '4': 4, '3': 3, '2': 2,
}

const SUIT_MAP: Record<string, Suit> = {
  'SPADES': 'spades', 'SPADE': 'spades', 'S': 'spades', '♠': 'spades',
  'HEARTS': 'hearts', 'HEART': 'hearts', 'H': 'hearts', '♥': 'hearts',
  'DIAMONDS': 'diamonds', 'DIAMOND': 'diamonds', 'D': 'diamonds', '♦': 'diamonds',
  'CLUBS': 'clubs', 'CLUB': 'clubs', 'C': 'clubs', '♣': 'clubs',
}

function parseCards(text: string): Card[] {
  const cards: Card[] = []
  const lines = text.trim().split('\n')

  for (const line of lines) {
    const clean = line.trim().replace(/^\d+[\.\)]\s*/, '') // strip leading "1. " or "1) "

    // Match patterns like: "A of spades", "7 of hearts", "J of clubs"
    const ofMatch = clean.match(/^(A|K|Q|J|10|[2-9])\s+of\s+(\w+)/i)
    if (ofMatch) {
      const rank = RANK_MAP[ofMatch[1].toUpperCase()]
      const suit = SUIT_MAP[ofMatch[2].toUpperCase()]
      if (rank && suit) { cards.push({ rank, suit }); continue }
    }

    // Match shorthand like: "7H", "AS", "10D", "JC"
    const shortMatch = clean.match(/^(A|K|Q|J|10|[2-9])(S|H|D|C|♠|♥|♦|♣)$/i)
    if (shortMatch) {
      const rank = RANK_MAP[shortMatch[1].toUpperCase()]
      const suit = SUIT_MAP[shortMatch[2].toUpperCase()]
      if (rank && suit) { cards.push({ rank, suit }); continue }
    }

    // Match "rank: X, suit: Y" style
    const kvMatch = clean.match(/rank[:\s]+(\w+).*suit[:\s]+(\w+)/i)
    if (kvMatch) {
      const rank = RANK_MAP[kvMatch[1].toUpperCase()]
      const suit = SUIT_MAP[kvMatch[2].toUpperCase()]
      if (rank && suit) { cards.push({ rank, suit }); continue }
    }

    if (cards.length === 5) break
  }

  return cards
}

export async function identifyCardsFromImage(
  imageDataUrl: string,
  apiKey: string
): Promise<Card[]> {
  const base64 = imageDataUrl.split(',')[1]
  const mediaType = imageDataUrl.split(';')[0].split(':')[1] as
    'image/jpeg' | 'image/png' | 'image/webp'

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 150,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              source: { type: 'base64', media_type: mediaType, data: base64 },
            },
            {
              type: 'text',
              text: `Look at this image and find the 5 playing cards (ignore any paytable, scoreboard, or UI elements — only identify the actual card faces).

List each card on its own line in this exact format:
RANK of SUIT

Rules:
- RANK must be one of: A K Q J 10 9 8 7 6 5 4 3 2
- SUIT must be one of: spades hearts diamonds clubs
- List cards left to right as they appear
- Output exactly 5 lines, nothing else

Example output:
7 of hearts
J of spades
4 of hearts
7 of diamonds
A of spades`,
            },
          ],
        },
      ],
    }),
  })

  if (!response.ok) {
    const err = await response.json().catch(() => ({}))
    throw new Error((err as any)?.error?.message ?? `API error ${response.status}`)
  }

  const data = await response.json()
  const text = data.content?.[0]?.text ?? ''
  const cards = parseCards(text)

  if (cards.length !== 5) {
    throw new Error(`Detected ${cards.length} of 5 cards. Make sure all 5 card faces are clearly visible and try again.`)
  }

  return cards
}
