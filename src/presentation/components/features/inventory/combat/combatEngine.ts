import type { Action, CombatState } from './types'
import { getEnemyById, rollRewards } from './enemies'

export function applyAction(
  action: Action,
  state: CombatState
): CombatState {
  if (state.diceValue < action.cost) return state
  if (state.turn !== 'player') return state
  if (state.gameOver) return state
  if (!state.enemy) return state

  const newState = action.execute(state)

  // Check for game over - enemy defeated
  if (newState.enemy && newState.enemy.hp <= 0) {
    // Roll for rewards from defeated enemy
    const enemyTemplate = getEnemyById(newState.enemy.id)
    const rewards = rollRewards(enemyTemplate)

    return {
      ...newState,
      gameOver: true,
      winner: 'player',
      rewards,
      showRewardPopup: true
    }
  }

  if (newState.player.hp <= 0) {
    return {
      ...newState,
      gameOver: true,
      winner: 'enemy'
    }
  }

  return newState
}

export function endTurn(state: CombatState): CombatState {
  return {
    ...state,
    turn: state.turn === 'player' ? 'enemy' : 'player',
    diceValue: 0
  }
}

export function enemyTurn(state: CombatState): CombatState {
  if (state.gameOver) return state

  // Roll enemy dice (this will be shown in animation)
  const enemyDice = rollDice()

  return {
    ...state,
    enemyDiceValue: enemyDice,
    isEnemyAnimating: true
  }
}

export function applyEnemyDamage(state: CombatState): CombatState {
  if (state.gameOver) return state
  if (!state.enemy) return state

  // Damage equals the enemy dice value with multiplier
  // If dice is 1, enemy misses (0 damage)
  let damage = state.enemyDiceValue < 2 ? 0 : state.enemyDiceValue
  damage = Math.floor(damage * state.enemy.damageMultiplier)

  const newState: CombatState = {
    ...state,
    player: {
      ...state.player,
      hp: Math.max(0, state.player.hp - damage)
    },
    turn: 'player' as const,
    isEnemyAnimating: false
  }

  // Apply enemy regen if they have it
  if (state.enemy.hasRegen && state.enemy.hp < state.enemy.maxHp) {
    newState.enemy = {
      ...state.enemy,
      hp: Math.min(state.enemy.maxHp, state.enemy.hp + state.enemy.regenAmount)
    }
  }

  // Check for game over
  if (newState.player.hp <= 0) {
    return {
      ...newState,
      gameOver: true,
      winner: 'enemy'
    }
  }

  return newState
}

function rollDice(sides = 6): number {
  return Math.floor(Math.random() * sides) + 1
}