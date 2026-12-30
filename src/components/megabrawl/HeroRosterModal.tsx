'use client';

import React, { useState } from 'react';
import { PlayerProfile, PlayerHeroState, HeroDefinition } from '@/lib/megabrawl/types';
import { HERO_CATALOG, FRAGMENT_REQUIREMENTS_PER_STAR } from '@/lib/megabrawl/data';
import { calculateUnitStats } from '@/lib/megabrawl/combatEngine';
import { sound } from '@/lib/megabrawl/sound';
import { Sparkles, X, ChevronRight, Shield, Swords, Zap, Lock, Star, ArrowUpCircle } from 'lucide-react';

interface HeroRosterModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: PlayerProfile;
  heroes: { [heroId: string]: PlayerHeroState };
  onEvolveHero: (heroId: string) => void;
  onLevelUpHero: (heroId: string) => void;
  onOpenGacha: () => void;
}

export default function HeroRosterModal({
  isOpen,
  onClose,
  profile,
  heroes,
  onEvolveHero,
  onLevelUpHero,
  onOpenGacha,
}: HeroRosterModalProps) {
  const [selectedHeroId, setSelectedHeroId] = useState<string>('rexy_pyro');

  if (!isOpen) return null;

  const currentHeroDef = HERO_CATALOG.find((h) => h.id === selectedHeroId) || HERO_CATALOG[0];
  const playerState = heroes[currentHeroDef.id] || {
    level: 1,
    stars: 1,
    fragments: 0,
    unlocked: false,
  };

  const reqFragments = FRAGMENT_REQUIREMENTS_PER_STAR[playerState.stars] || 999;
  const canEvolve = playerState.fragments >= reqFragments && playerState.stars < 5;
  const levelUpCost = playerState.level * 250;
  const canLevelUp = profile.coins >= levelUpCost && playerState.level < 100;

  const stats = calculateUnitStats(
    currentHeroDef,
    playerState.level,
    playerState.stars,
    currentHeroDef.skins[0],
    profile.seasonNerfed
  );

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border-2 border-indigo-500/50 rounded-2xl max-w-3xl w-full p-6 text-center shadow-2xl relative animate-pop overflow-hidden max-h-[92vh] overflow-y-auto">
        {/* Glow */}
        <div className="absolute -top-24 -left-24 w-52 h-52 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />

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
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-500/40 text-indigo-300 text-xs font-bold uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Coleção & Evolução de Guardiões</span>
          </div>
          <h2 className="text-2xl font-black bg-gradient-to-r from-cyan-300 via-indigo-300 to-rose-400 bg-clip-text text-transparent">
            Forja de Mascotes e Armaduras
          </h2>
          <p className="text-xs text-slate-400">
            Junte centenas de fragmentos para subir estrelas e liberar o verdadeiro multiplicador de dano!
          </p>
        </div>

        {/* Hero Selector Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-4 scrollbar-thin">
          {HERO_CATALOG.map((hero) => {
            const hState = heroes[hero.id];
            const isUnlocked = hState?.unlocked;

            return (
              <button
                key={hero.id}
                onClick={() => {
                  sound.playClick();
                  setSelectedHeroId(hero.id);
                }}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-bold whitespace-nowrap transition-all ${
                  hero.id === selectedHeroId
                    ? 'bg-indigo-600/30 border-indigo-400 text-indigo-200 shadow-lg shadow-indigo-500/20 scale-105'
                    : 'bg-slate-800/80 border-slate-700 text-slate-400 hover:bg-slate-700'
                }`}
              >
                <span className="text-lg">{hero.avatarIcon}</span>
                <div className="flex flex-col text-left">
                  <span>{hero.name.split(' ')[0]}</span>
                  <span className="text-[10px] text-amber-300">
                    {isUnlocked ? '★'.repeat(hState.stars) : '🔒 Bloqueado'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Hero Detailed View */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
          {/* Visual Presentation */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-5 flex flex-col items-center justify-center relative">
            <div className="text-7xl mb-3 filter drop-shadow-[0_0_20px_rgba(99,102,241,0.6)] animate-pulse">
              {currentHeroDef.avatarIcon}
            </div>

            <h3 className="text-lg font-black text-white">{currentHeroDef.name}</h3>
            <span className="text-xs text-slate-400 mb-2">{currentHeroDef.title}</span>

            {/* Stars */}
            <div className="flex items-center gap-1 text-amber-400 text-base mb-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <span key={i} className={i < playerState.stars ? 'opacity-100' : 'opacity-25'}>
                  ★
                </span>
              ))}
            </div>

            {/* Fragment Progress Bar */}
            <div className="w-full bg-slate-900 p-3 rounded-lg border border-slate-800">
              <div className="flex justify-between text-xs font-bold mb-1">
                <span className="text-purple-300">Fragmentos de Evolução</span>
                <span className="font-mono text-purple-200">
                  {playerState.fragments} / {playerState.stars < 5 ? reqFragments : 'MAX'}
                </span>
              </div>
              <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-purple-500 to-pink-500"
                  style={{
                    width: `${Math.min(100, (playerState.fragments / (playerState.stars < 5 ? reqFragments : 1)) * 100)}%`,
                  }}
                />
              </div>

              {playerState.stars < 5 && playerState.fragments < reqFragments && (
                <button
                  onClick={() => {
                    sound.playClick();
                    onOpenGacha();
                  }}
                  className="mt-2 text-[11px] text-cyan-400 hover:text-cyan-300 font-bold flex items-center justify-center gap-1 w-full"
                >
                  <span>Faltam {reqFragments - playerState.fragments} fragmentos? Pegue no Gacha!</span>
                  <ChevronRight className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>

          {/* Stats & Upgrade Actions */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-slate-300">
                  Nível Atual: <strong className="text-amber-300 font-mono text-sm">{playerState.level}</strong>/100
                </span>
                <span className="text-[10px] font-black px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 uppercase">
                  Elemento {currentHeroDef.element}
                </span>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-2 mb-4 font-mono text-xs">
                <div className="bg-slate-900 p-2 rounded border border-slate-800/80">
                  <span className="text-[10px] text-slate-500 block font-sans">Ataque (DPS)</span>
                  <span className="text-amber-400 font-bold">{stats.attack}</span>
                </div>
                <div className="bg-slate-900 p-2 rounded border border-slate-800/80">
                  <span className="text-[10px] text-slate-500 block font-sans">Vida (HP)</span>
                  <span className="text-emerald-400 font-bold">{stats.hp}</span>
                </div>
                <div className="bg-slate-900 p-2 rounded border border-slate-800/80">
                  <span className="text-[10px] text-slate-500 block font-sans">Armadura</span>
                  <span className="text-cyan-400 font-bold">{stats.defense}</span>
                </div>
                <div className="bg-slate-900 p-2 rounded border border-slate-800/80">
                  <span className="text-[10px] text-slate-500 block font-sans">Taxa Crítica</span>
                  <span className="text-yellow-400 font-bold">{(stats.critRate * 100).toFixed(0)}%</span>
                </div>
              </div>

              {/* Passives Locked/Unlocked */}
              <div className="mb-4">
                <span className="text-xs font-bold text-slate-300 block mb-1.5">Habilidades Passivas:</span>
                <div className="flex flex-col gap-1.5">
                  {currentHeroDef.passives.map((pas) => {
                    const isUnlocked = playerState.stars >= pas.unlockStars;
                    return (
                      <div
                        key={pas.name}
                        className={`p-2 rounded-lg text-xs border ${
                          isUnlocked
                            ? 'bg-indigo-950/30 border-indigo-500/30 text-indigo-200'
                            : 'bg-slate-900/60 border-slate-800 text-slate-500'
                        }`}
                      >
                        <div className="flex items-center justify-between font-bold mb-0.5">
                          <span>{pas.name}</span>
                          <span className="text-[10px]">{isUnlocked ? '✅ ATIVA' : `🔒 Requer ${pas.unlockStars}★`}</span>
                        </div>
                        <p className="text-[11px] leading-tight opacity-90">{pas.description}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Upgrade Buttons */}
            <div className="flex gap-2 pt-3 border-t border-slate-800">
              <button
                disabled={!canLevelUp}
                onClick={() => {
                  sound.playClick();
                  onLevelUpHero(currentHeroDef.id);
                }}
                className={`flex-1 py-2.5 rounded-xl font-bold text-xs transition-all flex flex-col items-center justify-center ${
                  canLevelUp
                    ? 'bg-slate-800 hover:bg-slate-700 text-white border border-slate-600'
                    : 'bg-slate-900 text-slate-600 border border-slate-800 cursor-not-allowed'
                }`}
              >
                <span>Subir Nível (+1 Lv)</span>
                <span className="text-amber-400 font-mono text-[10px]">🪙 {levelUpCost} Moedas</span>
              </button>

              <button
                disabled={!canEvolve}
                onClick={() => {
                  sound.playGachaJackpot();
                  onEvolveHero(currentHeroDef.id);
                }}
                className={`flex-1 py-2.5 rounded-xl font-black text-xs transition-all flex flex-col items-center justify-center ${
                  canEvolve
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-600/30 border border-purple-400/40 animate-pulse'
                    : 'bg-slate-900 text-slate-600 border border-slate-800 cursor-not-allowed'
                }`}
              >
                <span>Evoluir Estrela (+1★)</span>
                <span className="text-[10px] font-mono">
                  {playerState.stars < 5 ? `Usar ${reqFragments} Frags` : 'Max Estrelas'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
