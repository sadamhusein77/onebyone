import { useInventoryStore, CELL_SIZE } from '../hooks/useInventory'

export function InventoryGrid() {
  const { grid } = useInventoryStore()

  return (
    <div
      className="grid gap-0 bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-700 dark:to-slate-800 border-2 border-slate-300 dark:border-slate-600 rounded-xl overflow-hidden select-none shadow-inner"
      style={{
        gridTemplateColumns: `repeat(${grid.cols}, ${CELL_SIZE}px)`,
        gridTemplateRows: `repeat(${grid.rows}, ${CELL_SIZE}px)`
      }}
    >
      {grid.cells.map((row, rowIndex) =>
        row.map((_, colIndex) => (
          <div
            key={`${rowIndex}-${colIndex}`}
            className="border border-slate-300/50 dark:border-slate-600/50 hover:bg-blue-400/10 dark:hover:bg-blue-500/10 transition-colors"
          />
        ))
      )}
    </div>
  )
}
