import { useState } from 'react'
import type { Card, VariantId } from '../engine/types'
import { rankAllHolds, type HoldOption } from '../engine/ev'
import CardPicker from '../components/CardPicker'
import EVTable from '../components/EVTable'
import CameraCapture from '../components/CameraCapture'

const RANK_LABEL: Record<number, string> = {
  14: 'A', 13: 'K', 12: 'Q', 11: 'J', 10: '10',
  9: '9', 8: '8', 7: '7', 6: '6', 5: '5', 4: '4', 3: '3', 2: '2',
}
const SUIT_SYMBOL: Record<string, string> = {
  spades: '♠', hearts: '♥', diamonds: '♦', clubs: '♣',
}
const RED_SUITS = new Set(['hearts', 'diamonds'])

interface Props {
  variant: VariantId
  bet: number
}

export default function Analyzer({ variant, bet }: Props) {
  const [hand, setHand] = useState<(Card | null)[]>([null, null, null, null, null])
  const [pickerSlot, setPickerSlot] = useState<number | null>(null)
  const [results, setResults] = useState<HoldOption[] | null>(null)
  const [loading, setLoading] = useState(false)
  const [showCamera, setShowCamera] = useState(false)

  const usedCards = hand.filter(Boolean) as Card[]
  const handComplete = hand.every(c => c !== null)

  const analyze = () => {
    if (!handComplete) return
    setLoading(true)
    setTimeout(() => {
      const ranked = rankAllHolds(hand as Card[], variant, bet)
      setResults(ranked)
      setLoading(false)
    }, 10)
  }

  const clearHand = () => {
    setHand([null, null, null, null, null])
    setResults(null)
  }

  const removeCard = (i: number) => {
    const next = [...hand]
    next[i] = null
    setHand(next)
    setResults(null)
  }

  const handleCardsDetected = (cards: Card[]) => {
    setHand(cards)
    setResults(null)
    setShowCamera(false)
    // Auto-analyze after a short delay so cards render first
    setTimeout(() => {
      setLoading(true)
      setTimeout(() => {
        const ranked = rankAllHolds(cards, variant, bet)
        setResults(ranked)
        setLoading(false)
      }, 10)
    }, 300)
  }

  return (
    <div className="flex flex-col gap-4 px-4 py-4">

      {/* Entry options */}
      <div className="flex gap-2">
        <button
          onClick={() => setShowCamera(true)}
          className="flex-1 py-3 bg-green-700 text-white font-bold rounded-xl active:scale-95 transition-transform flex items-center justify-center gap-2"
        >
          <span>📷</span> Scan Hand
        </button>
        <div className="flex-1 py-3 bg-green-800 text-green-400 rounded-xl text-xs flex items-center justify-center text-center leading-tight px-2">
          or tap cards below to enter manually
        </div>
      </div>

      {/* Card slots */}
      <div className="flex justify-center gap-2">
        {hand.map((card, i) => (
          <div key={i} className="flex flex-col items-center gap-1">
            <button
              onClick={() => card ? removeCard(i) : setPickerSlot(i)}
              className={[
                'w-16 h-24 rounded-xl border-2 font-bold transition-all active:scale-95',
                card
                  ? `bg-white border-green-400 ${RED_SUITS.has(card.suit) ? 'text-red-600' : 'text-gray-900'}`
                  : 'bg-green-800 border-dashed border-green-500 text-green-500',
              ].join(' ')}
            >
              {card ? (
                <div className="flex flex-col items-center justify-center h-full gap-1">
                  <span className="text-xs font-bold leading-none">{RANK_LABEL[card.rank]}</span>
                  <span className="text-2xl leading-none">{SUIT_SYMBOL[card.suit]}</span>
                  <span className="text-xs font-bold leading-none rotate-180">{RANK_LABEL[card.rank]}</span>
                </div>
              ) : (
                <span className="text-2xl">+</span>
              )}
            </button>
            {card && (
              <span className="text-xs text-green-400">tap to remove</span>
            )}
          </div>
        ))}
      </div>

      {/* Action buttons */}
      <div className="flex gap-2">
        <button
          onClick={analyze}
          disabled={!handComplete || loading}
          className="flex-1 py-3 bg-yellow-400 text-black font-bold rounded-xl disabled:opacity-50 active:scale-95 transition-transform"
        >
          {loading ? 'Analyzing...' : 'Analyze Hand'}
        </button>
        <button
          onClick={clearHand}
          className="px-4 py-3 bg-green-700 text-white rounded-xl active:scale-95 transition-transform"
        >
          Clear
        </button>
      </div>

      {/* EV Results */}
      {results && (
        <div className="space-y-2">
          <h3 className="text-white font-bold text-sm">
            All hold options — ranked by EV (bet = {bet})
          </h3>
          <EVTable options={results} bet={bet} />
        </div>
      )}

      {/* Card Picker Modal */}
      {pickerSlot !== null && (
        <CardPicker
          usedCards={usedCards}
          onSelect={card => {
            const next = [...hand]
            next[pickerSlot] = card
            setHand(next)
            setPickerSlot(null)
            setResults(null)
          }}
          onClose={() => setPickerSlot(null)}
        />
      )}

      {/* Camera Modal */}
      {showCamera && (
        <CameraCapture
          onCardsDetected={handleCardsDetected}
          onClose={() => setShowCamera(false)}
        />
      )}
    </div>
  )
}
