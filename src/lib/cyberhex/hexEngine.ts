import {
  FactionId,
  FactionInfo,
  HexTerritory,
  TerrainType,
  CombatResult,
  PlayerCommander,
  ServerLogMessage,
  AllianceState,
} from './types';

export const FACTIONS: Record<FactionId, FactionInfo> = {
  vanguard: {
    id: 'vanguard',
    name: 'Cyber Vanguard',
    tag: 'VNG',
    color: '#06b6d4', // Cyan
    glowColor: 'rgba(6, 182, 212, 0.65)',
    borderColor: '#22d3ee',
    leader: 'Comandante Zero (Você)',
    territoriesCount: 16,
    totalInfluence: 34,
    description: 'Coalizão tática de hackers e tecnocratas. Especialistas em redes de dados e cerco rápido.',
    bannerIcon: '⚡',
  },
  syndicate: {
    id: 'syndicate',
    name: 'Neon Syndicate',
    tag: 'SYN',
    color: '#f43f5e', // Crimson Red
    glowColor: 'rgba(244, 63, 94, 0.65)',
    borderColor: '#fb7185',
    leader: 'Barão Vex',
    territoriesCount: 14,
    totalInfluence: 30,
    description: 'Megacorporação militarizada com artilharia pesada e muralhas de neon imponentes.',
    bannerIcon: '☣️',
  },
  solar: {
    id: 'solar',
    name: 'Solar Hegemony',
    tag: 'SLR',
    color: '#eab308', // Amber / Gold
    glowColor: 'rgba(234, 179, 8, 0.65)',
    borderColor: '#facc15',
    leader: 'Arquiduquesa Solaria',
    territoriesCount: 9,
    totalInfluence: 20,
    description: 'Elite com cofres cheios de créditos estéticos e construções colossais douradas.',
    bannerIcon: '☀️',
  },
  void: {
    id: 'void',
    name: 'Void Cartel',
    tag: 'VOID',
    color: '#a855f7', // Violet Purple
    glowColor: 'rgba(168, 85, 247, 0.65)',
    borderColor: '#c084fc',
    leader: 'Sombra Nyx',
    territoriesCount: 8,
    totalInfluence: 16,
    description: 'Mestres da sabotagem, guerra de guerrilha e quebra súbita de pactos de não agressão.',
    bannerIcon: '👁️',
  },
  neutral: {
    id: 'neutral',
    name: 'Setor Autônomo Livre',
    tag: 'AUT',
    color: '#475569',
    glowColor: 'rgba(100, 116, 139, 0.3)',
    borderColor: '#64748b',
    leader: 'Milícia Local',
    territoriesCount: 5,
    totalInfluence: 0,
    description: 'Zonas tampão não reivindicadas com defesas automatizadas e recursos brutos.',
    bannerIcon: '⚙️',
  },
};

// Axial coordinates directions for hex grid
export const HEX_DIRECTIONS = [
  { q: 1, r: 0 },
  { q: 1, r: -1 },
  { q: 0, r: -1 },
  { q: -1, r: 0 },
  { q: -1, r: 1 },
  { q: 0, r: 1 },
];

export function getHexKey(q: number, r: number): string {
  return `hex_${q}_${r}`;
}

export function areHexNeighbors(a: { q: number; r: number }, b: { q: number; r: number }): boolean {
  const dq = b.q - a.q;
  const dr = b.r - a.r;
  return HEX_DIRECTIONS.some((dir) => dir.q === dq && dir.r === dr);
}

