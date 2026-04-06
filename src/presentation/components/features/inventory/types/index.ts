// Grid types
export type Grid = {
  rows: number
  cols: number
  cells: (string | null)[][]
}

export type Position = {
  x: number
  y: number
}

// Item types
export type ItemType = 'material' | 'weapon' | 'consumable' | 'helmet' | 'armor'

// Shape is a 2D boolean array where true = cell is filled
// Dimensions should match height x width
export type ItemShape = boolean[][]

export type Item = {
  id: string
  width: number
  height: number
  rotated: boolean
  position?: Position
  color: string
  name: string
  type: ItemType
  shape: ItemShape // Defines which cells are actually filled
}

// RecipeOutput is like Item but without id and position (those are assigned on craft)
export type RecipeOutput = Omit<Item, 'id' | 'position'>

// Recipe types
export type RecipeInput = {
  itemId: string
  quantity: number
}

export type Recipe = {
  id: string
  name: string
  inputs: RecipeInput[]
  output: RecipeOutput
}

// Inventory state
export type InventoryState = {
  grid: Grid
  items: Item[]
  selectedItemId: string | null
  draggedItemId: string | null
  ghostPosition: Position | null
  ghostRotation: boolean
  previewValid: boolean
}

// Inventory layer for multi-layer system
export type InventoryLayer = {
  id: string
  name: string
  grid: Grid
  items: Item[]
}

export type InventorySystem = {
  layers: InventoryLayer[]
  activeLayerId: string
}

// Equipment types
export type EquipmentSlotType = 'helmet' | 'weapon' | 'armor'

export type EquipmentSlot = {
  id: string
  slotType: EquipmentSlotType
  item: Item | null
}
