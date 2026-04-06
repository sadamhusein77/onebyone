import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Grid, Item, Position, ItemType, ItemShape } from '../types'
import { createGrid } from '../core/grid'
import { canPlaceItem, placeItem, removeItem } from '../core/placement'
import { rotateItem as rotateItemLogic } from '../core/placement'
import { rectangleShape } from '../core/shapes'
import { v4 as uuidv4 } from 'uuid'

type InventoryStore = {
  grid: Grid
  items: Item[]
  selectedItemId: string | null
  draggedItemId: string | null
  ghostPosition: Position | null
  ghostRotation: boolean
  previewValid: boolean

  // Actions
  addItem: (width: number, height: number, color: string, name: string, type?: ItemType, shape?: ItemShape) => string | null
  removeItem: (id: string) => void
  selectItem: (id: string | null) => void
  startDragging: (id: string) => void
  stopDragging: () => void
  moveItem: (id: string, x: number, y: number) => boolean
  rotateItem: (id: string) => void
  updateGhostPosition: (x: number, y: number) => void
  setGhostRotation: (rotated: boolean) => void
  placeItemAtGhost: () => boolean
  getItemById: (id: string) => Item | undefined
  findFirstValidPosition: (item: Item) => Position | null
}

const CELL_SIZE = 50
const GRID_ROWS = 8
const GRID_COLS = 10

export const useInventoryStore = create<InventoryStore>()(
  persist(
    (set, get) => ({
      grid: createGrid(GRID_ROWS, GRID_COLS),
      items: [],
      selectedItemId: null,
      draggedItemId: null,
      ghostPosition: null,
      ghostRotation: false,
      previewValid: false,

      findFirstValidPosition: (item: Item): Position | null => {
        const grid = get().grid
        for (let y = 0; y < grid.rows; y++) {
          for (let x = 0; x < grid.cols; x++) {
            if (canPlaceItem(grid, item, x, y)) {
              return { x, y }
            }
          }
        }
        return null
      },

      addItem: (width, height, color, name, type = 'material', shape) => {
        const state = get()
        const id = uuidv4()
        const itemShape = shape || rectangleShape(width, height)
        const newItem: Item = {
          id,
          width,
          height,
          rotated: false,
          color,
          name,
          type,
          shape: itemShape
        }

        // Find first valid position and place it
        const pos = get().findFirstValidPosition(newItem)

        if (pos) {
          const newGrid = placeItem(state.grid, newItem, pos.x, pos.y)
          set({
            items: [...state.items, { ...newItem, position: pos }],
            grid: newGrid
          })
          return id
        } else {
          // Add without position if no space
          set({ items: [...state.items, newItem] })
          return id
        }
      },

      removeItem: (id) => {
        set(state => {
          const item = state.items.find(i => i.id === id)
          if (!item) return state

          const newGrid = item.position ? removeItem(state.grid, item) : state.grid
          return {
            items: state.items.filter(i => i.id !== id),
            grid: newGrid,
            selectedItemId: state.selectedItemId === id ? null : state.selectedItemId
          }
        })
      },

      selectItem: (id) => {
        set({ selectedItemId: id, ghostRotation: false })
      },

      startDragging: (id) => {
        const item = get().items.find(i => i.id === id)
        set({
          draggedItemId: id,
          ghostRotation: item?.rotated ?? false
        })
      },

      stopDragging: () => {
        set({
          draggedItemId: null,
          ghostPosition: null,
          ghostRotation: false,
          previewValid: false
        })
      },

      moveItem: (id, x, y) => {
        const state = get()
        const item = state.items.find(i => i.id === id)
        if (!item) return false

        const tempItem = { ...item, rotated: state.ghostRotation }
        if (!canPlaceItem(state.grid, tempItem, x, y)) return false

        let newGrid = item.position ? removeItem(state.grid, item) : state.grid
        newGrid = placeItem(newGrid, { ...item, rotated: state.ghostRotation }, x, y)

        set(state => ({
          grid: newGrid,
          items: state.items.map(i =>
            i.id === id ? { ...i, position: { x, y }, rotated: state.ghostRotation } : i
          ),
          ghostPosition: null,
          ghostRotation: false
        }))

        return true
      },

      rotateItem: (id) => {
        set(state => {
          const item = state.items.find(i => i.id === id)
          if (!item || !item.position) return state

          const rotatedItem = rotateItemLogic(item)
          let newGrid = removeItem(state.grid, item)

          if (canPlaceItem(state.grid, rotatedItem, item.position.x, item.position.y)) {
            newGrid = placeItem(newGrid, rotatedItem, item.position.x, item.position.y)
            return {
              items: state.items.map(i => i.id === id ? rotatedItem : i),
              grid: newGrid
            }
          } else {
            // Revert - can't rotate
            return { grid: placeItem(newGrid, item, item.position.x, item.position.y) }
          }
        })
      },

      updateGhostPosition: (x, y) => {
        const state = get()
        const item = state.items.find(i => i.id === state.draggedItemId)
        if (!item) return

        const tempItem = { ...item, rotated: state.ghostRotation }
        const valid = canPlaceItem(state.grid, tempItem, x, y)
        set({ ghostPosition: { x, y }, previewValid: valid })
      },

      setGhostRotation: (rotated) => {
        set(state => {
          const item = state.items.find(i => i.id === state.draggedItemId)
          if (!item) return { ghostRotation: rotated }

          const tempItem = { ...item, rotated }
          const valid = state.ghostPosition
            ? canPlaceItem(state.grid, tempItem, state.ghostPosition.x, state.ghostPosition.y)
            : false

          return { ghostRotation: rotated, previewValid: valid }
        })
      },

      placeItemAtGhost: () => {
        const state = get()
        if (!state.draggedItemId || !state.ghostPosition) return false
        return get().moveItem(state.draggedItemId, state.ghostPosition.x, state.ghostPosition.y)
      },

      getItemById: (id) => {
        return get().items.find(i => i.id === id)
      }
    }),
    {
      name: 'inventory-storage'
    }
  )
)

export { CELL_SIZE, GRID_ROWS, GRID_COLS }