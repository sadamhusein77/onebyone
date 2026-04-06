import type { Item, Position, ItemType, ItemShape } from '../types'
import { rectangleShape, rotateShape } from './shapes'

export function getItemSize(item: Item): { w: number; h: number } {
  const shape = item.rotated && item.shape.length > 0
    ? rotateShape(item.shape)
    : item.shape

  return {
    w: shape[0]?.length || item.width,
    h: shape.length || item.height
  }
}

export function createItem(
  id: string,
  width: number,
  height: number,
  color: string,
  name: string,
  type: ItemType = 'material',
  shape?: ItemShape
): Item {
  return {
    id,
    width,
    height,
    rotated: false,
    color,
    name,
    type,
    shape: shape || rectangleShape(width, height)
  }
}

export function setItemPosition(item: Item, position: Position): Item {
  return { ...item, position }
}
