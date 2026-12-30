export type FactionId = 'syndicate' | 'vanguard' | 'solar' | 'void' | 'neutral';

export interface FactionInfo {
  id: FactionId;
  name: string;
  tag: string;
  color: string;
  glowColor: string;
  borderColor: string;
  leader: string;
  territoriesCount: number;
  totalInfluence: number;
  description: string;
  bannerIcon: string;
}

export type TerrainType = 'mountain' | 'urban' | 'data_plain' | 'bastion' | 'refinery';

export interface HexBuilding {
  type: 'radar' | 'barracks' | 'crypto_rig' | 'neon_wall' | 'turret';
  level: number;
  name: string;
}

export interface HexTerritory {
  id: string; // e.g. "hex_q_r"
  q: number; // axial q
  r: number; // axial r
  name: string;
  terrain: TerrainType;
  faction: FactionId;
  defenceBonus: number; // e.g. +45% for mountain
  resourceProduction: {
    crypto: number;
    titanium: number;
    fusion: number;
  };
  garrison: {
    shockInfantry: number;
    mechScouts: number;
    pulseArtillery: number;
  };
  building?: HexBuilding;
  vanityWall?: string; // cosmetic neon wall
  vanityFlag?: string; // cosmetic animated holographic flag
  patrolSkin?: string; // cosmetic troops skin
  underAttack?: boolean;
  capturedAt?: number;
}

export interface PlayerCommander {
  name: string;
  faction: FactionId;
  isCommanderPassActive: boolean;
  passTier: number;
  resources: {
    crypto: number;
    titanium: number;
    fusion: number;
    neonCredits: number; // vanity cosmetic currency only!
  };
  buildQueue: Array<{
    hexId: string;
    buildingType: HexBuilding['type'];
    completesAt: number;
    durationSeconds: number;
  }>;
  maxQueueSlots: number; // 1 for F2P, 3 for Commander Pass
  allianceRank: 'General' | 'Officer' | 'Recruit';
}

export interface CombatUnitStats {
  name: string;
  attack: number;
  defense: number;
  mobility: number;
  costCrypto: number;
  costTitanium: number;
  specialty: string;
}

export interface CombatResult {
  winner: 'attacker' | 'defender';
  attackerLosses: { shock: number; scout: number; artillery: number };
  defenderLosses: { shock: number; scout: number; artillery: number };
  roundsCount: number;
  tacticalLog: string[];
  terrainAdvantageApplied: string;
  fairPlayHighlight: string;
}

export interface AllianceState {
  name: string;
  faction: FactionId;
  leader: string;
  votes: Record<string, number>;
  nonAggressionPacts: FactionId[];
  warDeclarations: FactionId[];
  sharedVault: {
    crypto: number;
    titanium: number;
    fusion: number;
  };
}

export interface ServerLogMessage {
  id: string;
  timestamp: string;
  type: 'conquest' | 'betrayal' | 'diplomacy' | 'taunt' | 'battle';
  faction: FactionId;
  text: string;
}
