import { useCombatStore } from './useCombat'
import { getEquipmentBonuses } from './actions'
import { cn } from '@/lib/utils'
import { User, Skull, RotateCcw, Sword, Shield, Heart } from 'lucide-react'

function HPBar({ current, max, name, isPlayer }: { current: number; max: number; name: string; isPlayer?: boolean }) {
  const percentage = (current / max) * 100
  const isLow = percentage < 30
  const isDanger = percentage < 15

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex justify-between text-xs items-center">
        <span className="flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
          {isPlayer ? <User className="w-3 h-3 text-blue-500" /> : <Skull className="w-3 h-3 text-red-500" />}
          {name}
        </span>
        <span className={cn(
          'font-mono text-xs',
          isDanger ? 'text-red-500 font-bold' : 'text-slate-500'
        )}>{current}/{max}</span>
      </div>
      <div className="h-2.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden shadow-inner">
        <div
          className={cn(
            'h-full transition-all duration-500 rounded-full',
            isPlayer ? 'bg-gradient-to-r from-blue-500 to-blue-400' : 'bg-gradient-to-r from-red-500 to-red-400',
            isLow && 'bg-gradient-to-r from-red-600 to-red-500 animate-pulse'
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}

export function CharacterStats() {
  const { state, refreshActions } = useCombatStore()
  const { player, enemy, turn, gameOver, winner } = state

  const equippedItems = player.equipment.filter(s => s.item).map(s => s.item!)
  const bonuses = getEquipmentBonuses(player.equipment)

  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <h4 className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
          Fighters
        </h4>
        <button
          onClick={refreshActions}
          className="text-xs text-blue-500 hover:text-blue-600 flex items-center gap-1 transition-colors"
        >
          <RotateCcw className="w-3 h-3" />
          Refresh
        </button>
      </div>

      <div className="space-y-3">
        {/* Player Stats */}
        <div className="p-3 bg-blue-50/50 dark:bg-blue-900/20 rounded-xl">
          <HPBar current={player.hp} max={player.maxHp} name={player.name} isPlayer />

          {/* Equipped Items & Bonuses */}
          {equippedItems.length > 0 && (
            <>
              <div className="flex flex-wrap gap-1 mt-2">
                {equippedItems.map((item, idx) => (
                  <span
                    key={idx}
                    className="px-1.5 py-0.5 bg-blue-100 dark:bg-blue-800/50 text-blue-700 dark:text-blue-300 rounded text-[10px] font-medium flex items-center gap-1"
                  >
                    {item.type === 'weapon' ? <Sword className="w-2.5 h-2.5" /> : <Shield className="w-2.5 h-2.5" />}
                    {item.name}
                  </span>
                ))}
              </div>

              {/* Bonuses Display */}
              <div className="flex gap-3 mt-2 text-[10px]">
                {bonuses.attackBonus > 0 && (
                  <span className="flex items-center gap-0.5 text-red-600 dark:text-red-400">
                    <Sword className="w-3 h-3" />
                    +{bonuses.attackBonus} ATK
                  </span>
                )}
                {bonuses.healBonus > 0 && (
                  <span className="flex items-center gap-0.5 text-green-600 dark:text-green-400">
                    <Heart className="w-3 h-3" />
                    +{bonuses.healBonus} HEAL
                  </span>
                )}
              </div>
            </>
          )}
        </div>

        {/* VS */}
        <div className="text-center text-xs font-bold text-slate-400 py-1">
          ⚔️ VS ⚔️
        </div>

        {/* Enemy Stats */}
        <div className="p-3 bg-red-50/50 dark:bg-red-900/20 rounded-xl">
          <HPBar current={enemy?.hp ?? 0} max={enemy?.maxHp ?? 0} name={enemy?.name ?? '???'} />
        </div>
      </div>

      {/* Turn Indicator */}
      <div className="mt-3 text-center">
        {gameOver ? (
          <div className={cn(
            'text-lg font-bold py-2 rounded-xl',
            winner === 'player'
              ? 'bg-gradient-to-r from-green-500/20 to-emerald-500/20 text-green-600 dark:text-green-400'
              : 'bg-gradient-to-r from-red-500/20 to-red-500/20 text-red-600 dark:text-red-400'
          )}>
            {winner === 'player' ? '🎉 Victory!' : '💀 Defeat!'}
          </div>
        ) : (
          <div className={cn(
            'text-sm font-medium py-2 rounded-xl',
            turn === 'player'
              ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
              : 'bg-red-500/10 text-red-600 dark:text-red-400'
          )}>
            {turn === 'player' ? '▶️ Your Turn' : '⏳ Enemy Turn'}
          </div>
        )}
      </div>
    </div>
  )
}