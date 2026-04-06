import { useCraftingStore } from '../hooks/useCrafting'
import { useInventoryStore } from '../hooks/useInventory'
import { canCraft } from '../crafting/craftingEngine'
import { RECIPES } from '../crafting/recipes'
import { cn } from '@/lib/utils'
import { Scroll } from 'lucide-react'

export function RecipeList() {
  const { selectedRecipe, selectRecipe } = useCraftingStore()
  const { items } = useInventoryStore()

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <Scroll className="w-4 h-4 text-amber-500" />
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
          Crafting Recipes
        </h3>
      </div>
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Select a recipe to view details and craft
      </p>
      <div className="flex flex-col gap-2 max-h-[250px] overflow-y-auto pr-1">
        {RECIPES.map(recipe => {
          const craftable = canCraft(recipe, items)

          return (
            <button
              key={recipe.id}
              onClick={() => selectRecipe(recipe)}
              className={cn(
                'flex flex-col items-start p-3 rounded-xl text-left transition-all text-xs',
                'border-2',
                selectedRecipe?.id === recipe.id
                  ? 'bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/30 dark:to-purple-900/30 border-blue-500 shadow-lg shadow-blue-500/10'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-600 hover:shadow-md',
                !craftable && 'opacity-60'
              )}
            >
              <span className="font-semibold text-slate-800 dark:text-slate-200 text-sm">
                {recipe.name}
              </span>
              <span className="text-slate-500 dark:text-slate-400 mt-1">
                {recipe.inputs.map(i => `${i.quantity}x ${i.itemId}`).join(' + ')}
              </span>
              <span className={cn(
                'mt-2 px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider',
                craftable
                  ? 'bg-gradient-to-r from-green-100 to-emerald-100 text-green-700 dark:from-green-900/30 dark:to-emerald-900/30 dark:text-green-400'
                  : 'bg-gradient-to-r from-red-100 to-red-100 text-red-700 dark:from-red-900/30 dark:to-red-900/30 dark:text-red-400'
              )}>
                {craftable ? '✓ Ready' : '✗ Missing'}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
