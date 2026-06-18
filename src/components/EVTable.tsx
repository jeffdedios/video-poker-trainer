import type { HoldOption } from '../engine/ev'

const RED_SUITS = new Set(['♥', '♦'])

function ColoredLabel({ label, isOptimal }: { label: string; isOptimal: boolean }) {
  // Split on suit symbols and colorize them
  const parts = label.split(/(♠|♥|♦|♣)/)
  return (
    <span className="text-xs">
      {parts.map((part, i) => {
        if (RED_SUITS.has(part)) {
          return <span key={i} className={isOptimal ? 'text-red-600' : 'text-red-400'}>{part}</span>
        }
        if (part === '♠' || part === '♣') {
          return <span key={i} className={isOptimal ? 'text-gray-900' : 'text-gray-300'}>{part}</span>
        }
        return <span key={i}>{part}</span>
      })}
    </span>
  )
}

interface Props {
  options: HoldOption[]
  bet: number
}

export default function EVTable({ options, bet }: Props) {
  const best = options[0]?.ev ?? 0

  return (
    <div className="w-full space-y-1 text-sm">
      {options.map((opt, idx) => {
        const isOptimal = idx === 0
        const evRatio = best > 0 ? opt.ev / best : 0
        return (
          <div
            key={opt.mask}
            className={[
              'flex justify-between items-center px-3 py-2 rounded-lg',
              isOptimal ? 'bg-yellow-400 text-black font-bold' : 'bg-green-800 text-green-100',
            ].join(' ')}
          >
            <div className="flex items-center gap-2">
              {isOptimal && <span className="text-xs">★</span>}
              <ColoredLabel label={opt.label} isOptimal={isOptimal} />
            </div>
            <div className="flex items-center gap-2">
              {!isOptimal && (
                <div className="w-12 h-1.5 bg-green-900 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-green-400 rounded-full"
                    style={{ width: `${evRatio * 100}%` }}
                  />
                </div>
              )}
              <span className="text-xs font-mono w-10 text-right">
                {(opt.ev / bet).toFixed(2)}x
              </span>
            </div>
          </div>
        )
      })}
    </div>
  )
}
