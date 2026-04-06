import { useCraftingStore } from '../hooks/useCrafting'
import { useInventoryStore } from '../hooks/useInventory'
import { canCraft } from '../crafting/craftingEngine'
import { cn } from '@/lib/utils'
import { Wrench, ArrowRight, Check, X, AlertCircle } from 'lucide-react'

export function CraftingPanel() {
  const { selectedRecipe, craftResult, craft, clearResult } = useCraftingStore()
  const { items } = useInventoryStore()

  const craftable = selectedRecipe ? canCraft(selectedRecipe, items) : false

  return (
    <div className="bg-white dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl p-4 shadow-xl border border-slate-200/50 dark:border-slate-700/50">
      <div className="flex items-center gap-2 mb-4">
        <Wrench className="w-5 h-5 text-amber-500" />
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
          Crafting Station
        </h3>
      </div>

      {selectedRecipe ? (
        <>
          {/* Selected Recipe Info */}
          <div className="bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-700/50 dark:to-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-600">
            <div className="flex items-center justify-between mb-3">
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {selectedRecipe.name}
              </span>
              <span
                className="w-5 h-5 rounded-md shadow-sm"
                style={{ backgroundColor: selectedRecipe.output.color }}
              />
            </div>

            {/* Required Materials */}
            <div className="mb-3">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Required Materials
              </span>
              <div className="mt-2 space-y-2">
                {selectedRecipe.inputs.map((input, idx) => {
                  const hasEnough = items.filter(
                    i => i.id === input.itemId || i.name.toLowerCase().replace(/\s+/g, '_') === input.itemId
                  ).length >= input.quantity

                  return (
                    <div key={idx} className="flex items-center justify-between">
                      <span className="text-sm text-slate-700 dark:text-slate-300 flex items-center gap-2">
                        {hasEnough ? (
                          <Check className="w-3 h-3 text-green-500" />
                        ) : (
                          <X className="w-3 h-3 text-red-500" />
                        )}
                        {input.itemId}
                      </span>
                      <span className={cn(
                        'text-xs font-mono px-2 py-0.5 rounded',
                        hasEnough ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                      )}>
                        {items.filter(i => i.id === input.itemId || i.name.toLowerCase().replace(/\s+/g, '_') === input.itemId).length}/{input.quantity}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Output Preview */}
            <div className="pt-3 border-t border-slate-200 dark:border-slate-600">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Output
              </span>
              <div className="flex items-center gap-3 mt-2">
                <span
                  className="w-6 h-6 rounded-md shadow-sm"
                  style={{ backgroundColor: selectedRecipe.output.color }}
                />
                <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                  {selectedRecipe.output.name}
                </span>
                <span className="text-xs text-slate-400">
                  ({selectedRecipe.output.width}x{selectedRecipe.output.height})
                </span>
              </div>
            </div>
          </div>

          {/* Craft Button */}
          <button
            onClick={craft}
            disabled={!craftable}
            className={cn(
              'mt-4 w-full py-3 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2 shadow-lg',
              craftable
                ? 'bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white cursor-pointer shadow-blue-500/25'
                : 'bg-slate-200 dark:bg-slate-700 text-slate-400 cursor-not-allowed'
            )}
          >
            <Wrench className="w-4 h-4" />
            Craft {selectedRecipe.name}
            <ArrowRight className="w-4 h-4" />
          </button>

          {/* Result Message */}
          {craftResult && (
            <div
              className={cn(
                'mt-3 p-3 rounded-xl text-sm font-medium flex items-start gap-2',
                craftResult.success
                  ? 'bg-gradient-to-r from-green-50 to-emerald-50 text-green-700 dark:from-green-900/30 dark:to-emerald-900/30 dark:text-green-400'
                  : 'bg-gradient-to-r from-red-50 to-red-50 text-red-700 dark:from-red-900/30 dark:to-red-900/30 dark:text-red-400'
              )}
            >
              {craftResult.success ? (
                <Check className="w-4 h-4 mt-0.5 flex-shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              )}
              <div className="flex-1">
                {craftResult.message}
              </div>
              <button
                onClick={clearResult}
                className="text-xs underline hover:no-underline opacity-70 hover:opacity-100"
              >
                Dismiss
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-6 text-sm text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800 rounded-xl border border-dashed border-slate-300 dark:border-slate-600">
          <Wrench className="w-8 h-8 mx-auto mb-2 opacity-50" />
          Select a recipe from the list to start crafting
        </div>
      )}
    </div>
  )
}
