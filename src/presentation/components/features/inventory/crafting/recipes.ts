import type { Recipe, RecipeOutput } from '../types'
import { rectangleShape, lShape, jShape, tShape, plusShape, smallLShape } from '../core/shapes'

const createOutput = (
  name: string,
  shape: boolean[][],
  color: string,
  type: RecipeOutput['type']
): RecipeOutput => ({
  width: shape[0]?.length || 1,
  height: shape.length,
  color,
  name,
  type,
  shape,
  rotated: false
})

export const PRESET_ITEMS: RecipeOutput[] = [
  createOutput('Wood', rectangleShape(2, 2), '#3b82f6', 'material'),
  createOutput('Iron Ore', rectangleShape(1, 2), '#f59e0b', 'material'),
  createOutput('Leather', rectangleShape(2, 1), '#22c55e', 'material'),
  createOutput('Ruby', rectangleShape(1, 1), '#ef4444', 'material'),
  createOutput('Magic Dust', rectangleShape(1, 1), '#8b5cf6', 'material'),
  createOutput('Crystal', rectangleShape(1, 1), '#06b6d4', 'material')
]

export const RECIPES: Recipe[] = [
  {
    id: 'wood_sword',
    name: 'Wood Sword',
    inputs: [{ itemId: 'wood', quantity: 3 }],
    output: createOutput('Wood Sword', rectangleShape(1, 3), '#8b4513', 'weapon')
  },
  {
    id: 'iron_sword',
    name: 'Iron Sword',
    inputs: [
      { itemId: 'iron_ore', quantity: 2 },
      { itemId: 'wood', quantity: 1 }
    ],
    output: createOutput('Iron Sword', rectangleShape(1, 3), '#6b7280', 'weapon')
  },
  {
    id: 'ruby_sword',
    name: 'Ruby Sword',
    inputs: [
      { itemId: 'ruby', quantity: 2 },
      { itemId: 'iron_ore', quantity: 2 },
      { itemId: 'magic_dust', quantity: 1 }
    ],
    output: createOutput('Ruby Sword', rectangleShape(1, 3), '#dc2626', 'weapon')
  },
  {
    id: 'leather_armor',
    name: 'Leather Armor',
    inputs: [{ itemId: 'leather', quantity: 4 }],
    output: createOutput('Leather Armor', rectangleShape(2, 3), '#a16207', 'armor')
  },
  {
    id: 'crystal_staff',
    name: 'Crystal Staff',
    inputs: [
      { itemId: 'crystal', quantity: 3 },
      { itemId: 'wood', quantity: 2 },
      { itemId: 'magic_dust', quantity: 2 }
    ],
    output: createOutput('Crystal Staff', rectangleShape(1, 4), '#0ea5e9', 'weapon')
  },
  {
    id: 'health_potion',
    name: 'Health Potion',
    inputs: [{ itemId: 'crystal', quantity: 1 }],
    output: createOutput('Health Potion', rectangleShape(1, 1), '#f43f5e', 'consumable')
  },
  // L-shaped weapons
  {
    id: 'l_blade',
    name: 'L Blade',
    inputs: [
      { itemId: 'iron_ore', quantity: 3 },
      { itemId: 'ruby', quantity: 1 }
    ],
    output: createOutput('L Blade', lShape(), '#c0c0c0', 'weapon')
  },
  {
    id: 'j_blade',
    name: 'J Blade',
    inputs: [
      { itemId: 'iron_ore', quantity: 3 },
      { itemId: 'ruby', quantity: 1 }
    ],
    output: createOutput('J Blade', jShape(), '#c0c0c0', 'weapon')
  },
  {
    id: 't_blade',
    name: 'T Blade',
    inputs: [
      { itemId: 'iron_ore', quantity: 4 },
      { itemId: 'magic_dust', quantity: 2 }
    ],
    output: createOutput('T Blade', tShape(), '#c0c0c0', 'weapon')
  },
  {
    id: 'iron_helmet',
    name: 'Iron Helmet',
    inputs: [{ itemId: 'iron_ore', quantity: 3 }],
    output: createOutput('Iron Helmet', plusShape(), '#71717a', 'helmet')
  },
  {
    id: 'ruby_helmet',
    name: 'Ruby Helmet',
    inputs: [
      { itemId: 'ruby', quantity: 2 },
      { itemId: 'iron_ore', quantity: 2 }
    ],
    output: createOutput('Ruby Helmet', plusShape(), '#b91c1c', 'helmet')
  },
  {
    id: 'crystal_shield',
    name: 'Crystal Shield',
    inputs: [
      { itemId: 'crystal', quantity: 3 },
      { itemId: 'leather', quantity: 2 }
    ],
    output: createOutput('Crystal Shield', smallLShape(), '#22d3ee', 'armor')
  }
]
