import { useEffect, useState, useRef } from 'react'
import { useCombatStore } from './useCombat'
import { cn } from '@/lib/utils'
import { Swords, Skull, Shield, Flame, Heart } from 'lucide-react'

const enemyIcons: Record<string, typeof Skull> = {
  goblin: Skull,
  skeleton: Shield,
  demon: Flame,
  dragon: Swords
}

const enemyColors: Record<string, string> = {
  goblin: 'bg-emerald-500',
  skeleton: 'bg-slate-400',
  demon: 'bg-red-500',
  dragon: 'bg-orange-500'
}

export function EnemySelectionAnimation() {
  const { state, availableEnemies, confirmEnemy } = useCombatStore()
  const { isSelectingEnemy } = state

  const [displayedEnemy, setDisplayedEnemy] = useState<string | null>(null)
  const [isShuffling, setIsShuffling] = useState(false)
  const animationRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (isSelectingEnemy && !isShuffling) {
      startShuffle()
    }
  }, [isSelectingEnemy])

  const startShuffle = () => {
    setIsShuffling(true)
    const enemyIds = availableEnemies.map(e => e.id)
    const duration = 3000 // 3 seconds total shuffle
    const interval = 100 // change every 100ms
    const startTime = Date.now()

    const shuffle = () => {
      const elapsed = Date.now() - startTime

      if (elapsed < duration) {
        // Rapid random switching
        const randomEnemy = enemyIds[Math.floor(Math.random() * enemyIds.length)]
        setDisplayedEnemy(randomEnemy)
        animationRef.current = setTimeout(shuffle, interval)
      } else {
        // Final selection - pick random enemy
        const finalEnemy = enemyIds[Math.floor(Math.random() * enemyIds.length)]
        setDisplayedEnemy(finalEnemy)

        // Confirm after showing final for 500ms
        setTimeout(() => {
          confirmEnemy(finalEnemy)
          setIsShuffling(false)
          setDisplayedEnemy(null)
        }, 500)
      }
    }

    shuffle()
  }

  if (!isSelectingEnemy) return null

  const currentEnemy = displayedEnemy ? availableEnemies.find(e => e.id === displayedEnemy) : null
  const Icon = currentEnemy ? (enemyIcons[currentEnemy.id] || Skull) : Skull
  const colorClass = currentEnemy ? (enemyColors[currentEnemy.id] || 'bg-blue-500') : 'bg-blue-500'

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-2xl max-w-md w-full mx-4 text-center">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-6">
          Choosing Your Opponent...
        </h2>

        {/* Shuffle Animation */}
        <div className={cn(
          'w-32 h-32 mx-auto rounded-2xl flex items-center justify-center mb-6 transition-all duration-100',
          isShuffling ? 'scale-110' : 'scale-100'
        )}>
          <div className={cn('w-full h-full rounded-2xl flex items-center justify-center text-white', colorClass)}>
            <Icon className="w-16 h-16" />
          </div>
        </div>

        {/* Enemy Name */}
        <div className="text-3xl font-bold text-slate-800 dark:text-slate-100 mb-4 min-h-[48px] flex items-center justify-center">
          {currentEnemy ? currentEnemy.name : '???'}
        </div>

        {/* Enemy Stats Preview */}
        {currentEnemy && (
          <div className="flex justify-center gap-6 text-sm text-slate-500 dark:text-slate-400 mb-4">
            <div className="flex items-center gap-1">
              <Heart className="w-4 h-4 text-red-500" />
              {currentEnemy.hp} HP
            </div>
            <div>
              Damage: {Math.round(currentEnemy.damageMultiplier * 100)}%
            </div>
            {currentEnemy.hasRegen && (
              <div className="text-red-500">
                Regen: +{currentEnemy.regenAmount}
              </div>
            )}
          </div>
        )}

        {/* Loading indicator */}
        <div className="flex justify-center">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    </div>
  )
}