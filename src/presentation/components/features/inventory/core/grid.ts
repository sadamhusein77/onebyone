import type { Grid } from '../types'

export function createGrid(rows: number, cols: number): Grid {
  const cells: (string | null)[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => null)
  )
  return { rows, cols, cells }
}

export function cloneGrid(grid: Grid): Grid {
  return {
    rows: grid.rows,
    cols: grid.cols,
    cells: grid.cells.map(row => [...row])
  }
}
