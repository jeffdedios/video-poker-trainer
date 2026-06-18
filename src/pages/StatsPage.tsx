import type { Stats } from '../engine/stats'
import { deriveStats, resetStats } from '../engine/stats'

const VARIANT_LABELS: Record<string, string> = {
  'double-double-bonus': 'Double Double Bonus',
  'bonus-poker-deluxe': 'Bonus Poker Deluxe',
  'triple-triple-bonus': 'Triple Triple Bonus',
}

const HAND_LABELS: Record<string, string> = {
  'royal-flush': 'Royal Flush',
  'straight-flush': 'Straight Flush',
  'four-aces-with-kicker': 'Four Aces + kicker',
  'four-2s-3s-4s-with-kicker': 'Four 2-4 + kicker',
  'four-aces': 'Four Aces',
  'four-2s-3s-4s': 'Four 2s-4s',
  'four-5s-ks': 'Four 5s-Ks',
  'full-house': 'Full House',
  'flush': 'Flush',
  'straight': 'Straight',
  'three-of-a-kind': 'Three of a Kind',
  'two-pair': 'Two Pair',
  'jacks-or-better': 'Jacks or Better',
}

interface Props {
  stats: Stats
  startingCredits: number
  currentCredits: number
  onReset: (newStats: Stats) => void
}

function StatCard({ label, value, sub, color = 'text-white' }: {
  label: string; value: string; sub?: string; color?: string
}) {
  return (
    <div className="bg-green-800 rounded-xl p-3 flex flex-col gap-0.5">
      <div className="text-green-400 text-xs">{label}</div>
      <div className={`font-bold text-xl ${color}`}>{value}</div>
      {sub && <div className="text-green-400 text-xs">{sub}</div>}
    </div>
  )
}

export default function StatsPage({ stats, startingCredits, currentCredits, onReset }: Props) {
  const d = deriveStats(stats, startingCredits)

  const confirmReset = () => {
    if (confirm('Reset all stats? This cannot be undone.')) {
      onReset(resetStats(currentCredits))
    }
  }

  if (d.handsPlayed === 0) {
    return (
      <div className="flex flex-col items-center justify-center flex-1 gap-3 px-6 text-center">
        <div className="text-5xl">🃏</div>
        <div className="text-white font-bold text-lg">No hands played yet</div>
        <div className="text-green-400 text-sm">Play some hands and your stats will appear here</div>
      </div>
    )
  }

  const netColor = d.netCredits >= 0 ? 'text-green-400' : 'text-red-400'
  const netSign = d.netCredits >= 0 ? '+' : ''
  const errorColor = d.errorRate < 10 ? 'text-green-400' : d.errorRate < 25 ? 'text-yellow-400' : 'text-red-400'

  return (
    <div className="flex flex-col gap-4 px-4 py-4 overflow-y-auto">

      {/* Key metrics grid */}
      <div className="grid grid-cols-2 gap-2">
        <StatCard label="Hands Played" value={d.handsPlayed.toString()} />
        <StatCard
          label="Net Credits"
          value={`${netSign}${d.netCredits}`}
          color={netColor}
        />
        <StatCard
          label="Win Rate"
          value={`${d.winRate.toFixed(1)}%`}
          sub="hands with any payout"
        />
        <StatCard
          label="Error Rate"
          value={`${d.errorRate.toFixed(1)}%`}
          sub="suboptimal holds"
          color={errorColor}
        />
        <StatCard
          label="Biggest Win"
          value={d.biggestWin.toString()}
          sub="credits in one hand"
        />
        <StatCard
          label="Current Streak"
          value={d.currentStreak.count === 0 ? '—' : `${d.currentStreak.count}`}
          sub={d.currentStreak.count > 0 ? `${d.currentStreak.type}s in a row` : ''}
          color={d.currentStreak.type === 'win' ? 'text-green-400' : 'text-red-400'}
        />
      </div>

      {/* Error rate bar */}
      <div className="bg-green-800 rounded-xl p-3">
        <div className="flex justify-between text-xs mb-2">
          <span className="text-green-400">Optimal play accuracy</span>
          <span className="text-white font-bold">{(100 - d.errorRate).toFixed(1)}%</span>
        </div>
        <div className="h-3 bg-green-900 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all"
            style={{
              width: `${100 - d.errorRate}%`,
              background: d.errorRate < 10 ? '#4ade80' : d.errorRate < 25 ? '#facc15' : '#f87171',
            }}
          />
        </div>
        <div className="flex justify-between text-xs mt-1 text-green-600">
          <span>Needs work</span>
          <span>Expert</span>
        </div>
      </div>

      {/* By variant */}
      {Object.keys(d.byVariant).length > 0 && (
        <div className="bg-green-800 rounded-xl p-3">
          <div className="text-green-400 text-xs mb-2">By Variant</div>
          {Object.entries(d.byVariant).map(([vid, v]) => (
            <div key={vid} className="flex justify-between items-center py-1 border-b border-green-700 last:border-0">
              <div>
                <div className="text-white text-xs font-medium">{VARIANT_LABELS[vid] ?? vid}</div>
                <div className="text-green-500 text-xs">{v.hands} hands · {((v.errors / v.hands) * 100).toFixed(0)}% errors</div>
              </div>
              <div className={`text-sm font-bold ${v.net >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {v.net >= 0 ? '+' : ''}{v.net}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Winning hands frequency */}
      {Object.keys(d.handRankCounts).length > 0 && (
        <div className="bg-green-800 rounded-xl p-3">
          <div className="text-green-400 text-xs mb-2">Winning Hands Hit</div>
          {Object.entries(d.handRankCounts)
            .sort((a, b) => b[1] - a[1])
            .map(([rank, count]) => (
              <div key={rank} className="flex justify-between items-center py-0.5">
                <span className="text-green-200 text-xs">{HAND_LABELS[rank] ?? rank}</span>
                <span className="text-white text-xs font-bold">{count}×</span>
              </div>
            ))}
        </div>
      )}

      {/* Recent hands */}
      <div className="bg-green-800 rounded-xl p-3">
        <div className="text-green-400 text-xs mb-2">Recent Hands</div>
        {d.recentHands.map((h, i) => {
          const label = HAND_LABELS[h.handRank] ?? 'No Win'
          const net = h.payout - h.bet
          return (
            <div key={i} className="flex justify-between items-center py-1 border-b border-green-700 last:border-0">
              <div className="flex items-center gap-2">
                <span className={`text-xs ${h.wasOptimal ? 'text-green-400' : 'text-red-400'}`}>
                  {h.wasOptimal ? '✓' : '✗'}
                </span>
                <div>
                  <div className="text-white text-xs">{label}</div>
                  <div className="text-green-500 text-xs">{VARIANT_LABELS[h.variant]?.split(' ')[0]}</div>
                </div>
              </div>
              <span className={`text-xs font-bold ${net >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {net >= 0 ? '+' : ''}{net}
              </span>
            </div>
          )
        })}
      </div>

      {/* Reset */}
      <button
        onClick={confirmReset}
        className="w-full py-3 bg-red-900 text-red-300 rounded-xl text-sm font-medium active:scale-95 transition-transform"
      >
        Reset All Stats
      </button>

      <div className="h-4" />
    </div>
  )
}
