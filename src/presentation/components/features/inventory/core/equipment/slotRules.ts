import type { EquipmentSlot, Item } from '../../types'

export function canEquipItem(slot: EquipmentSlot, item: Item): boolean {
  return slot.slotType === item.type
}
