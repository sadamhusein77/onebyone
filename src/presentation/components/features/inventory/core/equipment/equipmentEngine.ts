import type { EquipmentSlot, Item } from '../../types'
import { canEquipItem } from './slotRules'

export function equipItem(
  slots: EquipmentSlot[],
  slotId: string,
  item: Item
): EquipmentSlot[] {
  return slots.map(slot => {
    if (slot.id !== slotId) return slot
    if (!canEquipItem(slot, item)) return slot
    if (slot.item !== null) return slot // slot already occupied
    return { ...slot, item }
  })
}

export function unequipItem(
  slots: EquipmentSlot[],
  slotId: string
): { slots: EquipmentSlot[]; removedItem: Item | null } {
  let removedItem: Item | null = null

  const updated = slots.map(slot => {
    if (slot.id !== slotId) return slot
    removedItem = slot.item
    return { ...slot, item: null }
  })

  return { slots: updated, removedItem }
}

export function swapEquipment(
  slots: EquipmentSlot[],
  slotId: string,
  newItem: Item
): { slots: EquipmentSlot[]; oldItem: Item | null } {
  let oldItem: Item | null = null

  const updated = slots.map(slot => {
    if (slot.id !== slotId) return slot
    if (!canEquipItem(slot, newItem)) return slot
    oldItem = slot.item
    return { ...slot, item: newItem }
  })

  return { slots: updated, oldItem }
}
