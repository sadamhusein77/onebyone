import { useCombatStore } from './useCombat'
import { cn } from '@/lib/utils'
import { Zap } from 'lucide-react'

export function ActionBar() {
  const { state, actions, performAction, nextTurn } = useCombatStore()
  const { turn, diceValue, gameOver } = state

  const canPerformAction = (cost: number) => {
    return diceValue >= cost && turn === 'player' && !gameOver
  }

  // Auto end turn if dice is depleted and game is not over
  const handlePerformAction = (action: typeof actions[0]) => {
    if (canPerformAction(action.cost)) {
      performAction(action)
      // Check if remaining dice is less than cheapest action cost
      const cheapestActionCost = Math.min(...actions.map(a => a.cost))
      const remainingDice = diceValue - action.cost
      if (remainingDice < cheapestActionCost && !gameOver) {
        // Small delay to let UI update first
        setTimeout(() => {
          nextTurn()
        }, 100)
      }
    }
  }

  return (
    <div>
      <h4 className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
        Actions
      </h4>

      <div className="flex flex-wrap gap-2">
        {actions.map(action => (
          <button
            key={action.id}
            onClick={() => handlePerformAction(action)}
            disabled={!canPerformAction(action.cost)}
            className={cn(
              'px-3 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-1.5',
              canPerformAction(action.cost)
                ? 'bg-gradient-to-r from-blue-500 to-blue-400 hover:from-blue-600 hover:to-blue-500 text-white shadow-lg shadow-blue-500/25 cursor-pointer'
                : 'bg-slate-200 dark:bg-slate-700 text-slate-400 cursor-not-allowed'
            )}
          >
            <Zap className="w-3 h-3" />
            {action.name}
            <span className="ml-1 text-xs opacity-75">({action.cost})</span>
          </button>
        ))}

        <button
          onClick={nextTurn}
          disabled={turn !== 'player' || gameOver}
          className={cn(
            'px-3 py-2 rounded-xl text-sm font-medium transition-all',
            turn === 'player' && !gameOver
              ? 'bg-gradient-to-r from-slate-500 to-slate-400 hover:from-slate-600 hover:to-slate-500 text-white shadow-lg cursor-pointer'
              : 'bg-slate-200 dark:bg-slate-700 text-slate-400 cursor-not-allowed'
          )}
        >
          End Turn
        </button>
      </div>
    </div>
  )
}
