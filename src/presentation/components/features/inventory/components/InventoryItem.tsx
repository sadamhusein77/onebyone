import { useCallback, useRef, useState, useEffect } from 'react'
import { useInventoryStore, CELL_SIZE } from '../hooks/useInventory'
import { useEquipmentStore } from '../hooks/useEquipment'
import { getItemSize } from '../core/item'
import { rotateShape } from '../core/shapes'
import { cn } from '@/lib/utils'
import type { Item } from '../types'
import { RotateCcw, Trash2, Shield, Sword, Crown } from 'lucide-react'

interface InventoryItemProps {
  item: Item
}

const TYPE_ICONS: Record<string, typeof Sword> = {
  helmet: Crown,
  weapon: Sword,
  armor: Shield
}

export function InventoryItem({ item }: InventoryItemProps) {
  const { selectItem, selectedItemId, startDragging, rotateItem, removeItem, draggedItemId } =
    useInventoryStore()
  const { equip, getSlotById } = useEquipmentStore()

  const [showTooltip, setShowTooltip] = useState(false)
  const isSelected = selectedItemId === item.id
  const isDragging = draggedItemId === item.id
  const isDraggingRef = useRef(false)

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if ((e.target as HTMLElement).closest('button')) return

      e.preventDefault()
      e.stopPropagation()
      selectItem(item.id)
      startDragging(item.id)
      isDraggingRef.current = true
      setShowTooltip(false)
    },
    [item.id, selectItem, startDragging]
  )

  const handleDragStart = useCallback(
    (e: React.DragEvent) => {
      e.dataTransfer.setData('text/plain', item.id)
      e.dataTransfer.effectAllowed = 'move'
      startDragging(item.id)
    },
    [item.id, startDragging]
  )

  const handleMouseUp = useCallback(() => {
    isDraggingRef.current = false
  }, [])

  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation()
      if (!isDraggingRef.current) {
        selectItem(item.id)
      }
    },
    [item.id, selectItem]
  )

  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null)

  const handleContextMenu = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault()
      e.stopPropagation()
      // Close all other context menus first by dispatching a custom event
      window.dispatchEvent(new CustomEvent('close-context-menus'))
      setContextMenu({ x: e.clientX, y: e.clientY })
    },
    []
  )

  // Listen for close event from other items
  useEffect(() => {
    const closeMenus = () => setContextMenu(null)
    window.addEventListener('close-context-menus', closeMenus)
    return () => window.removeEventListener('close-context-menus', closeMenus)
  }, [])

  const handleRotate = useCallback(() => {
    rotateItem(item.id)
    setContextMenu(null)
  }, [item.id, rotateItem])

  const handleRemove = useCallback(() => {
    removeItem(item.id)
    setContextMenu(null)
  }, [item.id, removeItem])

  const handleEquip = useCallback((slotId: string) => {
    equip(slotId, item)
    setContextMenu(null)
  }, [equip, item])

  // Determine equip slot based on item type
  const getEquipSlotId = (type: Item['type']): string | null => {
    switch (type) {
      case 'helmet': return 'helmet-slot'
      case 'weapon': return 'weapon-slot'
      case 'armor': return 'armor-slot'
      default: return null
    }
  }

  const equipSlotId = getEquipSlotId(item.type)
  const equipSlot = equipSlotId ? getSlotById(equipSlotId) : null
  const canEquip = equipSlotId && equipSlot && !equipSlot.item
  const TypeIcon = TYPE_ICONS[item.type]

  const closeContextMenu = useCallback(() => {
    setContextMenu(null)
  }, [])

  useEffect(() => {
    if (contextMenu) {
      const handleClickOutside = () => closeContextMenu()
      document.addEventListener('click', handleClickOutside)
      return () => document.removeEventListener('click', handleClickOutside)
    }
  }, [contextMenu, closeContextMenu])

  const handleMouseEnter = useCallback(() => {
    setShowTooltip(true)
  }, [])

  const handleMouseLeave = useCallback(() => {
    setShowTooltip(false)
  }, [])

  if (!item.position) return null

  const shape = item.rotated ? rotateShape(item.shape) : item.shape
  const { w, h } = getItemSize(item)

  return (
    <div
      className={cn(
        'absolute transition-all select-none',
        isSelected && 'z-20',
        isDragging && 'opacity-50'
      )}
      style={{
        left: item.position.x * CELL_SIZE,
        top: item.position.y * CELL_SIZE,
        width: w * CELL_SIZE,
        height: h * CELL_SIZE
      }}
      draggable
      onDragStart={handleDragStart}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onClick={handleClick}
      onContextMenu={handleContextMenu}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Render shape cells */}
      <div
        className="relative w-full h-full"
        style={{ width: w * CELL_SIZE, height: h * CELL_SIZE }}
      >
        {shape.map((row, rowIndex) =>
          row.map((cell, colIndex) => {
            if (!cell) return null

            return (
              <div
                key={`${rowIndex}-${colIndex}`}
                className={cn(
                  'absolute rounded-md shadow-lg flex items-center justify-center text-white transition-all hover:scale-105',
                  isSelected && 'ring-2 ring-blue-500 ring-offset-2 ring-offset-slate-100 dark:ring-offset-slate-900'
                )}
                style={{
                  left: colIndex * CELL_SIZE,
                  top: rowIndex * CELL_SIZE,
                  width: CELL_SIZE,
                  height: CELL_SIZE,
                  backgroundColor: item.color
                }}
              >
                {TypeIcon && (
                  <TypeIcon className="w-4 h-4 opacity-75" />
                )}
              </div>
            )
          })
        )}

        {/* Tooltip */}
        {showTooltip && !isDragging && (
          <div className="absolute -top-12 left-1/2 -translate-x-1/2 z-30 px-3 py-1.5 bg-slate-900/95 text-white text-xs rounded-lg shadow-xl whitespace-nowrap backdrop-blur-sm flex items-center gap-1.5">
            {TypeIcon && <TypeIcon className="w-3 h-3" />}
            {item.name}
          </div>
        )}
      </div>

      {/* Context Menu */}
      {contextMenu && (
        <div
          className="fixed z-50 bg-white/95 dark:bg-slate-800/95 backdrop-blur-md rounded-xl shadow-2xl text-sm border border-slate-200/50 dark:border-slate-700/50 min-w-[160px] overflow-hidden"
          style={{ left: contextMenu.x, top: contextMenu.y }}
        >
          <div className="px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-700/50 border-b border-slate-100 dark:border-slate-700">
            {item.name}
          </div>
          {canEquip && (
            <button
              onClick={() => handleEquip(equipSlotId!)}
              className="w-full px-3 py-2 text-left hover:bg-green-50 dark:hover:bg-green-900/20 cursor-pointer text-green-600 dark:text-green-400 flex items-center gap-2"
            >
              <Shield className="w-4 h-4" />
              Equip to {item.type.charAt(0).toUpperCase() + item.type.slice(1)}
            </button>
          )}
          {equipSlot?.item && (
            <div className="px-3 py-2 text-left text-slate-400 text-xs flex items-center gap-2">
              <Shield className="w-3 h-3" />
              {item.type.charAt(0).toUpperCase() + item.type.slice(1)} slot occupied
            </div>
          )}
          <button
            onClick={handleRotate}
            className="w-full px-3 py-2 text-left hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer flex items-center gap-2 text-slate-700 dark:text-slate-300"
          >
            <RotateCcw className="w-4 h-4" />
            Rotate <kbd className="ml-auto text-xs opacity-50">R</kbd>
          </button>
          <button
            onClick={handleRemove}
            className="w-full px-3 py-2 text-left hover:bg-red-50 dark:hover:bg-red-900/20 cursor-pointer text-red-600 dark:text-red-400 flex items-center gap-2"
          >
            <Trash2 className="w-4 h-4" />
            Remove <kbd className="ml-auto text-xs opacity-50">X</kbd>
          </button>
        </div>
      )}
    </div>
  )
}
