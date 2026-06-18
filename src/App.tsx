import { useState, useCallback } from 'react'
import type { GameState, VariantId } from './engine/types'
import { buildDeck, shuffle, dealHand, drawCards } from './engine/deck'
import { evaluateHand } from './engine/evaluator'
import { getPayout, PAYTABLES } from './engine/paytables'
import { getOptimalHold } from './engine/optimizer'
import { loadStats, recordHand } from './engine/stats'
import type { Stats } from './engine/stats'
import CardView from './components/CardView'
import PaytableView from './components/PaytableView'
import Analyzer from './pages/Analyzer'
import StatsPage from './pages/StatsPage'

type AppMode = 'play' | 'analyze' | 'stats'

const STARTING_CREDITS = 1000

const VARIANTS: { id: VariantId; label: string }[] = [
  { id: 'double-double-bonus', label: 'Double Double Bonus' },
  { id: 'bonus-poker-deluxe', label: 'Bonus Poker Deluxe' },
  { id: 'triple-triple-bonus', label: 'Triple Triple Bonus' },
]

function initialState(variant: VariantId): GameState {
  return {
    deck: [],
    hand: [],
    originalHand: [],
    held: [false, false, false, false, false],
    phase: 'deal',
    credits: 1000,
    bet: 5,
    lastHandRank: null,
    lastPayout: 0,
    variant,
    optimalHeld: null,
    madeOptimalPlay: null,
  }
}

