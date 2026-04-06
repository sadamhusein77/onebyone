export type MaterialReward = {
  name: string
  color: string
  chance: number // 0-100 percentage
}

export type EnemyTemplate = {
  id: string
  name: string
  hp: number
  description: string
  color: string
  // Damage multiplier: damage = diceValue * multiplier
  damageMultiplier: number
  // If true, enemy heals a bit each turn
  hasRegen: boolean
  regenAmount: number
  // Rewards on defeat
  rewards: MaterialReward[]
  rewardCount: { min: number; max: number }
}

export const ENEMIES: EnemyTemplate[] = [
  {
    id: 'goblin',
    name: 'Goblin',
    hp: 50,
    description: 'A weak but quick foe. Low HP, standard damage.',
    color: 'emerald',
    damageMultiplier: 1,
    hasRegen: false,
    regenAmount: 0,
    rewards: [
      { name: 'Wood', color: 'bg-amber-600', chance: 80 },
      { name: 'Stone', color: 'bg-slate-500', chance: 60 },
      { name: 'Iron Ore', color: 'bg-blue-400', chance: 30 }
    ],
    rewardCount: { min: 1, max: 2 }
  },
  {
    id: 'skeleton',
    name: 'Skeleton',
    hp: 80,
    description: 'Undead warrior with bony armor. High HP but lower damage.',
    color: 'slate',
    damageMultiplier: 0.8,
    hasRegen: false,
    regenAmount: 0,
    rewards: [
      { name: 'Bone', color: 'bg-slate-300', chance: 80 },
      { name: 'Stone', color: 'bg-slate-500', chance: 70 },
      { name: 'Iron Ore', color: 'bg-blue-400', chance: 40 }
    ],
    rewardCount: { min: 2, max: 3 }
  },
  {
    id: 'demon',
    name: 'Demon',
    hp: 60,
    description: 'Hellish beast that regenerates. Medium HP with lifesteal.',
    color: 'red',
    damageMultiplier: 1.2,
    hasRegen: true,
    regenAmount: 3,
    rewards: [
      { name: 'Fire Essence', color: 'bg-red-500', chance: 70 },
      { name: 'Iron Ore', color: 'bg-blue-400', chance: 60 },
      { name: 'Gold Ore', color: 'bg-yellow-500', chance: 40 }
    ],
    rewardCount: { min: 2, max: 4 }
  },
  {
    id: 'dragon',
    name: 'Dragon',
    hp: 120,
    description: 'Ancient terror. Very high HP but lower accuracy.',
    color: 'orange',
    damageMultiplier: 0.6,
    hasRegen: false,
    regenAmount: 0,
    rewards: [
      { name: 'Dragon Scale', color: 'bg-orange-500', chance: 90 },
      { name: 'Fire Essence', color: 'bg-red-500', chance: 80 },
      { name: 'Gold Ore', color: 'bg-yellow-500', chance: 70 },
      { name: 'Ancient Bone', color: 'bg-amber-700', chance: 50 }
    ],
    rewardCount: { min: 3, max: 5 }
  }
]

export function getEnemyById(id: string): EnemyTemplate {
  return ENEMIES.find(e => e.id === id) || ENEMIES[0]
}

// Roll for rewards when enemy is defeated
export function rollRewards(enemy: EnemyTemplate): MaterialReward[] {
  const count = Math.floor(Math.random() * (enemy.rewardCount.max - enemy.rewardCount.min + 1)) + enemy.rewardCount.min
  const rewards: MaterialReward[] = []

  for (let i = 0; i < count; i++) {
    for (const reward of enemy.rewards) {
      if (Math.random() * 100 < reward.chance) {
        rewards.push(reward)
        break // Only one reward per "slot"
      }
    }
  }

  return rewards
}