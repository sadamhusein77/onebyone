import { useEffect, useCallback, useRef, useState } from 'react'
import { useInventoryStore, CELL_SIZE, GRID_ROWS, GRID_COLS } from './hooks/useInventory'
import { InventoryGrid } from './components/InventoryGrid'
import { InventoryItem } from './components/InventoryItem'
import { GhostPreview } from './components/GhostPreview'
import { ItemPalette } from './components/ItemPalette'
import { RecipeList } from './components/RecipeList'
import { CraftingPanel } from './components/CraftingPanel'
import { EquipmentPanel } from './equipment/EquipmentPanel'
import { getGridPosition } from './core/placement'
import { Layers, Swords, Wrench, Package } from 'lucide-react'
import { cn } from '@/lib/utils'

type TabId = 'inventory' | 'equipment' | 'materials' | 'crafting'

const tabs: { id: TabId; label: string; icon: typeof Layers }[] = [
  { id: 'inventory', label: 'Inventory', icon: Package },
  { id: 'equipment', label: 'Equipment', icon: Swords },
  { id: 'materials', label: 'Materials', icon: Layers },
  { id: 'crafting', label: 'Crafting', icon: Wrench },
]

export function InventoryPage() {
  const {
    items,
    draggedItemId,
    setGhostRotation,
    ghostRotation,
    stopDragging,
    updateGhostPosition,
    placeItemAtGhost
  } = useInventoryStore()

  const [activeTab, setActiveTab] = useState<TabId>('inventory')

  const gridContainerRef = useRef<HTMLDivElement>(null)

  // Handle keyboard rotation with R key
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'r' && draggedItemId) {
        setGhostRotation(!ghostRotation)
      }
      if (e.key === 'Escape' && draggedItemId) {
        stopDragging()
      }
    },
    [draggedItemId, ghostRotation, setGhostRotation, stopDragging]
  )

  // Global mouse move/up handlers for drag
  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!draggedItemId || !gridContainerRef.current) return

      const rect = gridContainerRef.current.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top

      // Only track if within grid bounds
      if (x >= 0 && y >= 0 && x < GRID_COLS * CELL_SIZE && y < GRID_ROWS * CELL_SIZE) {
        const gridPos = getGridPosition(x, y, CELL_SIZE)
        updateGhostPosition(gridPos.x, gridPos.y)
      }
    },
    [draggedItemId, updateGhostPosition]
  )

  const handleMouseUp = useCallback(() => {
    if (draggedItemId) {
      placeItemAtGhost()
      stopDragging()
    }
  }, [draggedItemId, placeItemAtGhost, stopDragging])

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])

  useEffect(() => {
    if (draggedItemId) {
      window.addEventListener('mousemove', handleMouseMove)
      window.addEventListener('mouseup', handleMouseUp)
      return () => {
        window.removeEventListener('mousemove', handleMouseMove)
        window.removeEventListener('mouseup', handleMouseUp)
      }
    }
  }, [draggedItemId, handleMouseMove, handleMouseUp])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-slate-50 to-blue-50 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent dark:from-blue-400 dark:to-purple-400 mb-2">
              Workshop
            </h1>
            <p className="text-slate-600 dark:text-slate-400">
              Gather materials, craft powerful equipment, and manage your inventory!
            </p>
          </div>
          <a
            href="/"
            className="px-4 py-2 bg-gradient-to-r from-red-500 to-orange-500 text-white rounded-xl font-medium shadow-lg shadow-red-500/25 hover:from-red-600 hover:to-orange-600 transition-all"
          >
            Go to Battle
          </a>
        </div>

        <div className="flex flex-col xl:flex-row gap-6">
          {/* Left Column - Inventory */}
          <div className="flex-1">
            {/* Inventory Grid */}
            <div className="bg-white dark:bg-slate-800/80 rounded-2xl p-4 shadow-xl border border-slate-200/50 dark:border-slate-700/50">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                  <Package className="w-5 h-5 text-blue-500" />
                  Inventory
                </h2>
                <span className="text-xs text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded-full">
                  {items.length} items
                </span>
              </div>

              <div
                ref={gridContainerRef}
                className="relative"
                data-grid-container
                style={{ width: GRID_COLS * CELL_SIZE, height: GRID_ROWS * CELL_SIZE }}
              >
                <InventoryGrid />

                {/* Render placed items */}
                {items.map(item => (
                  <InventoryItem key={item.id} item={item} />
                ))}

                {/* Ghost preview during drag */}
                <GhostPreview />
              </div>

              <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-700">
                <div className="flex flex-wrap gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <kbd className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-700 rounded border border-slate-200 dark:border-slate-600 font-mono">R</kbd>
                  <span>Rotate</span>
                  <span className="mx-1">•</span>
                  <kbd className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-700 rounded border border-slate-200 dark:border-slate-600 font-mono">Esc</kbd>
                  <span>Cancel</span>
                  <span className="mx-1">•</span>
                  <span>Right-click for options</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Tabs */}
          <div className="flex-1">
            {/* Tab Navigation */}
            <div className="bg-white dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl p-2 shadow-xl border border-slate-200/50 dark:border-slate-700/50 mb-4">
              <div className="flex gap-3 flex-wrap">
                {tabs.map(tab => {
                  const Icon = tab.icon
                  const isActive = activeTab === tab.id
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={cn(
                        'flex-1 min-w-[70px] flex items-center justify-center gap-1.5 py-2 px-4 rounded-xl text-sm font-medium transition-all text-center',
                        isActive
                          ? 'bg-gradient-to-br from-blue-500 to-purple-500 text-white shadow-lg shadow-blue-500/25'
                          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
                      )}
                    >
                      <Icon className="w-4 h-4 flex-shrink-0" />
                      <span className="whitespace-nowrap">{tab.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Tab Content */}
            <div className="space-y-4">
              {activeTab === 'inventory' && (
                <div className="bg-white dark:bg-slate-800/80 rounded-2xl p-4 shadow-xl border border-slate-200/50 dark:border-slate-700/50 text-center text-slate-500 dark:text-slate-400">
                  <p>Use the inventory grid on the left to manage your items.</p>
                </div>
              )}

              {activeTab === 'materials' && (
                <div className="bg-white dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl p-4 shadow-xl border border-slate-200/50 dark:border-slate-700/50">
                  <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
                    <Layers className="w-4 h-4 text-blue-500" />
                    Materials Palette
                  </h3>
                  <ItemPalette />
                </div>
              )}

              {activeTab === 'equipment' && (
                <div className="space-y-4">
                  <EquipmentPanel />
                </div>
              )}

              {activeTab === 'crafting' && (
                <div className="space-y-4">
                  <div className="bg-white dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl p-4 shadow-xl border border-slate-200/50 dark:border-slate-700/50">
                    <RecipeList />
                  </div>
                  <CraftingPanel />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
