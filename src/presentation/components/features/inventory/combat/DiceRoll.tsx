import { useEffect, useState, useRef } from 'react'
import { useCombatStore } from './useCombat'
import { cn } from '@/lib/utils'
import { Dices } from 'lucide-react'

export function DiceRoll() {
  const { state, roll, applyEnemyDamage } = useCombatStore()
  const { turn, diceValue, enemyDiceValue, isEnemyAnimating, gameOver } = state

  const [animatingValue, setAnimatingValue] = useState(0)
  const [isPlayerAnimating, setIsPlayerAnimating] = useState(false)
  const [pendingRollValue, setPendingRollValue] = useState(0)
  const animationRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const prevTurnRef = useRef(turn)
  const damageAppliedRef = useRef(false)

  // Disable roll if already rolled this turn (diceValue > 0) or not player's turn or game over
  const hasRolled = diceValue > 0
  const canRoll = turn === 'player' && !gameOver && !hasRolled && !isPlayerAnimating

  // Animate player dice roll
  const handleRoll = () => {
    if (!canRoll) return

    setIsPlayerAnimating(true)
    const duration = 1500 // 1.5 seconds for player roll animation
    const interval = 80 // update every 80ms
    const startTime = Date.now()

    const animate = () => {
      const elapsed = Date.now() - startTime
      if (elapsed < duration) {
        // Rapid random numbers
        setAnimatingValue(Math.floor(Math.random() * 6) + 1)
        animationRef.current = setTimeout(animate, interval)
      } else {
        // Final value - determine the actual roll
        const finalValue = Math.floor(Math.random() * 6) + 1
        setPendingRollValue(finalValue)
        setAnimatingValue(finalValue)
      }
    }

    animate()
  }

  // Apply player roll when animation completes
  useEffect(() => {
    if (isPlayerAnimating && pendingRollValue > 0) {
      const timer = setTimeout(() => {
        roll(pendingRollValue) // Pass the actual rolled value
        setIsPlayerAnimating(false)
        setPendingRollValue(0)
        setAnimatingValue(0)
      }, 500) // Small delay to show final value before applying

      return () => clearTimeout(timer)
    }
  }, [isPlayerAnimating, pendingRollValue, roll])

  // Animate dice when enemy turn starts
  useEffect(() => {
    // Detect when turn changes to enemy
    if (prevTurnRef.current === 'player' && turn === 'enemy' && !gameOver) {
      damageAppliedRef.current = false
      const duration = 3000 // 3 seconds for dice roll animation
      const interval = 80 // update every 80ms
      const startTime = Date.now()

      const animate = () => {
        const elapsed = Date.now() - startTime
        if (elapsed < duration) {
          // Rapid random numbers
          setAnimatingValue(Math.floor(Math.random() * 6) + 1)
          animationRef.current = setTimeout(animate, interval)
        } else {
          // Final value - show the actual enemyDiceValue
          setAnimatingValue(enemyDiceValue)
          // After animation, wait 3-4 seconds so user can see the CPU dice result, then apply damage
          if (!damageAppliedRef.current) {
            damageAppliedRef.current = true
            setTimeout(() => {
              applyEnemyDamage()
            }, 3500) // 3.5 second delay so user can clearly see the dice value
          }
        }
      }

      animate()
    }
    prevTurnRef.current = turn

    return () => {
      if (animationRef.current) {
        clearTimeout(animationRef.current)
      }
    }
  }, [turn, gameOver, enemyDiceValue, applyEnemyDamage])

  // Clean up animation on game over or player turn
  useEffect(() => {
    if (turn === 'player' || gameOver) {
      if (animationRef.current) {
        clearTimeout(animationRef.current)
      }
      setIsPlayerAnimating(false)
      setPendingRollValue(0)
    }
  }, [turn, gameOver])

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-700 dark:to-slate-800 rounded-xl p-5 shadow-lg border border-slate-200 dark:border-slate-600">
        <div className="text-center">
          <span className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            {turn === 'enemy' ? 'Enemy Turn' : 'Dice'}
          </span>
          <div
            className={cn(
              'text-5xl font-bold transition-all duration-75',
              isEnemyAnimating || isPlayerAnimating
                ? 'text-red-500 dark:text-red-400 scale-110'
                : diceValue > 0
                  ? 'text-slate-800 dark:text-slate-100'
                  : 'text-slate-400'
            )}
          >
            {isEnemyAnimating
              ? animatingValue
              : isPlayerAnimating
                ? animatingValue
                : turn === 'enemy' && enemyDiceValue > 0
                  ? enemyDiceValue
                  : diceValue > 0
                    ? diceValue
                    : '?'}
          </div>
          {diceValue > 0 && turn === 'player' && !isPlayerAnimating && (
            <div className="text-xs text-slate-400 mt-1">Available: {diceValue} points</div>
          )}
          {isEnemyAnimating && (
            <div className="text-xs text-red-400 mt-1 animate-pulse font-medium">
              ⚔️ Attacking... ⚔️
            </div>
          )}
          {isPlayerAnimating && (
            <div className="text-xs text-blue-400 mt-1 animate-pulse font-medium">
              Rolling... {pendingRollValue > 0 ? `Got ${pendingRollValue}!` : ''}
            </div>
          )}
          {!isEnemyAnimating && turn === 'enemy' && enemyDiceValue > 0 && (
            <div className="text-xs text-slate-500 mt-1">
              CPU rolled: {enemyDiceValue}
            </div>
          )}
        </div>
      </div>

      <button
        onClick={handleRoll}
        disabled={!canRoll}
        className={cn(
          'px-6 py-2.5 rounded-xl font-medium text-white transition-all shadow-lg flex items-center gap-2',
          canRoll
            ? 'bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 cursor-pointer shadow-blue-500/25'
            : 'bg-slate-300 dark:bg-slate-700 cursor-not-allowed'
        )}
      >
        <Dices className={cn('w-4 h-4', (isEnemyAnimating || isPlayerAnimating) && 'animate-spin')} />
        {isPlayerAnimating ? 'Rolling...' : 'Roll Dice'}
      </button>
    </div>
  )
}