// Generate the Cyberpunk Hex Grid (Radius 3 = 37 hexes, or radius 4 = 61 hexes)
export function generateInitialHexMap(): Record<string, HexTerritory> {
  const map: Record<string, HexTerritory> = {};
  const RADIUS = 3; // creates a tight, highly contested 37-hexagon warzone

  const districtNames = [
    'Quarteirão Neon 01', 'Bastião do Núcleo', 'Colina Cibernética', 'Usinas de Cripto',
    'Porto de Dados', 'Muralha de Titânio', 'Distrito da Meia-Noite', 'Fábrica de Autômatos',
    'Cume do Pulso EMP', 'Platô Espectro', 'Setor de Fusão Alfa', 'Avenida Glitch',
    'Passagem do Ferro', 'Torre de Satélite 9', 'Refinaria Sub-Zero', 'Pátio dos Androides',
    'Montanhas de Silício', 'Zona Industrial 404', 'Terminal do Vácuo', 'Doca de Drones',
    'Cidadela Solar', 'Quartel da Vanguarda', 'Fosso do Sindicato', 'Beco dos Protocolos',
    'Plataforma de Mineração', 'Reduto da Resistência', 'Fronteira Ultravioleta', 'Mirante Neon',
    'Centro de Inteligência', 'Mina de Lítio Sintético', 'Torre Termonuclear', 'Antena Quântica',
    'Depósito de Exo-Armaduras', 'Complexo de Servidores', 'Portão de Ferro', 'Cúpula Cibernética',
    'Bunker Zero'
  ];

  let nameIndex = 0;

  for (let q = -RADIUS; q <= RADIUS; q++) {
    const r1 = Math.max(-RADIUS, -q - RADIUS);
    const r2 = Math.min(RADIUS, -q + RADIUS);
    for (let r = r1; r <= r2; r++) {
      const id = getHexKey(q, r);
      const distFromCenter = Math.max(Math.abs(q), Math.abs(r), Math.abs(-q - r));

      // Terrain generation based on topology
      let terrain: TerrainType = 'urban';
      let defenceBonus = 10;
      let cryptoProd = 15;
      let titaniumProd = 10;
      let fusionProd = 5;

      // Mountain hexes: massive tactical defence bonus (+45%)!
      if ((Math.abs(q) === 2 && Math.abs(r) === 1) || (q === 0 && Math.abs(r) === 2)) {
        terrain = 'mountain';
        defenceBonus = 45; // Golden rule: Free player on mountain crushes blundering premium!
        cryptoProd = 5;
        titaniumProd = 25;
        fusionProd = 5;
      } else if (distFromCenter === RADIUS) {
        terrain = 'bastion';
        defenceBonus = 30;
        cryptoProd = 10;
        titaniumProd = 20;
        fusionProd = 5;
      } else if (q === 0 && r === 0) {
        terrain = 'refinery';
        defenceBonus = 15;
        cryptoProd = 40;
        titaniumProd = 35;
        fusionProd = 30;
      } else if (Math.abs(q + r) === 1) {
        terrain = 'data_plain';
        defenceBonus = 5;
        cryptoProd = 30;
        titaniumProd = 5;
        fusionProd = 15;
      }

      // Initial faction assignment based on geography
      let faction: FactionId = 'neutral';
      if (q < 0 && r >= 0) {
        faction = 'vanguard'; // Player's faction (Blue / Cyan)
      } else if (q > 0 && r <= 0) {
        faction = 'syndicate'; // Red rival
      } else if (q <= 0 && r < 0) {
        faction = 'solar'; // Gold faction
      } else if (q >= 0 && r > 0) {
        faction = 'void'; // Purple faction
      } else if (q === 0 && r === 0) {
        faction = 'neutral'; // Central mega-node
      }

      const territoryName = districtNames[nameIndex % districtNames.length];
      nameIndex++;

      // Garrison
      const garrison = {
        shockInfantry: faction === 'neutral' ? 15 : 20 + Math.floor(Math.random() * 20),
        mechScouts: faction === 'neutral' ? 5 : 10 + Math.floor(Math.random() * 15),
        pulseArtillery: faction === 'neutral' ? 3 : 5 + Math.floor(Math.random() * 10),
      };

      map[id] = {
        id,
        q,
        r,
        name: territoryName,
        terrain,
        faction,
        defenceBonus,
        resourceProduction: {
          crypto: cryptoProd,
          titanium: titaniumProd,
          fusion: fusionProd,
        },
        garrison,
        building: terrain === 'bastion' ? { type: 'turret', level: 2, name: 'Canhão de Defesa Laser' } : undefined,
        vanityWall: faction === 'syndicate' && distFromCenter === 2 ? 'Barreira Dragão Escarlate' : undefined,
        vanityFlag: faction === 'vanguard' && q === -2 && r === 2 ? 'Holograma Alfa Vanguarda' : undefined,
      };
    }
  }

  return map;
}

