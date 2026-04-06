import { useCallback, useState } from 'react'
import { useEquipmentStore } from '../hooks/useEquipment'
import { useInventoryStore, CELL_SIZE } from '../hooks/useInventory'
import type { EquipmentSlot as EquipmentSlotType } from '../types'
import { cn } from '@/lib/utils'
import { Crown, Sword, Shield } from 'lucide-react'

interface EquipmentSlotProps {
  slot: EquipmentSlotType
}

const SLOT_CONFIG: Record<string, { label: string; icon: typeof Crown }> = {
  helmet: { label: 'Helmet', icon: Crown },
  weapon: { label: 'Weapon', icon: Sword },
  armor: { label: 'Armor', icon: Shield }
}

export function EquipmentSlot({ slot }: EquipmentSlotProps) {
  const { equip, unequip, canEquip } = useEquipmentStore()
  const { items, draggedItemId, startDragging, stopDragging } = useInventoryStore()

  const [isDragOver, setIsDragOver] = useState(false)
  const [isValidDrop, setIsValidDrop] = useState(false)

  const draggedItem = items.find(i => i.id === draggedItemId)
  const config = SLOT_CONFIG[slot.slotType] || SLOT_CONFIG.armor
  const SlotIcon = config.icon

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
    setIsValidDrop(draggedItem ? canEquip(slot.id, draggedItem) : false)
  }, [draggedItem, slot.id, canEquip])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsValidDrop(draggedItem ? canEquip(slot.id, draggedItem) : false)
  }, [draggedItem, slot.id, canEquip])

  const handleDragLeave = useCallback(() => {
    setIsDragOver(false)
    setIsValidDrop(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    setIsValidDrop(false)

    const itemId = e.dataTransfer.getData('text/plain')
    const { items } = useInventoryStore.getState()
    const draggedItem = items.find(i => i.id === itemId)

    if (!draggedItem) return

    // If slot is empty and type matches, equip
    if (slot.item === null && canEquip(slot.id, draggedItem)) {
      equip(slot.id, draggedItem)
      stopDragging()
    }
  }, [slot, equip, canEquip, stopDragging])

  const handleSlotClick = useCallback(() => {
    if (slot.item) {
      unequip(slot.id)
    }
  }, [slot.item, slot.id, unequip])

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (!slot.item) return

    e.preventDefault()
    e.stopPropagation()
    startDragging(slot.item.id)
  }, [slot.item, startDragging])

  return (
    <div
      className={cn(
        'relative rounded-xl border-2 transition-all cursor-pointer',
        'border-slate-300 dark:border-slate-600 hover:border-blue-400 dark:hover:border-blue-500',
        isDragOver && isValidDrop && 'border-green-500 bg-green-500/20 dark:bg-green-500/10',
        isDragOver && !isValidDrop && 'border-red-500 bg-red-500/20 dark:bg-red-500/10',
        slot.item && 'border-solid' || 'border-dashed'
      )}
      style={{ width: CELL_SIZE + 8, height: CELL_SIZE + 8 }}
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={handleSlotClick}
      onMouseDown={handleMouseDown}
      title={slot.item ? `${slot.item.name} (click to unequip)` : `${config.label} Slot`}
    >
      {/* Slot background */}
      <div className="absolute inset-0 rounded-lg bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-700 dark:to-slate-800 flex flex-col items-center justify-center">
        <SlotIcon className={cn(
          'w-5 h-5 transition-colors',
          slot.item ? 'text-white opacity-90' : 'text-slate-400'
        )} />
        <span className="text-[9px] text-slate-400 mt-0.5 font-medium uppercase">
          {config.label.charAt(0)}
        </span>
      </div>

      {/* Equipped item */}
      {slot.item && (
        <div
          className="absolute inset-1 rounded-lg shadow-lg flex items-center justify-center"
          style={{ backgroundColor: slot.item.color }}
        >
          <SlotIcon className="w-5 h-5 text-white opacity-90" />
        </div>
      )}

      {/* Drop indicator overlay */}
      {isDragOver && isValidDrop && (
        <div className="absolute inset-0 rounded-lg bg-green-500/30 border-2 border-dashed border-green-500 flex items-center justify-center">
          <SlotIcon className="w-5 h-5 text-green-600" />
        </div>
      )}
      {isDragOver && !isValidDrop && (
        <div className="absolute inset-0 rounded-lg bg-red-500/30 border-2 border-dashed border-red-500" />
      )}
    </div>
  )
}
