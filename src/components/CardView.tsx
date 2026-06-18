import type { Card } from '../engine/types'

const RANK_LABEL: Record<number, string> = {
  14: 'A', 13: 'K', 12: 'Q', 11: 'J', 10: '10',
  9: '9', 8: '8', 7: '7', 6: '6', 5: '5', 4: '4', 3: '3', 2: '2',
}

const SUIT_SYMBOL: Record<string, string> = {
  spades: '♠', hearts: '♥', diamonds: '♦', clubs: '♣',
}

const RED_SUITS = new Set(['hearts', 'diamonds'])

interface Props {
  card: Card | null
  held: boolean
  onToggle: () => void
  disabled: boolean
}

export default function CardView({ card, held, onToggle, disabled }: Props) {
  const isRed = card && RED_SUITS.has(card.suit)

  return (
    <div className="flex flex-col items-center gap-1">
      <button
        onClick={onToggle}
        disabled={disabled || !card}
        className={[
          'relative w-16 h-24 rounded-xl border-2 shadow-lg',
          'flex flex-col items-center justify-center select-none',
          'transition-all duration-150 active:scale-95',
          card ? 'bg-white cursor-pointer' : 'bg-gray-700 cursor-default',
          held
            ? 'border-yellow-400 ring-2 ring-yellow-400 scale-105'
            : 'border-gray-300',
          disabled && card ? 'opacity-80 cursor-default' : '',
        ].join(' ')}
      >
        {card && (
          <>
            <span className={`text-xs font-bold leading-none ${isRed ? 'text-red-600' : 'text-gray-900'}`}>
              {RANK_LABEL[card.rank]}
            </span>
            <span className={`text-2xl leading-none ${isRed ? 'text-red-600' : 'text-gray-900'}`}>
              {SUIT_SYMBOL[card.suit]}
            </span>
            <span className={`text-xs font-bold leading-none rotate-180 ${isRed ? 'text-red-600' : 'text-gray-900'}`}>
              {RANK_LABEL[card.rank]}
            </span>
          </>
        )}
      </button>
      <span className={`text-xs font-bold tracking-widest ${held ? 'text-yellow-400' : 'text-transparent'}`}>
        HELD
      </span>
    </div>
  )
}
