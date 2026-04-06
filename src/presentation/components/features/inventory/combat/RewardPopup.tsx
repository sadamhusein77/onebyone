import { useState, useEffect } from 'react'
import { useCombatStore } from './useCombat'
import { useInventoryStore } from '../hooks/useInventory'
import { cn } from '@/lib/utils'
import { Gift, X, Check } from 'lucide-react'

interface CollectedReward {
  name: string
  color: string
  id: string
}

export function RewardPopup() {
  const { state, hideRewardPopup } = useCombatStore()
  const { addItem } = useInventoryStore()
  const { rewards, showRewardPopup } = state

  const [collected, setCollected] = useState<CollectedReward[]>([])
  const [isCollecting, setIsCollecting] = useState(false)

  useEffect(() => {
    if (showRewardPopup && rewards.length > 0) {
      setCollected(rewards.map((r, i) => ({ name: r.name, color: r.color, id: `${r.name}-${i}` })))
    }
  }, [showRewardPopup, rewards])

  const handleCollect = () => {
    setIsCollecting(true)

    // Add each reward to inventory
    collected.forEach(reward => {
      addItem(1, 1, reward.color, reward.name, 'material')
    })

    // Small delay to show collection animation
    setTimeout(() => {
      setIsCollecting(false)
      hideRewardPopup()
    }, 500)
  }

  const handleClose = () => {
    hideRewardPopup()
  }

  if (!showRewardPopup) return null

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-2xl max-w-sm w-full mx-4 text-center">
        {/* Header */}
        <div className="flex items-center justify-center gap-2 mb-4">
          <Gift className="w-6 h-6 text-yellow-500" />
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">
            Victory!
          </h2>
        </div>

        <p className="text-slate-600 dark:text-slate-400 mb-4">
          You defeated <span className="font-semibold text-slate-800 dark:text-slate-200">{state.enemy?.name}</span> and obtained:
        </p>

        {/* Rewards List */}
        <div className="bg-slate-50 dark:bg-slate-700/50 rounded-xl p-4 mb-4">
          <div className="flex flex-wrap justify-center gap-2">
            {collected.map(reward => (
              <div
                key={reward.id}
                className={cn(
                  'px-3 py-2 rounded-lg text-white font-medium text-sm flex items-center gap-2 shadow-md',
                  reward.color
                )}
              >
                <Check className="w-4 h-4" />
                {reward.name}
              </div>
            ))}
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-3">
          <button
            onClick={handleClose}
            className="flex-1 px-4 py-2 rounded-xl text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors flex items-center justify-center gap-2"
          >
            <X className="w-4 h-4" />
            Skip
          </button>
          <button
            onClick={handleCollect}
            disabled={isCollecting}
            className={cn(
              'flex-1 px-4 py-2 rounded-xl text-white font-medium transition-all flex items-center justify-center gap-2',
              isCollecting
                ? 'bg-green-400'
                : 'bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 shadow-lg shadow-green-500/25'
            )}
          >
            <Gift className="w-4 h-4" />
            {isCollecting ? 'Collected!' : 'Collect'}
          </button>
        </div>
      </div>
    </div>
  )
}