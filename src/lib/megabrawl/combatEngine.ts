import {
  CombatUnit,
  DamagePopup,
  GridPosition,
  HeroDefinition,
  PlayerHeroState,
  Skin,
  SynergyInfo,
  ElementType,
  HeroRole
} from './types';
import { HERO_CATALOG } from './data';

export interface CombatState {
  units: CombatUnit[];
  popups: DamagePopup[];
  time: number;
  winner: 'player' | 'enemy' | 'draw' | null;
  synergies: {
    player: SynergyInfo[];
    enemy: SynergyInfo[];
  };
  battleLog: string[];
}

export function calculateUnitStats(
  heroDef: HeroDefinition,
  level: number,
  stars: number,
  skin?: Skin,
  seasonNerfed: boolean = false
) {
  // Stat scaling: Level gives linear boost, Stars give massive multipliers!
  const levelMultiplier = 1 + (level - 1) * 0.04;
  const starMultiplier = Math.pow(1.5, stars - 1);

  let hp = Math.round(heroDef.baseHp * levelMultiplier * starMultiplier);
  let attack = Math.round(heroDef.baseAttack * levelMultiplier * starMultiplier);
  let defense = Math.round(heroDef.baseDefense * (1 + (level - 1) * 0.02) * (1 + (stars - 1) * 0.3));
  let attackSpeed = heroDef.baseAttackSpeed;
  let critRate = heroDef.baseCritRate;
  let critDamage = heroDef.baseCritDamage;

  // Apply hidden skin attributes (The P2W Satirical Secret!)
  if (skin && skin.hiddenStats) {
    critRate += skin.hiddenStats.critRateBonus;
    critDamage += skin.hiddenStats.critDmgBonus;
    attackSpeed *= (1 + skin.hiddenStats.atkSpeedBonus);
    attack = Math.round(attack * skin.hiddenStats.dpsMultiplier);
    hp += skin.hiddenStats.hpBonus;
  }

  // The Seasonal Patch Nerf mechanic!
  if (heroDef.isSeasonPassBoss && seasonNerfed) {
    attack = Math.round(attack * 0.15); // -85% Nerf!
    hp = Math.round(hp * 0.35);         // -65% HP!
  }

  return { hp, attack, defense, attackSpeed, critRate, critDamage };
}

export function calculateSynergies(units: CombatUnit[]): SynergyInfo[] {
  const elementCounts: Partial<Record<ElementType, number>> = {};
  const roleCounts: Partial<Record<HeroRole, number>> = {};

  const uniqueHeroes = new Set<string>();
  for (const u of units) {
    if (!u.isDead && !uniqueHeroes.has(u.heroId)) {
      uniqueHeroes.add(u.heroId);
      elementCounts[u.element] = (elementCounts[u.element] || 0) + 1;
      roleCounts[u.role] = (roleCounts[u.role] || 0) + 1;
    }
  }

  const synergies: SynergyInfo[] = [];

  // Element synergies
  const elemNames: Record<ElementType, string> = {
    fire: 'Fogo Infernal',
    electric: 'Ciber-Elétrico',
    mech: 'Blindagem Mecânica',
    nature: 'Bênção da Natureza',
    cosmic: 'Poder Cósmico',
  };

  (Object.keys(elemNames) as ElementType[]).forEach((elem) => {
    const count = elementCounts[elem] || 0;
    if (count >= 2) {
      synergies.push({
        type: elem,
        category: 'element',
        name: elemNames[elem],
        count,
        tier: count >= 3 ? 2 : 1,
        thresholds: [2, 3],
        description:
          elem === 'fire'
            ? '+25% de Dano e queima inimigos'
            : elem === 'electric'
            ? '+30% Velocidade de Ataque relâmpago'
            : elem === 'mech'
            ? 'Todos os aliados ganham +450 de Escudo'
            : elem === 'nature'
            ? 'Regenera 4% de HP a cada 2 segundos'
            : 'Gera +35 de Mana inicial na batalha',
      });
    }
  });

  // Role synergies
  const roleNames: Record<HeroRole, string> = {
    tank: 'Bastião Colosso',
    dps: 'Artilharia Pesada',
    assassin: 'Predador das Sombras',
    support: 'Orquestra de Cura',
  };

  (Object.keys(roleNames) as HeroRole[]).forEach((role) => {
    const count = roleCounts[role] || 0;
    if (count >= 2) {
      synergies.push({
        type: role,
        category: 'role',
        name: roleNames[role],
        count,
        tier: count >= 3 ? 2 : 1,
        thresholds: [2, 3],
        description:
          role === 'tank'
            ? '+40 de Armadura para o esquadrão'
            : role === 'dps'
            ? '+25% Dano Crítico e alcance'
            : role === 'assassin'
            ? '+20% Chance Crítica nos primeiros 6s'
            : 'Curas e escudos aumentados em 30%',
      });
    }
  });

  return synergies;
}

