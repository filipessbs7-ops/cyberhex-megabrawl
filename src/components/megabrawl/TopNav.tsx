'use client';

import React from 'react';
import { PlayerProfile } from '@/lib/megabrawl/types';
import { sound } from '@/lib/megabrawl/sound';
import { Volume2, VolumeX, Zap, CreditCard, Sparkles, Award } from 'lucide-react';

interface TopNavProps {
  profile: PlayerProfile;
  onOpenStore: () => void;
  onOpenEnergy: () => void;
  onOpenPass: () => void;
}

export default function TopNav({ profile, onOpenStore, onOpenEnergy, onOpenPass }: TopNavProps) {
  const [isMuted, setIsMuted] = React.useState(false);

  const toggleSound = () => {
    const next = sound.toggleMute();
    setIsMuted(next);
    if (!next) sound.playClick();
  };

  return (
    <header className="w-full bg-slate-900/95 backdrop-blur-md border-b border-indigo-500/20 px-3 py-2.5 sticky top-0 z-40 select-none shadow-xl">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
        {/* Game Title & Mascot Brand */}
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 via-rose-500 to-indigo-600 flex items-center justify-center text-xl shadow-lg shadow-rose-500/30 animate-pulse border border-yellow-300/40">
            🦖
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-lg md:text-xl tracking-tight bg-gradient-to-r from-amber-300 via-orange-400 to-rose-400 bg-clip-text text-transparent drop-shadow-sm font-sans">
                MegaBrawl
              </span>
              <span className="text-[10px] uppercase font-black px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30 tracking-wider">
                Guardiões da Cidade
              </span>
            </div>
            <div className="text-[11px] text-slate-400 flex items-center gap-1.5 font-medium">
              <span>{profile.name}</span>
              <span className="inline-block w-1 h-1 rounded-full bg-slate-600" />
              <span className="text-amber-400 flex items-center gap-0.5 font-semibold">
                🏆 {profile.rankedTrophies} Troféus
              </span>
            </div>
          </div>
        </div>

        {/* Resources Bar (Currencies & Energy) */}
        <div className="flex items-center flex-wrap gap-2 md:gap-3 text-xs md:text-sm font-bold">
          {/* Energy Bottleneck */}
          <button
            onClick={() => {
              sound.playClick();
              onOpenEnergy();
            }}
            className="flex items-center gap-1.5 bg-slate-800/90 hover:bg-slate-700/90 transition-all border border-emerald-500/30 hover:border-emerald-400 px-2.5 py-1.5 rounded-lg group text-slate-200"
            title="Energia recarrega 1 a cada 3 minutos. Clique para ver anúncios ou recarregar!"
          >
            <Zap className="w-4 h-4 text-emerald-400 fill-emerald-400 group-hover:scale-110 transition-transform" />
            <div className="flex flex-col text-left leading-tight">
              <div className="flex items-center gap-1">
                <span className="text-emerald-300">{profile.energy}</span>
                <span className="text-slate-500 text-[10px]">/{profile.maxEnergy}</span>
              </div>
              <span className="text-[9px] text-slate-400 font-normal">Recarga Lenta</span>
            </div>
            <span className="ml-1 text-[10px] bg-emerald-500/20 text-emerald-300 px-1 rounded border border-emerald-500/40">
              +
            </span>
          </button>

          {/* Gold Coins */}
          <div className="flex items-center gap-1.5 bg-slate-800/80 border border-amber-500/30 px-2.5 py-1.5 rounded-lg text-amber-300">
            <span className="text-base">🪙</span>
            <span>{profile.coins.toLocaleString('pt-BR')}</span>
          </div>

          {/* Premium Gems */}
          <div className="flex items-center gap-1.5 bg-slate-800/80 border border-cyan-500/40 px-2.5 py-1.5 rounded-lg text-cyan-300">
            <span className="text-base">💎</span>
            <span>{profile.gems.toLocaleString('pt-BR')}</span>
          </div>

          {/* Skip Automation Tickets */}
          <div
            className="flex items-center gap-1.5 bg-slate-800/80 border border-purple-500/30 px-2.5 py-1.5 rounded-lg text-purple-300 cursor-pointer hover:border-purple-400"
            onClick={onOpenStore}
            title="Tickets de Automação: Pule as lutas e economize o tempo do adulto!"
          >
            <span className="text-base">🎫</span>
            <div className="flex flex-col text-left leading-none">
              <span>{profile.automationTickets}</span>
              <span className="text-[9px] text-purple-400">Skip VIP</span>
            </div>
          </div>

          {/* VIP Pass Badge */}
          <button
            onClick={() => {
              sound.playClick();
              onOpenPass();
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-all text-xs font-black shadow-md ${
              profile.seasonPass.isVipPurchased
                ? 'bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 border-yellow-200 shadow-amber-500/30'
                : 'bg-slate-800 border-yellow-500/40 text-yellow-300 hover:border-yellow-300'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{profile.seasonPass.isVipPurchased ? 'PASSE VIP ATIVO' : 'PASSE DO CHEFE'}</span>
          </button>

          {/* Satirical Credit Card Button */}
          <button
            onClick={() => {
              sound.playClick();
              onOpenStore();
            }}
            className="relative overflow-hidden flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-rose-600 via-pink-600 to-purple-600 hover:from-rose-500 hover:to-purple-500 text-white font-extrabold shadow-lg shadow-rose-600/30 border border-pink-400/40 active:scale-95 transition-all"
          >
            <CreditCard className="w-4 h-4 animate-bounce" />
            <span className="tracking-wide text-xs">PASSAR CARTÃO</span>
          </button>

          {/* Audio toggle */}
          <button
            onClick={toggleSound}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
            title={isMuted ? 'Desmutar Som' : 'Mutar Som'}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
          </button>
        </div>
      </div>
    </header>
  );
}
