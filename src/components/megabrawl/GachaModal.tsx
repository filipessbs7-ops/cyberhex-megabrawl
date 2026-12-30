'use client';

import React, { useState } from 'react';
import { PlayerProfile, PlayerHeroState, HeroDefinition } from '@/lib/megabrawl/types';
import { HERO_CATALOG } from '@/lib/megabrawl/data';
import { sound } from '@/lib/megabrawl/sound';
import { Sparkles, X, Gift, AlertTriangle, Clock, CreditCard, ChevronRight } from 'lucide-react';

interface GachaModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: PlayerProfile;
  heroes: { [heroId: string]: PlayerHeroState };
  onRewardFragments: (heroId: string, amount: number, unlockHero?: boolean) => void;
  onSpendGems: (amount: number) => boolean;
  onOpenCreditCard: () => void;
}

export default function GachaModal({
  isOpen,
  onClose,
  profile,
  heroes,
  onRewardFragments,
  onSpendGems,
  onOpenCreditCard,
}: GachaModalProps) {
  const [isSpinning, setIsSpinning] = useState(false);
  const [pullResult, setPullResult] = useState<{
    hero: HeroDefinition;
    fragments: number;
    isLegendary: boolean;
  } | null>(null);

  if (!isOpen) return null;

  const handlePull = (type: 'single' | 'crystal_chest') => {
    const cost = type === 'single' ? 150 : 1200;

    if (profile.gems < cost) {
      sound.playDefeat();
      alert('Gemas insuficientes! Passe o cartão na loja para obter gemas instantâneas.');
      onOpenCreditCard();
      return;
    }

    onSpendGems(cost);
    setIsSpinning(true);
    setPullResult(null);
    sound.playGachaSpin();

    setTimeout(() => {
      setIsSpinning(false);
      sound.playGachaJackpot();

      // The Gacha Illusion: High chance to get a flashy hero!
      const randomHero = HERO_CATALOG[Math.floor(Math.random() * (HERO_CATALOG.length - 1))]; // exclude boss
      const fragmentsAwarded = type === 'single' ? 15 : 120;

      onRewardFragments(randomHero.id, fragmentsAwarded, true);

      setPullResult({
        hero: randomHero,
        fragments: fragmentsAwarded,
        isLegendary: true,
      });
    }, 1800);
  };

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border-2 border-amber-500/50 rounded-2xl max-w-lg w-full p-6 text-center shadow-2xl relative animate-pop overflow-hidden">
        {/* Glow Effects */}
        <div className="absolute -top-24 -left-24 w-48 h-48 bg-amber-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={() => {
            sound.playClick();
            onClose();
          }}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-lg bg-slate-800/80 hover:bg-slate-700 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="mb-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-bold uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>A Ilusão do Gacha de Fragmentos</span>
          </div>
          <h2 className="text-2xl font-black bg-gradient-to-r from-amber-300 via-orange-400 to-rose-400 bg-clip-text text-transparent">
            Roleta Cósmica de Mascotes
          </h2>
          <p className="text-xs text-slate-400">
            Fácil de desbloquear na roleta para gerar dopamina imediata! Porém inútil em combate sem centenas de
            fragmentos.
          </p>
        </div>

        {/* Visual Gacha Chest / Animation Stage */}
        <div className="my-5 py-6 bg-slate-950/80 rounded-xl border border-slate-800 relative flex flex-col items-center justify-center min-h-[170px]">
          {isSpinning ? (
            <div className="flex flex-col items-center gap-3">
              <div className="text-6xl animate-bounce">🎁</div>
              <span className="text-xs font-bold text-amber-400 animate-pulse">
                Desbloqueando pacote de dopamina visual...
              </span>
            </div>
          ) : pullResult ? (
            <div className="flex flex-col items-center animate-pop">
              <div className="text-6xl mb-2 filter drop-shadow-[0_0_15px_rgba(251,191,36,0.8)] animate-pulse">
                {pullResult.hero.avatarIcon}
              </div>

              <div className="inline-block px-2 py-0.5 rounded bg-yellow-500/20 text-yellow-300 border border-yellow-500/40 text-[10px] font-black uppercase mb-1">
                LENDÁRIO DESBLOQUEADO! (★☆☆☆☆)
              </div>

              <h3 className="text-lg font-black text-white">{pullResult.hero.name}</h3>

              {/* The Satirical Trap Warning */}
              <div className="mt-3 bg-rose-950/70 border border-rose-500/50 p-2.5 rounded-lg text-left max-w-md text-xs">
                <div className="flex items-center gap-1.5 text-rose-300 font-bold mb-1">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
                  <span>Atenção: Herói Nível 1★ é inútil na Arena Ranqueada!</span>
                </div>
                <p className="text-[11px] text-slate-300 leading-tight">
                  Para desbloquear o multiplicador de dano e a passiva real de 5★, você precisa de centenas de
                  Fragmentos de Evolução.
                </p>
                <div className="mt-1.5 text-amber-300 font-mono text-[11px] font-bold">
                  🎉 Você recebeu: +{pullResult.fragments} Fragmentos deste Mascote!
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <div className="text-6xl">🎰</div>
              <span className="text-xs text-slate-400 font-medium">
                Puxe a alavanca para disparar a explosão de dopamina!
              </span>
            </div>
          )}
        </div>

        {/* P2W vs F2P Comparison */}
        <div className="grid grid-cols-2 gap-2 text-left text-[11px] mb-5">
          <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800">
            <span className="text-slate-400 font-bold flex items-center gap-1 mb-0.5">
              <Clock className="w-3 h-3 text-slate-500" /> Caminho do Jogador F2P
            </span>
            <span className="text-slate-400 block text-[10px]">
              Grind de 6 meses fazendo missões repetitivas para juntar 500 fragmentos.
            </span>
          </div>

          <div className="bg-amber-950/30 p-2 rounded-lg border border-amber-500/30">
            <span className="text-amber-300 font-bold flex items-center gap-1 mb-0.5">
              <CreditCard className="w-3 h-3 text-amber-400" /> Caminho P2W Instantâneo
            </span>
            <span className="text-amber-200/90 block text-[10px]">
              Passe o cartão de crédito e compre o Baú de Cristal em 10 minutos.
            </span>
          </div>
        </div>

        {/* Pull Buttons */}
        <div className="flex gap-3">
          <button
            disabled={isSpinning}
            onClick={() => handlePull('single')}
            className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-bold text-xs transition-all flex flex-col items-center justify-center gap-0.5"
          >
            <span>Giro Comum (15 Frags)</span>
            <span className="text-cyan-400 font-mono text-[11px]">💎 150 Gemas</span>
          </button>

          <button
            disabled={isSpinning}
            onClick={() => handlePull('crystal_chest')}
            className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-rose-600 hover:from-amber-400 hover:to-rose-500 text-white font-black text-xs shadow-lg shadow-amber-500/30 border border-amber-300/40 transition-all flex flex-col items-center justify-center gap-0.5"
          >
            <span>Baú de Cristal P2W (120 Frags)</span>
            <span className="text-yellow-200 font-mono text-[11px]">💎 1.200 Gemas</span>
          </button>
        </div>
      </div>
    </div>
  );
}