export function buildCombatUnit(
  side: 'player' | 'enemy',
  heroId: string,
  level: number,
  stars: number,
  gridPos: GridPosition,
  skinId?: string,
  seasonNerfed: boolean = false
): CombatUnit {
  const heroDef = HERO_CATALOG.find((h) => h.id === heroId) || HERO_CATALOG[0];
  const skin = heroDef.skins.find((s) => s.id === skinId) || heroDef.skins[0];
  const stats = calculateUnitStats(heroDef, level, stars, skin, seasonNerfed);

  const activePassives = heroDef.passives.filter((p) => stars >= p.unlockStars);
  const hasP2W = !!(skin && skin.id !== `${heroDef.id}_default` && skin.hiddenStats.critRateBonus > 0);

  return {
    uid: `${side}_${heroId}_${Math.random().toString(36).slice(2, 7)}`,
    heroId: heroDef.id,
    side,
    name: heroDef.name,
    element: heroDef.element,
    role: heroDef.role,
    rarity: heroDef.rarity,
    avatarIcon: heroDef.avatarIcon,
    color: heroDef.color,
    gridX: gridPos.x,
    gridY: gridPos.y,
    maxHp: stats.hp,
    currentHp: stats.hp,
    maxMana: heroDef.maxMana,
    currentMana: 10, // Initial mana
    attack: stats.attack,
    defense: stats.defense,
    attackSpeed: stats.attackSpeed,
    critRate: stats.critRate,
    critDamage: stats.critDamage,
    range: heroDef.range,
    skill: heroDef.skill,
    stars,
    level,
    isDead: false,
    attackCooldown: Math.random() * 0.5, // slightly staggered start
    isCastingUltimate: false,
    activePassives,
    equippedSkin: skin,
    hasP2WSkinBonus: hasP2W,
    totalDamageDealt: 0,
    totalDamageTaken: 0,
    totalHealDealt: 0,
    shieldHp: 0,
    statusEffects: {},
  };
}

