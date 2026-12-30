import { PlayerProfile, PlayerHeroState, GridPosition } from './types';
import { HERO_CATALOG, INITIAL_PLAYER_HEROES, FRAGMENT_REQUIREMENTS_PER_STAR } from './data';
import { sound } from './sound';

const STORAGE_KEY = 'megabrawl_save_v1';

export interface FormationSlot {
  heroId: string;
  gridX: number; // 0, 1, 2
  gridY: number; // 0, 1, 2, 3
}

export interface GameStore {
  profile: PlayerProfile;
  heroes: { [heroId: string]: PlayerHeroState };
  formation: FormationSlot[];
}

const DEFAULT_PROFILE: PlayerProfile = {
  name: 'Jogador_Guerreiro',
  coins: 15400,
  gems: 850,
  automationTickets: 3,
  energy: 40,
  maxEnergy: 50,
  lastEnergyRefill: Date.now(),
  vipLevel: 1,
  creditCardSwipes: 0,
  rankedTrophies: 1250,
  seasonNerfed: false,
  seasonPass: {
    level: 12,
    xp: 640,
    isVipPurchased: false,
    claimedRewards: [1, 2, 3],
  },
};

const DEFAULT_FORMATION: FormationSlot[] = [
  { heroId: 'giga_crab', gridX: 2, gridY: 1 },
  { heroId: 'rexy_pyro', gridX: 1, gridY: 1 },
  { heroId: 'sparky_fox', gridX: 1, gridY: 2 },
  { heroId: 'flora_sprout', gridX: 0, gridY: 0 },
];

export function loadGameStore(): GameStore {
  if (typeof window === 'undefined') {
    return {
      profile: DEFAULT_PROFILE,
      heroes: INITIAL_PLAYER_HEROES,
      formation: DEFAULT_FORMATION,
    };
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      // Merge in any new hero definitions if missing
      const mergedHeroes = { ...INITIAL_PLAYER_HEROES, ...parsed.heroes };
      return {
        profile: { ...DEFAULT_PROFILE, ...parsed.profile },
        heroes: mergedHeroes,
        formation: parsed.formation || DEFAULT_FORMATION,
      };
    }
  } catch (err) {
    console.error('Failed to load save from localStorage', err);
  }

  return {
    profile: DEFAULT_PROFILE,
    heroes: INITIAL_PLAYER_HEROES,
    formation: DEFAULT_FORMATION,
  };
}

export function saveGameStore(store: GameStore) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch (err) {
    console.error('Failed to save to localStorage', err);
  }
}