export default function App() {
  const [state, setState] = useState<GameState>(() => {
    const saved = loadStats()
    return { ...initialState('double-double-bonus'), credits: saved.credits }
  })
  const [showPaytable, setShowPaytable] = useState(true)
  const [mode, setMode] = useState<AppMode>('play')
  const [stats, setStats] = useState<Stats>(() => loadStats())

  const deal = useCallback(() => {
    const deck = shuffle(buildDeck())
    const { hand, remaining } = dealHand(deck)
    setState(s => ({
      ...s,
      deck: remaining,
      hand,
      originalHand: [],
      held: [false, false, false, false, false],
      phase: 'draw',
      lastHandRank: null,
      lastPayout: 0,
      optimalHeld: null,
      madeOptimalPlay: null,
      credits: s.credits - s.bet,
    }))
  }, [])

  const draw = useCallback(() => {
    setState(s => {
      const optimal = getOptimalHold(s.hand, s.variant, s.bet)
      const finalHand = drawCards(s.hand, s.held, s.deck)
      const handRank = evaluateHand(finalHand, s.variant)
      const payout = getPayout(handRank, s.variant, s.bet)
      const madeOptimal = s.held.every((h, i) => h === optimal[i])

      setStats(prev => recordHand(prev, {
        timestamp: Date.now(),
        variant: s.variant,
        bet: s.bet,
        payout,
        handRank,
        wasOptimal: madeOptimal,
      }))

      return {
        ...s,
        originalHand: s.hand,
        hand: finalHand,
        phase: 'result',
        lastHandRank: handRank,
        lastPayout: payout,
        credits: s.credits + payout,
        optimalHeld: optimal,
        madeOptimalPlay: madeOptimal,
      }
    })
  }, [])

  const toggleHeld = useCallback((i: number) => {
    if (state.phase !== 'draw') return
    setState(s => {
      const held = [...s.held]
      held[i] = !held[i]
      return { ...s, held }
    })
  }, [state.phase])

  const setVariant = (id: VariantId) => setState(initialState(id))
  const setBet = (bet: number) => setState(s => ({ ...s, bet }))

  const handLabel = state.lastHandRank
    ? PAYTABLES[state.variant].find(e => e.hand === state.lastHandRank)?.label ?? ''
    : ''

  return (
    <div className="flex flex-col min-h-screen max-w-sm mx-auto bg-green-900 text-white">

      {/* Mode Tabs */}
      <div className="flex bg-green-950 border-b border-green-800">
        {([
          { id: 'play', label: '🃏 Play' },
          { id: 'analyze', label: '🔍 Analyze' },
          { id: 'stats', label: '📊 Stats' },
        ] as { id: AppMode; label: string }[]).map(m => (
          <button
            key={m.id}
            onClick={() => setMode(m.id)}
            className={[
              'flex-1 py-3 font-bold text-sm transition-colors',
              mode === m.id ? 'text-yellow-400 border-b-2 border-yellow-400' : 'text-green-400',
            ].join(' ')}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Variant Tabs */}
      <div className="flex text-xs border-b border-green-700">
        {VARIANTS.map(v => (
          <button
            key={v.id}
            onClick={() => setVariant(v.id)}
            className={[
              'flex-1 py-2 px-1 text-center transition-colors',
              state.variant === v.id
                ? 'bg-green-700 text-yellow-400 font-bold'
                : 'text-green-300',
            ].join(' ')}
          >
            {v.label}
          </button>
        ))}
      </div>

      {/* Analyzer mode */}
      {mode === 'analyze' && (
        <Analyzer variant={state.variant} bet={state.bet} />
      )}

      {/* Stats mode */}
      {mode === 'stats' && (
        <StatsPage
          stats={stats}
          startingCredits={STARTING_CREDITS}
          currentCredits={state.credits}
          onReset={newStats => {
            setStats(newStats)
            setState(s => ({ ...s, credits: newStats.credits }))
          }}
        />
      )}

      {/* Play mode */}
      {mode === 'play' && <>

      <div className="flex items-center justify-between px-4 py-2 bg-green-950">
        <div className="text-yellow-400 font-bold text-sm">
          Credits: <span className="text-white">{state.credits}</span>
        </div>
        <div className="text-yellow-400 font-bold text-sm">
          Bet: <span className="text-white">{state.bet}</span>
        </div>
      </div>

      {/* Paytable Toggle */}
      <button
        onClick={() => setShowPaytable(p => !p)}
        className="text-xs text-green-300 py-1 text-center"
      >
        {showPaytable ? '▲ Hide Paytable' : '▼ Show Paytable'}
      </button>

      {showPaytable && (
        <div className="px-3 pb-2">
          <PaytableView variant={state.variant} activeHand={state.lastHandRank} bet={state.bet} />
        </div>
      )}

      {/* Result Banner */}
      {state.phase === 'result' && (
        <div className={[
          'mx-4 rounded-lg p-3 text-center',
          state.lastPayout > 0 ? 'bg-yellow-500 text-black' : 'bg-gray-700 text-white',
        ].join(' ')}>
          <div className="font-bold text-lg">{handLabel || 'No Win'}</div>
          {state.lastPayout > 0 && (
            <div className="text-sm">+{state.lastPayout} credits</div>
          )}
          {state.madeOptimalPlay === false && (
            <div className="mt-1 text-xs bg-red-600 text-white rounded px-2 py-1">
              Suboptimal play — optimal hold shown in green
            </div>
          )}
          {state.madeOptimalPlay === true && (
            <div className="mt-1 text-xs bg-green-600 text-white rounded px-2 py-1">
              Optimal play!
            </div>
          )}
        </div>
      )}

      {/* Cards */}
      <div className="flex justify-center gap-2 px-3 py-6">
        {[0, 1, 2, 3, 4].map(i => {
          const shouldHaveHeld = state.phase === 'result' && state.optimalHeld?.[i] && !state.held[i]
          const shouldNotHaveHeld = state.phase === 'result' && !state.optimalHeld?.[i] && state.held[i]
          // In result phase show the drawn hand; optimal feedback uses originalHand position
          const displayCard = state.phase === 'result' ? state.hand[i] : state.hand[i]

          return (
            <div key={i} className="relative">
              {shouldHaveHeld && (
                <div className="absolute -top-5 left-1/2 -translate-x-1/2 text-xs text-green-400 font-bold whitespace-nowrap">
                  SHOULD HOLD
                </div>
              )}
              {shouldNotHaveHeld && (
                <div className="absolute -top-5 left-1/2 -translate-x-1/2 text-xs text-red-400 font-bold whitespace-nowrap">
                  WRONG HOLD
                </div>
              )}
              <CardView
                card={displayCard ?? null}
                held={state.held[i]}
                onToggle={() => toggleHeld(i)}
                disabled={state.phase !== 'draw'}
              />
            </div>
          )
        })}
      </div>

      {/* Optimal hand overlay — shown after draw when play was suboptimal */}
      {state.phase === 'result' && state.madeOptimalPlay === false && (
        <div className="px-3 pb-2">
          <div className="text-xs text-green-300 text-center mb-1">Optimal holds from your dealt hand:</div>
          <div className="flex justify-center gap-2">
            {[0, 1, 2, 3, 4].map(i => (
              <CardView
                key={i}
                card={state.originalHand[i] ?? null}
                held={state.optimalHeld?.[i] ?? false}
                onToggle={() => {}}
                disabled={true}
              />
            ))}
          </div>
        </div>
      )}

      {/* Bottom Controls */}
      <div className="mt-auto px-4 pb-8 space-y-3">

        {/* Bet selector */}
        <div className="flex justify-center gap-2">
          {[1, 2, 3, 4, 5].map(b => (
            <button
              key={b}
              onClick={() => setBet(b)}
              disabled={state.phase === 'draw'}
              className={[
                'w-10 h-10 rounded-full font-bold text-sm transition-colors',
                state.bet === b
                  ? 'bg-yellow-400 text-black'
                  : 'bg-green-700 text-white',
                state.phase === 'draw' ? 'opacity-50' : '',
              ].join(' ')}
            >
              {b}
            </button>
          ))}
        </div>

        {/* Deal / Draw button */}
        {state.phase === 'deal' || state.phase === 'result' ? (
          <button
            onClick={deal}
            disabled={state.credits < state.bet}
            className="w-full py-4 bg-yellow-400 text-black font-bold text-xl rounded-2xl active:scale-95 transition-transform shadow-lg disabled:opacity-50"
          >
            DEAL
          </button>
        ) : (
          <button
            onClick={draw}
            className="w-full py-4 bg-red-500 text-white font-bold text-xl rounded-2xl active:scale-95 transition-transform shadow-lg"
          >
            DRAW
          </button>
        )}
      </div>
      </>}
    </div>
  )
}
