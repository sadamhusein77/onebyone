import { useInventoryStore, CELL_SIZE } from '../hooks/useInventory'
import { getItemSize } from '../core/item'
import { rotateShape } from '../core/shapes'
import { cn } from '@/lib/utils'

export function GhostPreview() {
  const { draggedItemId, ghostPosition, ghostRotation, previewValid, items } =
    useInventoryStore()

  if (!draggedItemId || !ghostPosition) return null

  const item = items.find(i => i.id === draggedItemId)
  if (!item) return null

  const shape = ghostRotation ? rotateShape(item.shape) : item.shape
  const { w, h } = ghostRotation
    ? { w: shape[0]?.length || item.width, h: shape.length }
    : getItemSize({ ...item, rotated: ghostRotation })

  return (
    <div
      className="absolute pointer-events-none z-10"
      style={{
        left: ghostPosition.x * CELL_SIZE,
        top: ghostPosition.y * CELL_SIZE,
        width: w * CELL_SIZE,
        height: h * CELL_SIZE
      }}
    >
      {shape.map((row, rowIndex) =>
        row.map((cell, colIndex) => {
          if (!cell) return null

          return (
            <div
              key={`${rowIndex}-${colIndex}`}
              className={cn(
                'absolute rounded-sm border-2 border-dashed',
                previewValid
                  ? 'bg-green-500/30 border-green-500'
                  : 'bg-red-500/30 border-red-500'
              )}
              style={{
                left: colIndex * CELL_SIZE,
                top: rowIndex * CELL_SIZE,
                width: CELL_SIZE,
                height: CELL_SIZE
              }}
            />
          )
        })
      )}
    </div>
  )
}