// ZERO P2W COMBAT SIMULATOR
// Pure math: Terrain multipliers + Unit rock-paper-scissors + Tactical formations.
// A premium cosmetic player attacking a fortified mountain with careless troops will be decimated!
export function executeTacticalCombat(
  attackerFaction: FactionId,
  targetHex: HexTerritory,
  attackerTroops: { shock: number; scout: number; artillery: number },
  options?: { isAttackerCareless?: boolean; defenderIsFreeToPlayOnMountain?: boolean }
): CombatResult {
  const defenderTroops = {
    shock: targetHex.garrison.shockInfantry,
    scout: targetHex.garrison.mechScouts,
    artillery: targetHex.garrison.pulseArtillery,
  };

  const logs: string[] = [];
  logs.push(`⚔️ INÍCIO DO CONFRONTO: Ataque lançado contra ${targetHex.name} (${targetHex.terrain.toUpperCase()})`);

  // Terrain Defense Multiplier
  let defMult = 1.0 + targetHex.defenceBonus / 100;
  let terrainBonusNote = `Bônus de terreno do defensor: +${targetHex.defenceBonus}% de defesa`;

  if (targetHex.terrain === 'mountain') {
    terrainBonusNote += ' [MONTANHA: -40% de eficácia de batedores/veículos atacantes devido a desfiladeiros estreitos]';
  } else if (targetHex.terrain === 'urban') {
    terrainBonusNote += ' [URBANO: Bônus de emboscada para infantaria de choque em esquinas estreitas]';
  }

  logs.push(`🗺️ ${terrainBonusNote}`);

  // Base troop values
  // Shock Infantry: HP 100, ATK 18, DEF 22
  // Mech Scouts: HP 80, ATK 25, DEF 12 (Flanking penalty in mountains!)
  // Pulse Artillery: HP 60, ATK 38, DEF 8 (Huge range, vulnerable to direct rush)
  let atkShock = attackerTroops.shock;
  let atkScout = attackerTroops.scout;
  let atkArt = attackerTroops.artillery;

  let defShock = defenderTroops.shock;
  let defScout = defenderTroops.scout;
  let defArt = defenderTroops.artillery;

  const initialAtkLosses = { shock: 0, scout: 0, artillery: 0 };
  const initialDefLosses = { shock: 0, scout: 0, artillery: 0 };

  // Tactical Round 1: Artillery Bombardment
  logs.push('--- RODADA 1: Barragem de Artilharia de Longo Alcance ---');
  const atkArtDmg = atkArt * 35;
  const defArtDmg = defArt * 35 * defMult;

  const defKillsFromArt = Math.min(defShock, Math.floor(atkArtDmg / 100));
  defShock -= defKillsFromArt;
  initialDefLosses.shock += defKillsFromArt;
  logs.push(`💥 Artilharia atacante disparou: eliminou ${defKillsFromArt} infantarias defensoras.`);

  // Defender artillery fires from elevated mountain or bunker position
  let artBonus = targetHex.terrain === 'mountain' ? 1.5 : 1.1;
  const atkKillsFromArt = Math.min(atkShock, Math.floor((defArtDmg * artBonus) / 100));
  atkShock -= atkKillsFromArt;
  initialAtkLosses.shock += atkKillsFromArt;
  logs.push(`🛡️ Artilharia defensora respondeu em posição elevada: eliminou ${atkKillsFromArt} tropas atacantes.`);

  // Tactical Round 2: Recon & Flanking vs Mountain Chokepoints
  logs.push('--- RODADA 2: Manobra de Batedores e Emboscada ---');
  if (targetHex.terrain === 'mountain') {
    logs.push('⚠️ REGRA DE OURO ZERO P2W ATIVADA: Os batedores mecanizados do atacante ficaram presos nos desfiladeiros da montanha!');
    const mountainAmbushKills = Math.min(atkScout, Math.floor(defShock * 0.45));
    atkScout -= mountainAmbushKills;
    initialAtkLosses.scout += mountainAmbushKills;
    logs.push(`🪨 A defesa F2P da montanha emboscou os batedores: destruiu ${mountainAmbushKills} batedores inimigos sem sofrer dano!`);
  } else {
    const scoutClash = Math.min(atkScout, defScout);
    atkScout -= Math.floor(scoutClash * 0.4);
    defScout -= Math.floor(scoutClash * 0.4);
    initialAtkLosses.scout += Math.floor(scoutClash * 0.4);
    initialDefLosses.scout += Math.floor(scoutClash * 0.4);
    logs.push(`⚡ Confronto de batedores velozes no terreno plano.`);
  }

  // Tactical Round 3: Close Quarters Infantry Clash
  logs.push('--- RODADA 3: Assalto da Infantaria de Choque e Decisão ---');
  const atkPower = atkShock * 18 + atkScout * 20 + atkArt * 10;
  const defPower = (defShock * 22 + defScout * 15 + defArt * 10) * defMult;

  const atkWin = atkPower > defPower;
  let winner: 'attacker' | 'defender' = atkWin ? 'attacker' : 'defender';

  if (winner === 'attacker') {
    const remainingDefShock = defShock;
    const remainingDefScout = defScout;
    const remainingDefArt = defArt;
    initialDefLosses.shock += remainingDefShock;
    initialDefLosses.scout += remainingDefScout;
    initialDefLosses.artillery += remainingDefArt;

    const atkCasualtiesRatio = Math.min(0.85, defPower / (atkPower + 1));
    const extraAtkShockLoss = Math.floor(atkShock * atkCasualtiesRatio);
    initialAtkLosses.shock += extraAtkShockLoss;
    logs.push(`🚩 VITÓRIA DO ATACANTE: O quarteirão foi tomado pela cor da sua facção!`);
  } else {
    const remainingAtkShock = atkShock;
    const remainingAtkScout = atkScout;
    const remainingAtkArt = Math.floor(atkArt * 0.6);
    initialAtkLosses.shock += remainingAtkShock;
    initialAtkLosses.scout += remainingAtkScout;
    initialAtkLosses.artillery += remainingAtkArt;

    initialDefLosses.shock += Math.floor(defShock * 0.3);
    logs.push(`🛡️ DEFESA ESMAGADORA: As defesas resistiram ao cerco e repeliram o invasor!`);
  }

  const fairPlayHighlight =
    targetHex.terrain === 'mountain' && winner === 'defender'
      ? 'A vitória foi garantida pelo bônus geográfico e posicionamento tático da montanha (+45% DEF), provando que estratégia supera qualquer ostentação!'
      : 'Combate resolvido 100% por matemática de atributos, terreno e formações táticas. Zero influência de Pay-To-Win.';

  return {
    winner,
    attackerLosses: initialAtkLosses,
    defenderLosses: initialDefLosses,
    roundsCount: 3,
    tacticalLog: logs,
    terrainAdvantageApplied: terrainBonusNote,
    fairPlayHighlight,
  };
}

