'use client';

import React, { useState } from 'react';
import { PlayerProfile, PlayerHeroState, Skin, HeroDefinition } from '@/lib/megabrawl/types';
import { HERO_CATALOG } from '@/lib/megabrawl/data';
import { sound } from '@/lib/megabrawl/sound';
import { Sparkles, X, Shield, Eye, Check, Flame, Zap } from 'lucide-react';

interface SkinsShopModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: PlayerProfile;
  heroes: { [heroId: string]: PlayerHeroState };
  onEquipSkin: (heroId: string, skinId: string) => void;
  onBuySkin: (heroId: string, skin: Skin) => void;
  onOpenCreditCard: () => void;
}

export default function SkinsShopModal({
  isOpen,
  onClose,
  profile,
  heroes,
  onEquipSkin,
  onBuySkin,
  onOpenCreditCard,
}: SkinsShopModalProps) {
  const [selectedHeroIndex, setSelectedHeroIndex] = useState(0);
  const activeHero = HERO_CATALOG[selectedHeroIndex];

  if (!isOpen) return null;

  const playerState = heroes[activeHero.id];
  const currentEquippedSkinId = playerState?.equippedSkinId || `${activeHero.id}_default`;

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border-2 border-pink-500/50 rounded-2xl max-w-2xl w-full p-6 text-center shadow-2xl relative animate-pop overflow-hidden max-h-[92vh] overflow-y-auto">
        {/* Glow */}
        <div className="absolute -top-24 -left-24 w-48 h-48 bg-pink-500/20 rounded-full blur-3xl pointer-events-none" />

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
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-500/20 border border-pink-500/40 text-pink-300 text-xs font-bold uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Loja de Skins com Atributos Ocultos</span>
          </div>
          <h2 className="text-2xl font-black bg-gradient-to-r from-pink-400 via-rose-400 to-amber-300 bg-clip-text text-transparent">
            Guarda-Roupa da Vantagem Injusta
          </h2>
          <p className="text-xs text-slate-400">
            A criança quer pelo visual colorido; o adulto compra pelos números secretos nas letras miúdas!
          </p>
        </div>

        {/* Hero Selector Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-4 scrollbar-thin">
          {HERO_CATALOG.map((hero, idx) => (
            <button
              key={hero.id}
              onClick={() => {
                sound.playClick();
                setSelectedHeroIndex(idx);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold whitespace-nowrap transition-all ${
                idx === selectedHeroIndex
                  ? 'bg-pink-600/30 border-pink-400 text-pink-200 shadow-lg shadow-pink-500/20 scale-105'
                  : 'bg-slate-800/80 border-slate-700 text-slate-400 hover:bg-slate-700'
              }`}
            >
              <span>{hero.avatarIcon}</span>
              <span>{hero.name.split(' ')[0]}</span>
            </button>
          ))}
        </div>

        {/* Skins List for Current Hero */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
          {activeHero.skins.map((skin) => {
            const isEquipped = currentEquippedSkinId === skin.id;
            const isDefault = skin.id.endsWith('_default');
            const isPurchased = skin.unlocked || isDefault;
            const hasHiddenStats = skin.hiddenStats.critRateBonus > 0 || skin.hiddenStats.critDmgBonus > 0;

            return (
              <div
                key={skin.id}
                className={`bg-slate-950/80 rounded-xl p-4 border transition-all flex flex-col justify-between ${
                  isEquipped
                    ? 'border-pink-500 ring-2 ring-pink-500/50 shadow-lg shadow-pink-500/20'
                    : 'border-slate-800 hover:border-slate-700'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-extrabold text-sm text-slate-100 flex items-center gap-1.5">
                      <span className="text-xl">{activeHero.avatarIcon}</span>
                      <span>{skin.name}</span>
                    </span>
                    {hasHiddenStats && (
                      <span className="text-[10px] uppercase font-black px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        👑 P2W INSIDE
                      </span>
                    )}
                  </div>

                  {/* Child Perspective */}
                  <div className="bg-slate-900/90 p-2.5 rounded-lg border border-slate-800/80 mb-2">
                    <span className="text-[10px] font-black uppercase tracking-wider text-pink-400 block mb-0.5">
                      🧒 O que a Criança Vê:
                    </span>
                    <p className="text-xs text-slate-300 italic">{skin.childFlavorText}</p>
                    <div className="text-[10px] text-slate-500 mt-1">Estilo: {skin.armorStyle}</div>
                  </div>

                  {/* Adult Perspective (Fine Print Hidden Stats) */}
                  <div className="bg-amber-950/30 p-2.5 rounded-lg border border-amber-500/30 mb-3">
                    <span className="text-[10px] font-black uppercase tracking-wider text-amber-400 block mb-0.5">
                      👨‍💼 Letras Miúdas (O Segredo do Adulto):
                    </span>
                    <p className="text-[11px] text-amber-200/90 leading-tight">{skin.adultHiddenText}</p>
                    {hasHiddenStats && (
                      <div className="grid grid-cols-2 gap-1 mt-2 text-[10px] font-mono text-emerald-400">
                        <span>+{(skin.hiddenStats.critRateBonus * 100).toFixed(0)}% Crit Rate</span>
                        <span>+{(skin.hiddenStats.critDmgBonus * 100).toFixed(0)}% Crit Dmg</span>
                        <span>+{(skin.hiddenStats.atkSpeedBonus * 100).toFixed(0)}% Atk Speed</span>
                        <span>+{skin.hiddenStats.hpBonus} HP Base</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Equip / Buy Actions */}
                <div className="mt-2 pt-2 border-t border-slate-800/80">
                  {isEquipped ? (
                    <div className="w-full py-2 rounded-lg bg-pink-500/20 border border-pink-500/40 text-pink-300 font-bold text-xs flex items-center justify-center gap-1.5">
                      <Check className="w-4 h-4" />
                      <span>EQUIPADA (Vantagem Ativa)</span>
                    </div>
                  ) : isPurchased ? (
                    <button
                      onClick={() => {
                        sound.playClick();
                        onEquipSkin(activeHero.id, skin.id);
                      }}
                      className="w-full py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs border border-slate-600 transition-colors"
                    >
                      EQUIPAR
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        if (profile.gems < skin.priceGems) {
                          sound.playDefeat();
                          alert('Gemas insuficientes! Passe o cartão para garantir a skin do meta.');
                          onOpenCreditCard();
                          return;
                        }
                        sound.playCardSwipe();
                        onBuySkin(activeHero.id, skin);
                      }}
                      className="w-full py-2 rounded-lg bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-500 hover:to-rose-500 text-white font-black text-xs shadow-md shadow-pink-600/30 transition-all flex items-center justify-center gap-1.5"
                    >
                      <span>COMPRAR SKIN (💎 {skin.priceGems} Gemas)</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
