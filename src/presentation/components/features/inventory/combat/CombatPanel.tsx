import { useCombatStore } from './useCombat'
import { DiceRoll } from './DiceRoll'
import { ActionBar } from './ActionBar'
import { CharacterStats } from './CharacterStats'
import { EnemySelectionAnimation } from './EnemySelectionAnimation'
import { RewardPopup } from './RewardPopup'
import { cn } from '@/lib/utils'
import { Swords, Play } from 'lucide-react'

export function CombatPanel() {
  const { state, resetCombat } = useCombatStore()
  const { enemy, gameOver, winner, isSelectingEnemy } = state

  const hasBattle = enemy !== null && !isSelectingEnemy

  return (
    <>
      <EnemySelectionAnimation />
      <RewardPopup />

      <div className="bg-white dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl p-4 shadow-xl border border-slate-200/50 dark:border-slate-700/50">
        <div className="flex items-center gap-2 mb-4">
          <Swords className="w-5 h-5 text-red-500" />
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
            Combat Arena
          </h3>
        </div>

        {!hasBattle ? (
          <div className="text-center py-8">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center">
              <Swords className="w-10 h-10 text-white" />
            </div>
            <h4 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-2">
              Ready for Battle?
            </h4>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
              Test your skills against various enemies!
            </p>
            <button
              onClick={resetCombat}
              className={cn(
                'px-8 py-3 rounded-xl font-bold text-white bg-gradient-to-r from-red-500 to-orange-500',
                'hover:from-red-600 hover:to-orange-600 transition-all shadow-lg shadow-red-500/25',
                'flex items-center gap-2 mx-auto'
              )}
            >
              <Play className="w-5 h-5" />
              Start Battle
            </button>
          </div>
        ) : (
          <>
            <CharacterStats />

            <div className="mt-4">
              <DiceRoll />
            </div>

            <div className="mt-4">
              <ActionBar />
            </div>

            {gameOver && winner === 'player' && (
              <div className="mt-4">
                <button
                  onClick={resetCombat}
                  className={cn(
                    'w-full py-2.5 rounded-xl font-medium text-white bg-gradient-to-r from-blue-500 to-purple-500',
                    'hover:from-blue-600 hover:to-purple-600 transition-all shadow-lg shadow-blue-500/25',
                    'flex items-center justify-center gap-2'
                  )}
                >
                  <Swords className="w-4 h-4" />
                  Find New Enemy
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </>
  )
}