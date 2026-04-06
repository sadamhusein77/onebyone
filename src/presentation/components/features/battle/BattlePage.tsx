import { CombatPanel } from '../inventory/combat/CombatPanel'
import { Info } from 'lucide-react'

export function BattlePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-slate-50 to-blue-50 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent dark:from-red-400 dark:to-orange-400 mb-2">
            Battle Arena
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            Roll dice, use actions strategically, and defeat the enemy!
          </p>
        </div>

        <div className="max-w-xl mx-auto">
          <CombatPanel />

          {/* Quick Guide below combat */}
          <div className="mt-4 bg-white dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl p-4 shadow-xl border border-slate-200/50 dark:border-slate-700/50">
            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
              <Info className="w-4 h-4 text-blue-500" />
              Quick Guide
            </h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                <span className="w-6 h-6 rounded bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 text-xs flex items-center justify-center font-medium">1</span>
                <span>Roll dice for points</span>
              </div>
              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                <span className="w-6 h-6 rounded bg-purple-100 dark:bg-purple-900/50 text-purple-600 dark:text-purple-400 text-xs flex items-center justify-center font-medium">2</span>
                <span>Use actions to attack</span>
              </div>
              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                <span className="w-6 h-6 rounded bg-green-100 dark:bg-green-900/50 text-green-600 dark:text-green-400 text-xs flex items-center justify-center font-medium">3</span>
                <span>End turn when done</span>
              </div>
              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                <span className="w-6 h-6 rounded bg-orange-100 dark:bg-orange-900/50 text-orange-600 dark:text-orange-400 text-xs flex items-center justify-center font-medium">4</span>
                <span>Defeat the enemy!</span>
              </div>
            </div>
            <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-700">
              <div className="flex flex-wrap gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-medium">Tip:</span>
                <span>Cheapest action costs 2 points. Enemy misses on 1!</span>
              </div>
            </div>
          </div>

          {/* Navigation to Workshop */}
          <div className="mt-4 text-center">
            <a
              href="/workshop"
              className="text-sm text-blue-500 hover:text-blue-600 dark:text-blue-400 dark:hover:text-blue-300 underline"
            >
              Go to Workshop (Craft Equipment)
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}