export function createInitialPlayer(): PlayerCommander {
  return {
    name: 'Comandante Zero',
    faction: 'vanguard',
    isCommanderPassActive: false, // Default is Free to play to show the contrast!
    passTier: 14,
    resources: {
      crypto: 850,
      titanium: 620,
      fusion: 240,
      neonCredits: 1200, // For vanity cosmetics
    },
    buildQueue: [],
    maxQueueSlots: 1, // 1 for F2P, 3 for Commander Pass
    allianceRank: 'General',
  };
}

export function createInitialAlliance(): AllianceState {
  return {
    name: 'Aliança Ciber-Soberania',
    faction: 'vanguard',
    leader: 'Comandante Zero',
    votes: {
      'Comandante Zero': 84,
      'Major Kael': 12,
      'Operadora V': 4,
    },
    nonAggressionPacts: ['solar'], // NAP with Solar Hegemony
    warDeclarations: ['syndicate'], // At war with Neon Syndicate
    sharedVault: {
      crypto: 12400,
      titanium: 9800,
      fusion: 3200,
    },
  };
}

export function getInitialLogs(): ServerLogMessage[] {
  return [
    {
      id: 'log-1',
      timestamp: '10:48:12',
      type: 'conquest',
      faction: 'vanguard',
      text: 'Cyber Vanguard pintou e capturou o Quarteirão Neon 01 após cerco relâmpago!',
    },
    {
      id: 'log-2',
      timestamp: '10:47:05',
      type: 'diplomacy',
      faction: 'solar',
      text: 'Solar Hegemony ratificou Pacto de Não-Agressão (NAP) com Cyber Vanguard.',
    },
    {
      id: 'log-3',
      timestamp: '10:45:30',
      type: 'battle',
      faction: 'syndicate',
      text: 'Neon Syndicate tentou invadir a Colina Cibernética e foi massacrado pela defesa na montanha!',
    },
    {
      id: 'log-4',
      timestamp: '10:43:10',
      type: 'taunt',
      faction: 'syndicate',
      text: 'Barão Vex ergueu a Muralha Holográfica Dragão Escarlate no Distrito Central.',
    },
    {
      id: 'log-5',
      timestamp: '10:40:02',
      type: 'betrayal',
      faction: 'void',
      text: 'AVISO DE GUERRA: Void Cartel quebrou o cessar-fogo e iniciou expansão clandestina nas fronteiras!',
    },
  ];
}
