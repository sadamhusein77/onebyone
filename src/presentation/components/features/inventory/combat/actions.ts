import type { Action, CombatState } from './types'
import type { EquipmentSlot } from '../types'

// Calculate bonuses from equipment - only counts equipment for display
function getEquipmentBonuses(equipment: EquipmentSlot[]) {
  let attackBonus = 0
  let healBonus = 0

  for (const slot of equipment) {
    if (!slot.item) continue

    // Weapons give +1 attack bonus
    if (slot.item.type === 'weapon') {
      attackBonus += 1
    }

    // Armor gives +1 heal bonus
    if (slot.item.type === 'armor') {
      healBonus += 1
    }
  }

  return { attackBonus, healBonus }
}

export const BASE_ACTIONS: Action[] = [
  {
    id: 'attack',
    name: 'Attack',
    cost: 2,
    execute: (state: CombatState) => ({
      ...state,
      enemy: state.enemy ? {
        ...state.enemy,
        hp: Math.max(0, state.enemy.hp - state.diceValue)
      } : null,
      diceValue: state.diceValue - 2
    })
  },
  {
    id: 'heavy_attack',
    name: 'Heavy Attack',
    cost: 4,
    execute: (state: CombatState) => ({
      ...state,
      enemy: state.enemy ? {
        ...state.enemy,
        hp: Math.max(0, state.enemy.hp - state.diceValue)
      } : null,
      diceValue: state.diceValue - 4
    })
  },
  {
    id: 'heal',
    name: 'Heal',
    cost: 3,
    execute: (state: CombatState) => ({
      ...state,
      player: {
        ...state.player,
        hp: Math.min(state.player.maxHp, state.player.hp + state.diceValue)
      },
      diceValue: state.diceValue - 3
    })
  }
]

export function getActionsFromEquipment(equipment: EquipmentSlot[]): Action[] {
  const actions: Action[] = [...BASE_ACTIONS]

  for (const slot of equipment) {
    if (!slot.item) continue

    if (slot.item.type === 'weapon') {
      actions.push({
        id: `weapon_attack_${slot.item.id}`,
        name: `${slot.item.name} Strike`,
        cost: 2,
        execute: (state: CombatState) => {
          // Weapon strike gets +1 bonus from the weapon
          const totalDamage = state.diceValue + 1

          return {
            ...state,
            enemy: state.enemy ? {
              ...state.enemy,
              hp: Math.max(0, state.enemy.hp - totalDamage)
            } : null,
            diceValue: state.diceValue - 2
          }
        }
      })
    }

    if (slot.item.type === 'armor') {
      actions.push({
        id: `armor_defend_${slot.item.id}`,
        name: `${slot.item.name} Defend`,
        cost: 1,
        execute: (state: CombatState) => {
          // Armor defend gets +1 bonus from the armor
          const totalHeal = state.diceValue + 1

          return {
            ...state,
            player: {
              ...state.player,
              hp: Math.min(state.player.maxHp, state.player.hp + totalHeal)
            },
            diceValue: state.diceValue - 1
          }
        }
      })
    }
  }

  return actions
}

// Export bonus calculator for UI display
export { getEquipmentBonuses }