import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { EquipmentSlot, Item } from '../types'
import { equipItem, unequipItem, swapEquipment } from '../core/equipment/equipmentEngine'
import { placeItem, removeItem } from '../core/placement'
import { useInventoryStore } from './useInventory'

// Helper to refresh combat actions when equipment changes
const refreshCombatActions = () => {
  Promise.resolve().then(() => {
    import('../combat/useCombat').then(({ useCombatStore }) => {
      useCombatStore.getState().refreshActions()
    })
  })
}

const INITIAL_EQUIPMENT_SLOTS: EquipmentSlot[] = [
  { id: 'helmet-slot', slotType: 'helmet', item: null },
  { id: 'weapon-slot', slotType: 'weapon', item: null },
  { id: 'armor-slot', slotType: 'armor', item: null },
]

type EquipmentStore = {
  slots: EquipmentSlot[]

  equip: (slotId: string, item: Item) => boolean
  unequip: (slotId: string) => boolean
  swap: (slotId: string, newItem: Item) => boolean
  getSlotById: (slotId: string) => EquipmentSlot | undefined
  getItemInSlot: (slotId: string) => Item | null
  canEquip: (slotId: string, item: Item) => boolean
}

export const useEquipmentStore = create<EquipmentStore>()(
  persist(
    (set, get) => ({
      slots: INITIAL_EQUIPMENT_SLOTS,

      canEquip: (slotId, item) => {
        const slot = get().slots.find(s => s.id === slotId)
        if (!slot) return false
        return slot.slotType === item.type
      },

      getSlotById: (slotId) => {
        return get().slots.find(s => s.id === slotId)
      },

      getItemInSlot: (slotId) => {
        const slot = get().slots.find(s => s.id === slotId)
        return slot?.item ?? null
      },

      equip: (slotId, item) => {
        const inventoryStore = useInventoryStore.getState()
        const slot = get().slots.find(s => s.id === slotId)

        if (!slot || slot.slotType !== item.type) return false
        if (slot.item !== null) return false // slot already occupied

        // Remove item from inventory grid
        const itemWithPos = inventoryStore.items.find(i => i.id === item.id)
        let newItems = inventoryStore.items
        let newGrid = inventoryStore.grid

        if (itemWithPos?.position) {
          newGrid = removeItem(inventoryStore.grid, itemWithPos)
          newItems = inventoryStore.items.filter(i => i.id !== item.id)
          useInventoryStore.setState({ grid: newGrid, items: newItems })
        }

        // Place in slot
        set({ slots: equipItem(get().slots, slotId, item) })
        refreshCombatActions()
        return true
      },

      unequip: (slotId) => {
        const inventoryStore = useInventoryStore.getState()
        const slot = get().slots.find(s => s.id === slotId)

        if (!slot || !slot.item) return false

        const { slots: updatedSlots, removedItem } = unequipItem(get().slots, slotId)

        if (!removedItem) return false

        // Try to place back in inventory
        const pos = inventoryStore.findFirstValidPosition(removedItem)
        if (!pos) return false // No space - block unequip

        const newGrid = placeItem(inventoryStore.grid, removedItem, pos.x, pos.y)

        useInventoryStore.setState({
          grid: newGrid,
          items: [...inventoryStore.items, { ...removedItem, position: pos }]
        })

        set({ slots: updatedSlots })
        refreshCombatActions()
        return true
      },

      swap: (slotId, newItem) => {
        const inventoryStore = useInventoryStore.getState()
        const slot = get().slots.find(s => s.id === slotId)

        if (!slot || slot.slotType !== newItem.type) return false

        const { slots: updatedSlots, oldItem } = swapEquipment(get().slots, slotId, newItem)

        // Remove new item from inventory
        const newItemWithPos = inventoryStore.items.find(i => i.id === newItem.id)
        let newItems = inventoryStore.items
        let newGrid = inventoryStore.grid

        if (newItemWithPos?.position) {
          newGrid = removeItem(inventoryStore.grid, newItemWithPos)
          newItems = inventoryStore.items.filter(i => i.id !== newItem.id)
          useInventoryStore.setState({ grid: newGrid, items: newItems })
        }

        // Place old item back in inventory if it exists
        if (oldItem) {
          const pos = useInventoryStore.getState().findFirstValidPosition(oldItem)
          if (pos) {
            const gridAfterRemove = useInventoryStore.getState().grid
            const finalGrid = placeItem(gridAfterRemove, oldItem, pos.x, pos.y)
            useInventoryStore.setState({
              grid: finalGrid,
              items: [...useInventoryStore.getState().items, { ...oldItem, position: pos }]
            })
          }
        }

        set({ slots: updatedSlots })
        refreshCombatActions()
        return true
      }
    }),
    {
      name: 'equipment-storage'
    }
  )
)