export function stepCombat(
  state: CombatState,
  dt: number // delta time in seconds (e.g. 0.05)
): CombatState {
  if (state.winner) return state;

  const nextUnits = state.units.map((u) => ({ ...u, statusEffects: { ...u.statusEffects } }));
  const newPopups: DamagePopup[] = [];
  const logEntries: string[] = [];

  const playerAlive = nextUnits.filter((u) => u.side === 'player' && !u.isDead);
  const enemyAlive = nextUnits.filter((u) => u.side === 'enemy' && !u.isDead);

  if (playerAlive.length === 0 && enemyAlive.length === 0) {
    return { ...state, winner: 'draw' };
  }
  if (playerAlive.length === 0) {
    return { ...state, winner: 'enemy' };
  }
  if (enemyAlive.length === 0) {
    return { ...state, winner: 'player' };
  }

  // Process units
  for (const unit of nextUnits) {
    if (unit.isDead) continue;

    // Handle status effects (burn, stun)
    if (unit.statusEffects.stunned && unit.statusEffects.stunned > 0) {
      unit.statusEffects.stunned -= dt;
      continue; // cannot act while stunned
    }

    if (unit.statusEffects.burning && unit.statusEffects.burning > 0) {
      unit.statusEffects.burning -= dt;
      const burnDmg = Math.round(unit.maxHp * 0.015 * dt);
      unit.currentHp = Math.max(0, unit.currentHp - burnDmg);
      if (burnDmg > 0 && Math.random() < 0.2) {
        newPopups.push({
          id: `burn_${Date.now()}_${Math.random()}`,
          targetUid: unit.uid,
          value: `🔥 ${burnDmg}`,
          type: 'damage',
          x: (unit.gridX / 6) * 100 + 8,
          y: (unit.gridY / 4) * 100 + 10,
          timestamp: Date.now(),
        });
      }
      if (unit.currentHp <= 0) {
        unit.isDead = true;
        continue;
      }
    }

    // Cooldown progression
    unit.attackCooldown -= dt;

    // Target Selection:
    const opposingSide = unit.side === 'player' ? 'enemy' : 'player';
    const possibleTargets = nextUnits.filter((u) => u.side === opposingSide && !u.isDead);
    if (possibleTargets.length === 0) continue;

    // Assassins prioritize highest damage / backline, Others prioritize closest
    let target = possibleTargets[0];
    if (unit.role === 'assassin') {
      target = [...possibleTargets].sort((a, b) => b.attack - a.attack)[0];
    } else {
      target = [...possibleTargets].sort((a, b) => {
        const distA = Math.hypot(a.gridX - unit.gridX, a.gridY - unit.gridY);
        const distB = Math.hypot(b.gridX - unit.gridX, b.gridY - unit.gridY);
        return distA - distB;
      })[0];
    }
    unit.targetUid = target.uid;

    // Ready to attack?
    const interval = 1 / Math.max(0.2, unit.attackSpeed);
    if (unit.attackCooldown <= 0) {
      unit.attackCooldown = interval;

      // Check if mana full -> Cast Ultimate!
      if (unit.currentMana >= unit.maxMana) {
        unit.currentMana = 0;
        unit.isCastingUltimate = true;

        if (unit.role === 'support') {
          // Heal friendly team
          const friendlies = nextUnits.filter((u) => u.side === unit.side && !u.isDead);
          const healAmount = Math.round(unit.attack * unit.skill.multiplier);
          for (const ally of friendlies) {
            ally.currentHp = Math.min(ally.maxHp, ally.currentHp + healAmount);
            ally.currentMana = Math.min(ally.maxMana, ally.currentMana + 20);
            newPopups.push({
              id: `heal_${Date.now()}_${Math.random()}`,
              targetUid: ally.uid,
              value: `💚 +${healAmount}`,
              type: 'heal',
              x: (ally.gridX / 6) * 100 + 8,
              y: (ally.gridY / 4) * 100 + 5,
              timestamp: Date.now(),
            });
          }
          unit.totalHealDealt += healAmount * friendlies.length;
          logEntries.push(`✨ ${unit.name} invocou ${unit.skill.name}! Curou a equipe.`);
        } else {
          // Offense Ultimate
          const isCrit = Math.random() < unit.critRate;
          const critMult = isCrit ? unit.critDamage : 1.0;
          let ultDamage = Math.round(unit.attack * unit.skill.multiplier * critMult);

          // Defense mitigation
          const mitigation = target.defense / (target.defense + 100);
          ultDamage = Math.max(10, Math.round(ultDamage * (1 - mitigation)));

          target.currentHp = Math.max(0, target.currentHp - ultDamage);
          target.totalDamageTaken += ultDamage;
          unit.totalDamageDealt += ultDamage;

          if (unit.hasP2WSkinBonus) {
            newPopups.push({
              id: `p2w_${Date.now()}_${Math.random()}`,
              targetUid: target.uid,
              value: `👑 P2W SKIN BONUS!`,
              type: 'p2w',
              x: (target.gridX / 6) * 100 + 8,
              y: (target.gridY / 4) * 100 - 15,
              timestamp: Date.now(),
            });
          }

          newPopups.push({
            id: `ult_${Date.now()}_${Math.random()}`,
            targetUid: target.uid,
            value: isCrit ? `💥 CRIT ${ultDamage}!` : `⚡ ${ultDamage}`,
            type: isCrit ? 'crit' : 'damage',
            x: (target.gridX / 6) * 100 + 8,
            y: (target.gridY / 4) * 100 + 5,
            timestamp: Date.now(),
          });

          if (target.currentHp <= 0) {
            target.isDead = true;
            logEntries.push(`💀 ${target.name} foi aniquilado pelo ultimate de ${unit.name}!`);
          }
        }
      } else {
        // Standard Basic Attack
        const isCrit = Math.random() < unit.critRate;
        const critMult = isCrit ? unit.critDamage : 1.0;
        let baseDmg = Math.round(unit.attack * critMult);

        // Armor reduction formula
        const mitigation = target.defense / (target.defense + 120);
        let finalDmg = Math.max(5, Math.round(baseDmg * (1 - mitigation)));

        target.currentHp = Math.max(0, target.currentHp - finalDmg);
        target.totalDamageTaken += finalDmg;
        unit.totalDamageDealt += finalDmg;

        // Mana gains
        unit.currentMana = Math.min(unit.maxMana, unit.currentMana + 15);
        target.currentMana = Math.min(target.maxMana, target.currentMana + 10);

        // Apply passive burn if fire
        if (unit.element === 'fire' && Math.random() < 0.4) {
          target.statusEffects.burning = 3.0;
        }

        // Popups
        newPopups.push({
          id: `dmg_${Date.now()}_${Math.random()}`,
          targetUid: target.uid,
          value: isCrit ? `💥 CRIT ${finalDmg}` : `${finalDmg}`,
          type: isCrit ? 'crit' : 'damage',
          x: (target.gridX / 6) * 100 + 8,
          y: (target.gridY / 4) * 100 + 5,
          timestamp: Date.now(),
        });

        if (target.currentHp <= 0) {
          target.isDead = true;
          logEntries.push(`⚔️ ${unit.name} derrotou ${target.name}!`);
        }
      }
    }
  }

  // Filter expired popups (keep recent 1.2s)
  const now = Date.now();
  const keptPopups = [...state.popups.filter((p) => now - p.timestamp < 1200), ...newPopups];

  // Re-check win condition
  const endPlayerAlive = nextUnits.filter((u) => u.side === 'player' && !u.isDead);
  const endEnemyAlive = nextUnits.filter((u) => u.side === 'enemy' && !u.isDead);
  let winner: 'player' | 'enemy' | 'draw' | null = null;
  if (endPlayerAlive.length === 0 && endEnemyAlive.length === 0) winner = 'draw';
  else if (endPlayerAlive.length === 0) winner = 'enemy';
  else if (endEnemyAlive.length === 0) winner = 'player';

  return {
    units: nextUnits,
    popups: keptPopups,
    time: state.time + dt,
    winner,
    synergies: {
      player: calculateSynergies(nextUnits.filter((u) => u.side === 'player')),
      enemy: calculateSynergies(nextUnits.filter((u) => u.side === 'enemy')),
    },
    battleLog: [...state.battleLog.slice(-15), ...logEntries],
  };
}

// Instant Fast Simulation for the VIP Automation Ticket!
export function simulateFullBattle(
  playerUnits: CombatUnit[],
  enemyUnits: CombatUnit[]
): { winner: 'player' | 'enemy' | 'draw'; elapsed: number; units: CombatUnit[] } {
  let state: CombatState = {
    units: [...playerUnits, ...enemyUnits],
    popups: [],
    time: 0,
    winner: null,
    synergies: {
      player: calculateSynergies(playerUnits),
      enemy: calculateSynergies(enemyUnits),
    },
    battleLog: [],
  };

  const dt = 0.05;
  const maxTicks = 1200; // max 60 seconds
  for (let i = 0; i < maxTicks; i++) {
    state = stepCombat(state, dt);
    if (state.winner) {
      return {
        winner: state.winner,
        elapsed: state.time,
        units: state.units,
      };
    }
  }

  return {
    winner: 'draw',
    elapsed: state.time,
    units: state.units,
  };
}
