import type { ItemShape } from '../types'

// Helper to create rectangular shape
export function rectangleShape(width: number, height: number): ItemShape {
  return Array.from({ length: height }, () =>
    Array.from({ length: width }, () => true)
  )
}

// L-shape (3x2 bounding box)
export function lShape(): ItemShape {
  return [
    [true, false],
    [true, false],
    [true, true]
  ]
}

// J-shape (3x2 bounding box, mirror of L)
export function jShape(): ItemShape {
  return [
    [false, true],
    [false, true],
    [true, true]
  ]
}

// T-shape (3x2 bounding box)
export function tShape(): ItemShape {
  return [
    [true, true, true],
    [false, true, false]
  ]
}

// S-shape (3x2 bounding box)
export function sShape(): ItemShape {
  return [
    [false, true, true],
    [true, true, false]
  ]
}

// Z-shape (3x2 bounding box)
export function zShape(): ItemShape {
  return [
    [true, true, false],
    [false, true, true]
  ]
}

// Plus shape (3x3 bounding box)
export function plusShape(): ItemShape {
  return [
    [false, true, false],
    [true, true, true],
    [false, true, false]
  ]
}

// Small L (2x2 bounding box)
export function smallLShape(): ItemShape {
  return [
    [true, false],
    [true, true]
  ]
}

// Diamond shape (3x2 bounding box)
export function diamondShape(): ItemShape {
  return [
    [false, true, false],
    [true, true, true]
  ]
}

// Rotate a shape 90 degrees clockwise
export function rotateShape(shape: ItemShape): ItemShape {
  const rows = shape.length
  const cols = shape[0].length
  const rotated: ItemShape = []

  for (let col = 0; col < cols; col++) {
    rotated[col] = []
    for (let row = rows - 1; row >= 0; row--) {
      rotated[col][rows - 1 - row] = shape[row][col]
    }
  }

  return rotated
}
