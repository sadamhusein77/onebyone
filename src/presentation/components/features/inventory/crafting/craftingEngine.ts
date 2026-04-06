import type { Item, Recipe } from '../types'

// Normalize item id for matching (handles both UUID and named items)
export function normalizeItemId(item: Item): string {
  return item.name.toLowerCase().replace(/\s+/g, '_')
}

export function countItems(items: Item[]): Record<string, number> {
  const map: Record<string, number> = {}

  for (const item of items) {
    const key = normalizeItemId(item)
    map[key] = (map[key] || 0) + 1
  }

  return map
}

export function canCraft(recipe: Recipe, items: Item[]): boolean {
  const itemCount = countItems(items)

  return recipe.inputs.every(input => {
    return (itemCount[input.itemId] || 0) >= input.quantity
  })
}

export function consumeItems(items: Item[], recipe: Recipe): Item[] {
  const remaining = [...items]

  for (const input of recipe.inputs) {
    let needed = input.quantity

    for (let i = 0; i < remaining.length && needed > 0; i++) {
      if (normalizeItemId(remaining[i]) === input.itemId) {
        remaining.splice(i, 1)
        i--
        needed--
      }
    }
  }

  return remaining
}

export function craftItem(
  items: Item[],
  recipe: Recipe
): { success: boolean; items: Item[]; newItem?: Item } {
  if (!canCraft(recipe, items)) {
    return { success: false, items }
  }

  const updatedItems = consumeItems(items, recipe)

  return {
    success: true,
    items: updatedItems,
    newItem: { ...recipe.output, id: `${recipe.output.name.toLowerCase().replace(/\s+/g, '_')}_${Date.now()}` }
  }
}
