'use client';

import React, { useState, useEffect } from 'react';
import { PlayerProfile, PlayerHeroState, Skin } from '@/lib/megabrawl/types';
import { HERO_CATALOG } from '@/lib/megabrawl/data';
import { loadGameStore, saveGameStore, FormationSlot, GameStore } from '@/lib/megabrawl/gameState';
import { sound } from '@/lib/megabrawl/sound';

import TopNav from './TopNav';
import TacticalGrid from './TacticalGrid';
import GachaModal from './GachaModal';
import BattlePassModal from './BattlePassModal';
import SkinsShopModal from './SkinsShopModal';
import EnergyAdModal from './EnergyAdModal';
import FakePaymentModal from './FakePaymentModal';
import HeroRosterModal from './HeroRosterModal';
import LeaderboardModal from './LeaderboardModal';

import { Swords, Gift, Crown, Shirt, Users, Trophy, CreditCard, Sparkles } from 'lucide-react';

export default function MegaBrawlApp() {
  const [store, setStore] = useState<GameStore>(() => loadGameStore());

  // Modal controls
  const [modalOpen, setModalOpen] = useState<{
    gacha: boolean;
    pass: boolean;
    skins: boolean;
    energy: boolean;
    card: boolean;
    roster: boolean;
    leaderboard: boolean;
  }>({
    gacha: false,
    pass: false,
    skins: false,
    energy: false,
    card: false,
    roster: false,
    leaderboard: false,
  });

  // Save changes to localStorage
  useEffect(() => {
    saveGameStore(store);
  }, [store]);

  // Passive energy regeneration (1 energy every 2 minutes or simulated ticks)
  useEffect(() => {
    const interval = setInterval(() => {
      setStore((prev) => {
        if (prev.profile.energy < prev.profile.maxEnergy) {
          return {
            ...prev,
            profile: {
              ...prev.profile,
              energy: Math.min(prev.profile.maxEnergy, prev.profile.energy + 1),
              lastEnergyRefill: Date.now(),
            },
          };
        }
        return prev;
      });
    }, 45000); // 45 seconds tick for demonstration
    return () => clearInterval(interval);
  }, []);

  // Handlers for state updates
  const handleUpdateFormation = (newFormation: FormationSlot[]) => {
    setStore((prev) => ({ ...prev, formation: newFormation }));
  };

  const handleBattleFinish = (
    won: boolean,
    rewards: { coins: number; trophies: number; fragmentsHeroId?: string }
  ) => {
    setStore((prev) => {
      const nextProfile = {
        ...prev.profile,
        coins: prev.profile.coins + rewards.coins,
        rankedTrophies: Math.max(0, prev.profile.rankedTrophies + rewards.trophies),
      };

      const nextHeroes = { ...prev.heroes };
      if (rewards.fragmentsHeroId && nextHeroes[rewards.fragmentsHeroId]) {
        nextHeroes[rewards.fragmentsHeroId] = {
          ...nextHeroes[rewards.fragmentsHeroId],
          fragments: nextHeroes[rewards.fragmentsHeroId].fragments + 5,
        };
      }

      return {
        ...prev,
        profile: nextProfile,
        heroes: nextHeroes,
      };
    });
  };

  const handleConsumeEnergy = (amount: number): boolean => {
    if (store.profile.energy < amount) return false;
    setStore((prev) => ({
      ...prev,
      profile: { ...prev.profile, energy: prev.profile.energy - amount },
    }));
    return true;
  };

  const handleUseAutomationTicket = (): boolean => {
    if (store.profile.automationTickets <= 0) return false;
    setStore((prev) => ({
      ...prev,
      profile: { ...prev.profile, automationTickets: prev.profile.automationTickets - 1 },
    }));
    return true;
  };

  const handleRewardFragments = (heroId: string, amount: number, unlockHero = true) => {
    setStore((prev) => {
      const current = prev.heroes[heroId] || {
        level: 1,
        stars: 1,
        fragments: 0,
        unlocked: false,
      };

      return {
        ...prev,
        heroes: {
          ...prev.heroes,
          [heroId]: {
            ...current,
            unlocked: unlockHero ? true : current.unlocked,
            fragments: current.fragments + amount,
          },
        },
      };
    });
  };

  const handleSpendGems = (amount: number): boolean => {
    if (store.profile.gems < amount) return false;
    setStore((prev) => ({
      ...prev,
      profile: { ...prev.profile, gems: prev.profile.gems - amount },
    }));
    return true;
  };

  const handleBuyVipPass = () => {
    setStore((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        gems: Math.max(0, prev.profile.gems - 1500),
        seasonPass: { ...prev.profile.seasonPass, isVipPurchased: true },
      },
      heroes: {
        ...prev.heroes,
        overlord_boss: {
          heroId: 'overlord_boss',
          level: 50,
          stars: 3,
          fragments: 100,
          unlocked: true,
          equippedSkinId: 'overlord_emperor',
        },
      },
    }));
  };

  const handleTriggerNerfPatch = () => {
    setStore((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        seasonNerfed: true,
      },
    }));
  };

  const handleEquipSkin = (heroId: string, skinId: string) => {
    setStore((prev) => {
      const cur = prev.heroes[heroId];
      if (!cur) return prev;
      return {
        ...prev,
        heroes: {
          ...prev.heroes,
          [heroId]: { ...cur, equippedSkinId: skinId },
        },
      };
    });
  };

  const handleBuySkin = (heroId: string, skin: Skin) => {
    setStore((prev) => {
      const cur = prev.heroes[heroId];
      if (!cur || prev.profile.gems < skin.priceGems) return prev;
      return {
        ...prev,
        profile: { ...prev.profile, gems: prev.profile.gems - skin.priceGems },
        heroes: {
          ...prev.heroes,
          [heroId]: { ...cur, equippedSkinId: skin.id },
        },
      };
    });
  };

  const handleAddEnergy = (amount: number) => {
    setStore((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        energy: Math.min(prev.profile.maxEnergy, prev.profile.energy + amount),
      },
    }));
  };

  const handleBuyTickets = (gemsCost: number, ticketsAmount: number): boolean => {
    if (store.profile.gems < gemsCost) return false;
    setStore((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        gems: prev.profile.gems - gemsCost,
        automationTickets: prev.profile.automationTickets + ticketsAmount,
      },
    }));
    return true;
  };

  const handleGrantPurchase = (gems: number, coins: number, tickets: number, newVipLevel: number) => {
    setStore((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        gems: prev.profile.gems + gems,
        coins: prev.profile.coins + coins,
        automationTickets: prev.profile.automationTickets + tickets,
        vipLevel: Math.max(prev.profile.vipLevel, newVipLevel),
        creditCardSwipes: prev.profile.creditCardSwipes + 1,
      },
    }));
  };

  const handleEvolveHero = (heroId: string) => {
    setStore((prev) => {
      const cur = prev.heroes[heroId];
      if (!cur) return prev;
      const req = cur.stars === 1 ? 10 : cur.stars === 2 ? 30 : cur.stars === 3 ? 80 : 200;
      if (cur.fragments < req || cur.stars >= 5) return prev;

      return {
        ...prev,
        heroes: {
          ...prev.heroes,
          [heroId]: {
            ...cur,
            stars: cur.stars + 1,
            fragments: cur.fragments - req,
          },
        },
      };
    });
  };

  const handleLevelUpHero = (heroId: string) => {
    setStore((prev) => {
      const cur = prev.heroes[heroId];
      if (!cur) return prev;
      const cost = cur.level * 250;
      if (prev.profile.coins < cost || cur.level >= 100) return prev;

      return {
        ...prev,
        profile: { ...prev.profile, coins: prev.profile.coins - cost },
        heroes: {
          ...prev.heroes,
          [heroId]: {
            ...cur,
            level: cur.level + 1,
          },
        },
      };
    });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-rose-500/30 selection:text-white pb-20">
      {/* Top Navbar */}
      <TopNav
        profile={store.profile}
        onOpenStore={() => setModalOpen((m) => ({ ...m, card: true }))}
        onOpenEnergy={() => setModalOpen((m) => ({ ...m, energy: true }))}
        onOpenPass={() => setModalOpen((m) => ({ ...m, pass: true }))}
      />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto w-full px-3 py-4 flex-1 flex flex-col gap-5">
        {/* Satirical Marketing Headline */}
        <section className="bg-gradient-to-r from-indigo-950 via-purple-950 to-slate-900 border border-indigo-500/30 rounded-2xl p-4 md:p-5 flex flex-col md:flex-row items-center justify-between gap-4 shadow-xl">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-400 via-rose-500 to-indigo-600 flex items-center justify-center text-2xl shadow-lg shadow-rose-500/30 border border-yellow-200/50">
              ⚡
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-black bg-gradient-to-r from-amber-300 via-orange-400 to-rose-400 bg-clip-text text-transparent leading-tight">
                Auto-Battler Tático & Coleção de Mascotes
              </h1>
              <p className="text-xs md:text-sm text-slate-400 font-medium">
                Posicione as tropas no grid, analise estatísticas e domine a Arena Ranqueada com pura estratégia (e
                cartão de crédito).
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto">
            <button
              onClick={() => {
                sound.playClick();
                setModalOpen((m) => ({ ...m, gacha: true }));
              }}
              className="flex-1 md:flex-none px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-1.5"
            >
              <Gift className="w-4 h-4" />
              <span>ROLETAR GACHA</span>
            </button>
            <button
              onClick={() => {
                sound.playClick();
                setModalOpen((m) => ({ ...m, pass: true }));
              }}
              className="flex-1 md:flex-none px-4 py-2 rounded-xl bg-gradient-to-r from-yellow-500 to-amber-600 hover:from-yellow-400 hover:to-amber-500 text-slate-950 font-black text-xs shadow-lg shadow-yellow-500/20 transition-all flex items-center justify-center gap-1.5"
            >
              <Crown className="w-4 h-4" />
              <span>PASSE DO CHEFE</span>
            </button>
          </div>
        </section>

        {/* Tactical Battlefield */}
        <section>
          <TacticalGrid
            profile={store.profile}
            heroes={store.heroes}
            formation={store.formation}
            onUpdateFormation={handleUpdateFormation}
            onBattleFinish={handleBattleFinish}
            onConsumeEnergy={handleConsumeEnergy}
            onUseAutomationTicket={handleUseAutomationTicket}
            onOpenEnergyModal={() => setModalOpen((m) => ({ ...m, energy: true }))}
          />
        </section>
      </main>

      {/* Bottom Sticky Action Bar (Perfect for mobile 1-hand play!) */}
      <nav className="fixed bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 px-3 py-2 z-40 select-none shadow-2xl">
        <div className="max-w-4xl mx-auto flex items-center justify-around gap-1">
          <button
            onClick={() => sound.playClick()}
            className="flex flex-col items-center gap-1 py-1 px-2.5 rounded-lg text-emerald-400 font-bold transition-all"
          >
            <Swords className="w-5 h-5" />
            <span className="text-[10px] tracking-tight">Arena 6x4</span>
          </button>

          <button
            onClick={() => {
              sound.playClick();
              setModalOpen((m) => ({ ...m, roster: true }));
            }}
            className="flex flex-col items-center gap-1 py-1 px-2.5 rounded-lg text-slate-400 hover:text-white font-medium transition-all"
          >
            <Users className="w-5 h-5" />
            <span className="text-[10px] tracking-tight">Guardiões</span>
          </button>

          <button
            onClick={() => {
              sound.playClick();
              setModalOpen((m) => ({ ...m, gacha: true }));
            }}
            className="flex flex-col items-center gap-1 py-1 px-2.5 rounded-lg text-slate-400 hover:text-amber-300 font-medium transition-all"
          >
            <Gift className="w-5 h-5" />
            <span className="text-[10px] tracking-tight">Gacha</span>
          </button>

          <button
            onClick={() => {
              sound.playClick();
              setModalOpen((m) => ({ ...m, skins: true }));
            }}
            className="flex flex-col items-center gap-1 py-1 px-2.5 rounded-lg text-slate-400 hover:text-pink-300 font-medium transition-all"
          >
            <Shirt className="w-5 h-5" />
            <span className="text-[10px] tracking-tight">Skins P2W</span>
          </button>

          <button
            onClick={() => {
              sound.playClick();
              setModalOpen((m) => ({ ...m, pass: true }));
            }}
            className="flex flex-col items-center gap-1 py-1 px-2.5 rounded-lg text-slate-400 hover:text-yellow-300 font-medium transition-all"
          >
            <Crown className="w-5 h-5" />
            <span className="text-[10px] tracking-tight">Passe Chefe</span>
          </button>

          <button
            onClick={() => {
              sound.playClick();
              setModalOpen((m) => ({ ...m, leaderboard: true }));
            }}
            className="flex flex-col items-center gap-1 py-1 px-2.5 rounded-lg text-slate-400 hover:text-cyan-300 font-medium transition-all"
          >
            <Trophy className="w-5 h-5" />
            <span className="text-[10px] tracking-tight">Leaderboard</span>
          </button>

          <button
            onClick={() => {
              sound.playClick();
              setModalOpen((m) => ({ ...m, card: true }));
            }}
            className="flex flex-col items-center gap-1 py-1 px-2.5 rounded-lg text-rose-400 hover:text-rose-300 font-bold transition-all"
          >
            <CreditCard className="w-5 h-5 animate-pulse" />
            <span className="text-[10px] tracking-tight">Cartão</span>
          </button>
        </div>
      </nav>

      {/* Modals Suite */}
      <GachaModal
        isOpen={modalOpen.gacha}
        onClose={() => setModalOpen((m) => ({ ...m, gacha: false }))}
        profile={store.profile}
        heroes={store.heroes}
        onRewardFragments={handleRewardFragments}
        onSpendGems={handleSpendGems}
        onOpenCreditCard={() => {
          setModalOpen((m) => ({ ...m, gacha: false, card: true }));
        }}
      />

      <BattlePassModal
        isOpen={modalOpen.pass}
        onClose={() => setModalOpen((m) => ({ ...m, pass: false }))}
        profile={store.profile}
        heroes={store.heroes}
        onBuyVipPass={handleBuyVipPass}
        onTriggerNerfPatch={handleTriggerNerfPatch}
        onOpenCreditCard={() => {
          setModalOpen((m) => ({ ...m, pass: false, card: true }));
        }}
      />

      <SkinsShopModal
        isOpen={modalOpen.skins}
        onClose={() => setModalOpen((m) => ({ ...m, skins: false }))}
        profile={store.profile}
        heroes={store.heroes}
        onEquipSkin={handleEquipSkin}
        onBuySkin={handleBuySkin}
        onOpenCreditCard={() => {
          setModalOpen((m) => ({ ...m, skins: false, card: true }));
        }}
      />

      <EnergyAdModal
        isOpen={modalOpen.energy}
        onClose={() => setModalOpen((m) => ({ ...m, energy: false }))}
        profile={store.profile}
        onAddEnergy={handleAddEnergy}
        onBuyTickets={handleBuyTickets}
        onSpendGems={handleSpendGems}
        onOpenCreditCard={() => {
          setModalOpen((m) => ({ ...m, energy: false, card: true }));
        }}
      />

      <FakePaymentModal
        isOpen={modalOpen.card}
        onClose={() => setModalOpen((m) => ({ ...m, card: false }))}
        profile={store.profile}
        onGrantPurchase={handleGrantPurchase}
      />

      <HeroRosterModal
        isOpen={modalOpen.roster}
        onClose={() => setModalOpen((m) => ({ ...m, roster: false }))}
        profile={store.profile}
        heroes={store.heroes}
        onEvolveHero={handleEvolveHero}
        onLevelUpHero={handleLevelUpHero}
        onOpenGacha={() => {
          setModalOpen((m) => ({ ...m, roster: false, gacha: true }));
        }}
      />

      <LeaderboardModal
        isOpen={modalOpen.leaderboard}
        onClose={() => setModalOpen((m) => ({ ...m, leaderboard: false }))}
        profile={store.profile}
      />
    </div>
  );
}
