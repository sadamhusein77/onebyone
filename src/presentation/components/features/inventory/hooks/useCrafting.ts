import { create } from 'zustand'
import type { Recipe, Item } from '../types'
import { canCraft as canCraftLogic, normalizeItemId } from '../crafting/craftingEngine'
import { useInventoryStore } from './useInventory'

type CraftingStore = {
  selectedRecipe: Recipe | null
  craftResult: { success: boolean; message: string } | null

  // Actions
  selectRecipe: (recipe: Recipe | null) => void
  craft: () => boolean
  clearResult: () => void
}

export const useCraftingStore = create<CraftingStore>((set, get) => ({
  selectedRecipe: null,
  craftResult: null,

  selectRecipe: (recipe) => {
    set({ selectedRecipe: recipe, craftResult: null })
  },

  craft: () => {
    const { selectedRecipe } = get()

    if (!selectedRecipe) {
      set({ craftResult: { success: false, message: 'No recipe selected' } })
      return false
    }

    const inventoryStore = useInventoryStore.getState()
    const { items, removeItem, addItem, findFirstValidPosition } = inventoryStore

    // Check if we can craft
    if (!canCraftLogic(selectedRecipe, items)) {
      set({ craftResult: { success: false, message: 'Not enough materials' } })
      return false
    }

    // Consume items from inventory
    const itemsToRemove: string[] = []
    for (const input of selectedRecipe.inputs) {
      let needed = input.quantity
      for (const item of items) {
        if (needed <= 0) break
        if (normalizeItemId(item) === input.itemId) {
          itemsToRemove.push(item.id)
          needed--
        }
      }
    }

    // Remove consumed items
    for (const id of itemsToRemove) {
      removeItem(id)
    }

    // Create crafted item
    const newItem: Item = {
      ...selectedRecipe.output,
      id: `${selectedRecipe.output.name.toLowerCase().replace(/\s+/g, '_')}_${Date.now()}`
    }

    // Find position for new item
    const pos = findFirstValidPosition(newItem)

    if (pos) {
      addItem(newItem.width, newItem.height, newItem.color, newItem.name, newItem.type, newItem.shape)
      set({ craftResult: { success: true, message: `Crafted ${newItem.name}!` } })
      return true
    } else {
      // No space - item is still created but will be unplaced
      addItem(newItem.width, newItem.height, newItem.color, newItem.name, newItem.type, newItem.shape)
      set({ craftResult: { success: false, message: `${newItem.name} crafted but no space!` } })
      return false
    }
  },

  clearResult: () => {
    set({ craftResult: null })
  }
}))
