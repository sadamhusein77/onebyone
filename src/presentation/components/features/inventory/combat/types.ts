import type { EquipmentSlot } from '../types'

export type Character = {
  id: string
  name: string
  hp: number
  maxHp: number
  equipment: EquipmentSlot[]
}

export type Enemy = {
  id: string
  name: string
  hp: number
  maxHp: number
  damageMultiplier: number
  hasRegen: boolean
  regenAmount: number
}

export type MaterialReward = {
  name: string
  color: string
}

export type CombatState = {
  player: Character
  enemy: Enemy | null
  turn: 'player' | 'enemy'
  diceValue: number
  enemyDiceValue: number
  isEnemyAnimating: boolean
  isSelectingEnemy: boolean
  gameOver: boolean
  winner: 'player' | 'enemy' | null
  rewards: MaterialReward[]
  showRewardPopup: boolean
}

export type Action = {
  id: string
  name: string
  cost: number
  execute: (state: CombatState) => CombatState
}
