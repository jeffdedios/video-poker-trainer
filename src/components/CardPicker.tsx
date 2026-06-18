import type { Card, Rank, Suit } from '../engine/types'

const RANKS: { rank: Rank; label: string }[] = [
  { rank: 14, label: 'A' }, { rank: 13, label: 'K' }, { rank: 12, label: 'Q' },
  { rank: 11, label: 'J' }, { rank: 10, label: '10' }, { rank: 9, label: '9' },
  { rank: 8, label: '8' }, { rank: 7, label: '7' }, { rank: 6, label: '6' },
  { rank: 5, label: '5' }, { rank: 4, label: '4' }, { rank: 3, label: '3' },
  { rank: 2, label: '2' },
]

const SUITS: { suit: Suit; symbol: string; red: boolean }[] = [
  { suit: 'spades', symbol: '♠', red: false },
  { suit: 'hearts', symbol: '♥', red: true },
  { suit: 'diamonds', symbol: '♦', red: true },
  { suit: 'clubs', symbol: '♣', red: false },
]

interface Props {
  usedCards: Card[]
  onSelect: (card: Card) => void
  onClose: () => void
}

export default function CardPicker({ usedCards, onSelect, onClose }: Props) {
  const usedKeys = new Set(usedCards.map(c => `${c.rank}-${c.suit}`))

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-end justify-center" onClick={onClose}>
      <div
        className="bg-green-950 rounded-t-2xl w-full max-w-sm p-4 pb-8"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-3">
          <span className="text-white font-bold">Pick a card</span>
          <button onClick={onClose} className="text-green-300 text-xl">✕</button>
        </div>

        {SUITS.map(({ suit, symbol, red }) => (
          <div key={suit} className="flex gap-1 mb-2">
            <span className={`w-6 text-center text-lg ${red ? 'text-red-400' : 'text-gray-300'}`}>
              {symbol}
            </span>
            <div className="flex flex-wrap gap-1">
              {RANKS.map(({ rank, label }) => {
                const key = `${rank}-${suit}`
                const disabled = usedKeys.has(key)
                return (
                  <button
                    key={key}
                    disabled={disabled}
                    onClick={() => onSelect({ rank, suit })}
                    className={[
                      'w-9 h-9 rounded-lg font-bold text-sm transition-colors',
                      disabled
                        ? 'bg-green-900 text-green-700 cursor-not-allowed'
                        : red
                          ? 'bg-white text-red-600 active:scale-95'
                          : 'bg-white text-gray-900 active:scale-95',
                    ].join(' ')}
                  >
                    {label}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
