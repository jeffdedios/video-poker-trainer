import { PAYTABLES } from '../engine/paytables'
import type { HandRank, VariantId } from '../engine/types'

interface Props {
  variant: VariantId
  activeHand: HandRank | null
  bet: number
}

export default function PaytableView({ variant, activeHand, bet }: Props) {
  const table = PAYTABLES[variant]
  const seen = new Set<string>()

  return (
    <div className="w-full text-xs">
      {table.filter(e => e.payout > 0).map(entry => {
        const key = `${entry.label}-${entry.payout}`
        if (seen.has(key)) return null
        seen.add(key)
        const isActive = entry.hand === activeHand
        return (
          <div
            key={key}
            className={[
              'flex justify-between px-2 py-0.5 rounded',
              isActive ? 'bg-yellow-400 text-black font-bold' : 'text-green-200',
            ].join(' ')}
          >
            <span>{entry.label}</span>
            <span>{entry.payout * bet}</span>
          </div>
        )
      })}
    </div>
  )
}
