import type { Grid, Item, Position } from '../types'
import { rotateShape } from './shapes'

export function canPlaceItem(grid: Grid, item: Item, x: number, y: number): boolean {
  const shape = item.rotated && item.shape.length > 0
    ? rotateShape(item.shape)
    : item.shape

  const shapeHeight = shape.length
  const shapeWidth = shape[0]?.length || 0

  // Boundary check using shape dimensions
  if (x < 0 || y < 0 || x + shapeWidth > grid.cols || y + shapeHeight > grid.rows) {
    return false
  }

  // Collision check using shape
  for (let row = 0; row < shapeHeight; row++) {
    for (let col = 0; col < shapeWidth; col++) {
      if (shape[row][col]) {
        const gridRow = y + row
        const gridCol = x + col
        if (grid.cells[gridRow][gridCol] !== null && grid.cells[gridRow][gridCol] !== item.id) {
          return false
        }
      }
    }
  }

  return true
}

export function placeItem(grid: Grid, item: Item, x: number, y: number): Grid {
  if (!canPlaceItem(grid, item, x, y)) {
    return grid
  }

  const shape = item.rotated && item.shape.length > 0
    ? rotateShape(item.shape)
    : item.shape

  const newCells = grid.cells.map(row => [...row])

  for (let row = 0; row < shape.length; row++) {
    for (let col = 0; col < shape[row].length; col++) {
      if (shape[row][col]) {
        newCells[y + row][x + col] = item.id
      }
    }
  }

  return { ...grid, cells: newCells }
}

export function removeItem(grid: Grid, item: Item): Grid {
  const newCells = grid.cells.map(row =>
    row.map(cell => (cell === item.id ? null : cell))
  )
  return { ...grid, cells: newCells }
}

export function rotateItem(item: Item): Item {
  return { ...item, rotated: !item.rotated }
}

export function getGridPosition(mouseX: number, mouseY: number, cellSize: number): Position {
  return {
    x: Math.floor(mouseX / cellSize),
    y: Math.floor(mouseY / cellSize)
  }
}
