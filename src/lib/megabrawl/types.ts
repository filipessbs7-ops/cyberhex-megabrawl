export type ElementType = 'fire' | 'electric' | 'mech' | 'nature' | 'cosmic';
export type HeroRole = 'tank' | 'dps' | 'assassin' | 'support';
export type HeroRarity = 'rare' | 'epic' | 'legendary' | 'mythic_op';

export interface Skin {
  id: string;
  name: string;
  description: string;
  unlocked: boolean;
  priceGems: number;
  previewColor: string;
  glowColor: string;
  armorStyle: string;
  childFlavorText: string;
  adultHiddenText: string;
  hiddenStats: {
    critRateBonus: number; // e.g. 0.15 = +15%
    critDmgBonus: number;  // e.g. 0.25 = +25%
    atkSpeedBonus: number; // e.g. 0.20 = +20%
    dpsMultiplier: number; // e.g. 1.10 = +10%
    hpBonus: number;       // e.g. 500
  };
}

export interface HeroPassive {
  unlockStars: number;
  name: string;
  description: string;
  effectType: 'burn_aura' | 'chain_lightning' | 'shield_taunt' | 'team_heal' | 'execute_low_hp' | 'overlord_supremacy';
  value: number;
}

export interface HeroSkill {
  name: string;
  description: string;
  manaCost: number;
  multiplier: number;
  animationType: 'meteor' | 'thunderstorm' | 'earthquake' | 'life_bloom' | 'void_slash' | 'apocalypse_laser';
}

export interface HeroDefinition {
  id: string;
  name: string;
  title: string;
  element: ElementType;
  role: HeroRole;
  rarity: HeroRarity;
  avatarIcon: string;
  color: string;
  bgGradient: string;
  baseHp: number;
  baseAttack: number;
  baseDefense: number;
  baseAttackSpeed: number; // attacks per second
  baseCritRate: number;    // 0 to 1
  baseCritDamage: number;  // e.g. 1.5
  range: number;           // 1 = melee, 2+ = ranged
  maxMana: number;
  skill: HeroSkill;
  passives: HeroPassive[];
  skins: Skin[];
  isSeasonPassBoss?: boolean;
}

export interface PlayerHeroState {
  heroId?: string;
  level: number;       // 1 to 100
  stars: number;       // 1 to 5
  fragments: number;   // current fragments
  equippedSkinId?: string;
  unlocked: boolean;
}

export interface GridPosition {
  x: number; // 0 to 5 (0-2 player side, 3-5 enemy side)
  y: number; // 0 to 3 (rows)
}

export interface CombatUnit {
  uid: string;
  heroId: string;
  side: 'player' | 'enemy';
  name: string;
  element: ElementType;
  role: HeroRole;
  rarity: HeroRarity;
  avatarIcon: string;
  color: string;
  gridX: number;
  gridY: number;
  // dynamic combat state
  maxHp: number;
  currentHp: number;
  maxMana: number;
  currentMana: number;
  attack: number;
  defense: number;
  attackSpeed: number;
  critRate: number;
  critDamage: number;
  range: number;
  skill: HeroSkill;
  stars: number;
  level: number;
  isDead: boolean;
  attackCooldown: number;
  targetUid?: string;
  isCastingUltimate: boolean;
  activePassives: HeroPassive[];
  equippedSkin?: Skin;
  hasP2WSkinBonus: boolean;
  // Visual stats tracker
  totalDamageDealt: number;
  totalDamageTaken: number;
  totalHealDealt: number;
  shieldHp: number;
  statusEffects: {
    burning?: number;
    stunned?: number;
    buffedAtk?: number;
  };
}

export interface DamagePopup {
  id: string;
  targetUid: string;
  value: number | string;
  type: 'damage' | 'crit' | 'p2w' | 'heal' | 'shield' | 'nerf';
  x: number; // percentage in arena
  y: number;
  timestamp: number;
}

export interface SynergyInfo {
  type: ElementType | HeroRole;
  category: 'element' | 'role';
  name: string;
  count: number;
  tier: number; // 0, 1, 2
  thresholds: number[];
  description: string;
}

export interface PlayerProfile {
  name: string;
  coins: number;
  gems: number;
  automationTickets: number;
  energy: number;
  maxEnergy: number;
  lastEnergyRefill: number;
  vipLevel: number;
  creditCardSwipes: number;
  rankedTrophies: number;
  seasonNerfed: boolean; // flag for seasonal patch nerf!
  seasonPass: {
    level: number;
    xp: number;
    isVipPurchased: boolean;
    claimedRewards: number[];
  };
}

export interface ArenaOpponent {
  id: string;
  name: string;
  avatar: string;
  title: string;
  trophies: number;
  p2wRank: string;
  spendingEstimate: string;
  formation: {
    heroId: string;
    level: number;
    stars: number;
    gridX: number;
    gridY: number;
    skinId?: string;
  }[];
}
