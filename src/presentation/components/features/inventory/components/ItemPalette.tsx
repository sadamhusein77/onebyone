import { useState } from 'react'
import { useInventoryStore } from '../hooks/useInventory'
import { PRESET_ITEMS } from '../crafting/recipes'
import { cn } from '@/lib/utils'

interface ItemPaletteProps {
  className?: string
}

export function ItemPalette({ className }: ItemPaletteProps) {
  const { addItem } = useInventoryStore()
  const [addingItem, setAddingItem] = useState<string | null>(null)

  const handleAddItem = (preset: typeof PRESET_ITEMS[0]) => {
    addItem(preset.width, preset.height, preset.color, preset.name, preset.type, preset.shape)
    setAddingItem(preset.name)
    setTimeout(() => setAddingItem(null), 300)
  }

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Click an item to add it to your inventory
      </p>
      <div className="grid grid-cols-4 gap-2">
        {PRESET_ITEMS.map((preset, index) => (
          <button
            key={index}
            onClick={() => handleAddItem(preset)}
            className={cn(
              'flex flex-col items-center justify-center rounded-xl text-white text-xs font-medium shadow-md hover:shadow-lg hover:scale-110 transition-all cursor-pointer p-2 aspect-square',
              addingItem === preset.name && 'ring-2 ring-white ring-offset-2 ring-offset-slate-100 dark:ring-offset-slate-800 scale-110'
            )}
            style={{
              backgroundColor: preset.color,
              minWidth: '40px',
              minHeight: '40px'
            }}
            title={`${preset.name} (${preset.width}x${preset.height})`}
          >
            <span className="truncate text-[10px] font-semibold">{preset.name}</span>
            <span className="text-[8px] opacity-75">{preset.width}x{preset.height}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
