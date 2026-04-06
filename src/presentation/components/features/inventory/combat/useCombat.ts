import { create } from 'zustand'
import type { Action, CombatState, Character, Enemy } from './types'
import { useEquipmentStore } from '../hooks/useEquipment'
import { rollDice } from './dice'
import { applyAction, endTurn, enemyTurn, applyEnemyDamage } from './combatEngine'
import { getActionsFromEquipment } from './actions'
import { ENEMIES, getEnemyById } from './enemies'

function createEnemy(templateId?: string): Enemy {
  const template = getEnemyById(templateId || 'goblin')
  return {
    id: template.id,
    name: template.name,
    hp: template.hp,
    maxHp: template.hp,
    damageMultiplier: template.damageMultiplier,
    hasRegen: template.hasRegen,
    regenAmount: template.regenAmount
  }
}

function createInitialState(): CombatState {
  const equipmentSlots = useEquipmentStore.getState().slots

  const player: Character = {
    id: 'player',
    name: 'Hero',
    hp: 100,
    maxHp: 100,
    equipment: equipmentSlots
  }

  return {
    player,
    enemy: null,
    turn: 'player',
    diceValue: 0,
    enemyDiceValue: 0,
    isEnemyAnimating: false,
    isSelectingEnemy: false,
    gameOver: false,
    winner: null,
    rewards: [],
    showRewardPopup: false
  }
}

type CombatStore = {
  state: CombatState
  actions: Action[]
  availableEnemies: typeof ENEMIES

  roll: (value?: number) => void
  performAction: (action: Action) => void
  nextTurn: () => void
  applyEnemyDamage: () => void
  refreshActions: () => void
  startBattle: () => void
  confirmEnemy: (enemyId: string) => void
  resetCombat: () => void
  hideRewardPopup: () => void
}

export const useCombatStore = create<CombatStore>((set, get) => ({
  state: createInitialState(),
  actions: getActionsFromEquipment(useEquipmentStore.getState().slots),
  availableEnemies: ENEMIES,

  roll: (value?: number) => {
    const rollValue = value ?? rollDice()
    set(state => ({
      state: {
        ...state.state,
        diceValue: state.state.diceValue + rollValue
      }
    }))
  },

  performAction: (action) => {
    const newState = applyAction(action, get().state)
    set({ state: newState })
  },

  nextTurn: () => {
    let newState = endTurn(get().state)

    if (newState.turn === 'enemy' && newState.enemy) {
      newState = enemyTurn(newState)
    }

    set({ state: newState })
  },

  applyEnemyDamage: () => {
    set({ state: applyEnemyDamage(get().state) })
  },

  refreshActions: () => {
    const equipmentSlots = useEquipmentStore.getState().slots
    set({
      actions: getActionsFromEquipment(equipmentSlots),
      state: {
        ...get().state,
        player: {
          ...get().state.player,
          equipment: equipmentSlots
        }
      }
    })
  },

  startBattle: () => {
    // Refresh actions from current equipment before battle
    const equipmentSlots = useEquipmentStore.getState().slots
    const actions = getActionsFromEquipment(equipmentSlots)

    const player: Character = {
      id: 'player',
      name: 'Hero',
      hp: 100,
      maxHp: 100,
      equipment: equipmentSlots
    }

    set({
      state: {
        ...get().state,
        player,
        isSelectingEnemy: true
      },
      actions
    })
  },

  confirmEnemy: (enemyId: string) => {
    const equipmentSlots = useEquipmentStore.getState().slots
    const actions = getActionsFromEquipment(equipmentSlots)

    const player: Character = {
      id: 'player',
      name: 'Hero',
      hp: 100,
      maxHp: 100,
      equipment: equipmentSlots
    }

    set({
      state: {
        player,
        enemy: createEnemy(enemyId),
        turn: 'player',
        diceValue: 0,
        enemyDiceValue: 0,
        isEnemyAnimating: false,
        isSelectingEnemy: false,
        gameOver: false,
        winner: null,
        rewards: [],
        showRewardPopup: false
      },
      actions
    })
  },

  resetCombat: () => {
    // Refresh actions from current equipment
    const equipmentSlots = useEquipmentStore.getState().slots
    const actions = getActionsFromEquipment(equipmentSlots)

    const player: Character = {
      id: 'player',
      name: 'Hero',
      hp: 100,
      maxHp: 100,
      equipment: equipmentSlots
    }

    set({
      state: {
        ...get().state,
        player,
        enemy: null,
        isSelectingEnemy: true,
        gameOver: false,
        winner: null,
        turn: 'player',
        diceValue: 0,
        enemyDiceValue: 0,
        isEnemyAnimating: false,
        rewards: [],
        showRewardPopup: false
      },
      actions
    })
  },

  hideRewardPopup: () => {
    set(state => ({
      state: {
        ...state.state,
        showRewardPopup: false,
        rewards: []
      }
    }))
  }
}))