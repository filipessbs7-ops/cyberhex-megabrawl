'use client';

import React, { useState } from 'react';
import { PlayerProfile, PlayerHeroState } from '@/lib/megabrawl/types';
import { HERO_CATALOG } from '@/lib/megabrawl/data';
import { sound } from '@/lib/megabrawl/sound';
import { Sparkles, X, ShieldAlert, Award, Crown, CheckCircle2, AlertOctagon } from 'lucide-react';

interface BattlePassModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: PlayerProfile;
  heroes: { [heroId: string]: PlayerHeroState };
  onBuyVipPass: () => void;
  onTriggerNerfPatch: () => void;
  onOpenCreditCard: () => void;
}

export default function BattlePassModal({
  isOpen,
  onClose,
  profile,
  heroes,
  onBuyVipPass,
  onTriggerNerfPatch,
  onOpenCreditCard,
}: BattlePassModalProps) {
  const [showNerfNotice, setShowNerfNotice] = useState(false);

  if (!isOpen) return null;

  const bossDef = HERO_CATALOG.find((h) => h.isSeasonPassBoss)!;
  const isVip = profile.seasonPass.isVipPurchased;
  const isNerfed = profile.seasonNerfed;

  const handleNerfClick = () => {
    sound.playNerfAlarm();
    onTriggerNerfPatch();
    setShowNerfNotice(true);
  };

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border-2 border-yellow-500/50 rounded-2xl max-w-xl w-full p-6 text-center shadow-2xl relative animate-pop overflow-hidden max-h-[90vh] overflow-y-auto">
        {/* Glow */}
        <div className="absolute -top-20 -right-20 w-44 h-44 bg-amber-500/20 rounded-full blur-3xl pointer-events-none" />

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
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-yellow-500/20 border border-yellow-500/40 text-yellow-300 text-xs font-bold uppercase tracking-wider mb-2">
            <Crown className="w-3.5 h-3.5" />
            <span>Temporada 1: O Passe do Chefe Sazonal</span>
          </div>
          <h2 className="text-2xl font-black bg-gradient-to-r from-yellow-300 via-amber-400 to-rose-400 bg-clip-text text-transparent">
            Ascensão do Lorde Apelão
          </h2>
          <p className="text-xs text-slate-400">
            Personagem propositalmente desbalanceado liberado no Nível 1 para quem compra o VIP!
          </p>
        </div>

        {/* Boss Spotlight Card */}
        <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-amber-950/40 border-2 border-amber-500/40 rounded-xl p-4 my-3 text-left relative overflow-hidden shadow-lg">
          <div className="flex items-center gap-4">
            <div className="text-5xl p-2 bg-amber-500/10 rounded-2xl border border-amber-500/30 filter drop-shadow-[0_0_12px_rgba(234,179,8,0.7)] animate-pulse">
              {bossDef.avatarIcon}
            </div>

            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-black text-base text-yellow-300">{bossDef.name}</span>
                <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/40">
                  {isNerfed ? 'NERFADO (-85% ATK)' : 'QUEBRADO / OP (3.5x STATS)'}
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">{bossDef.title}</p>
              <div className="text-[11px] text-amber-200 mt-1 font-mono">
                💥 Ultimate: {bossDef.skill.name} (Laser em área que atordoa o mapa inteiro!)
              </div>
            </div>
          </div>

          {/* Stats Preview comparison */}
          <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-slate-800 text-center font-mono text-xs">
            <div className="bg-slate-900/80 p-1.5 rounded border border-slate-800">
              <span className="text-[10px] text-slate-400 block font-sans">Ataque Base</span>
              <span className={`font-bold ${isNerfed ? 'text-rose-400 line-through' : 'text-amber-300'}`}>
                {isNerfed ? '48 ATK' : '320 ATK'}
              </span>
            </div>
            <div className="bg-slate-900/80 p-1.5 rounded border border-slate-800">
              <span className="text-[10px] text-slate-400 block font-sans">HP Base</span>
              <span className={`font-bold ${isNerfed ? 'text-rose-400' : 'text-emerald-400'}`}>
                {isNerfed ? '980 HP' : '2.800 HP'}
              </span>
            </div>
            <div className="bg-slate-900/80 p-1.5 rounded border border-slate-800">
              <span className="text-[10px] text-slate-400 block font-sans">Status no Meta</span>
              <span className="font-bold text-cyan-300">{isNerfed ? 'Inútil' : 'Deus da Arena'}</span>
            </div>
          </div>
        </div>

        {/* Track Comparison: Free vs VIP Pass */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-left my-4 text-xs">
          {/* Free Track */}
          <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800 flex flex-col justify-between">
            <div>
              <span className="font-extrabold text-slate-300 block mb-1">Trilha Gratuita (F2P)</span>
              <p className="text-[11px] text-slate-400 leading-tight">
                Requer 9.000 batalhas e 30 dias de sofrimento contra quem já comprou o herói no primeiro dia.
              </p>
            </div>
            <div className="mt-3 p-2 rounded bg-slate-900 text-[10px] text-slate-500 font-mono">
              Desbloqueio: Nível 80 do Passe (Quando a temporada estiver no fim)
            </div>
          </div>

          {/* Paid VIP Track */}
          <div className="bg-amber-950/30 p-3 rounded-xl border border-amber-500/40 flex flex-col justify-between">
            <div>
              <span className="font-extrabold text-amber-300 flex items-center gap-1 mb-1">
                <Crown className="w-3.5 h-3.5 text-yellow-400" /> Trilha VIP do Chefe (P2W)
              </span>
              <p className="text-[11px] text-amber-200/90 leading-tight">
                Desbloqueia o Overlord instantaneamente no Nível 1. Massacre jogadores gratuitos por 30 dias na arena!
              </p>
            </div>
            <div className="mt-3 p-2 rounded bg-amber-900/30 text-[10px] text-yellow-300 font-mono font-bold">
              Desbloqueio: Nível 1 IMEDIATO
            </div>
          </div>
        </div>

        {/* Purchase VIP Pass Button */}
        {!isVip ? (
          <button
            onClick={() => {
              if (profile.gems < 1500) {
                onOpenCreditCard();
                return;
              }
              sound.playCardSwipe();
              onBuyVipPass();
            }}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-yellow-500 via-amber-500 to-rose-600 hover:from-yellow-400 hover:to-rose-500 text-slate-950 font-black text-sm shadow-xl shadow-amber-500/30 border border-yellow-200 transition-all flex items-center justify-center gap-2 mb-3"
          >
            <Crown className="w-5 h-5" />
            <span>DESBLOQUEAR PASSE VIP DO CHEFE (💎 1.500 Gemas)</span>
          </button>
        ) : (
          <div className="w-full py-2.5 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 font-bold text-xs flex items-center justify-center gap-2 mb-3">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>PASSE VIP DO CHEFE ATIVADO! OVERLORD ESTÁ NO SEU ESQUADRÃO!</span>
          </div>
        )}

        {/* The Satirical Seasonal Patch Nerf Trigger */}
        <div className="mt-4 pt-3 border-t border-slate-800 text-left">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-rose-400 flex items-center gap-1">
                <AlertOctagon className="w-3.5 h-3.5" /> Painel da Desenvolvedora: O Ciclo Sazonal
              </span>
              <span className="text-[10px] text-slate-500 block">
                Simule o fim da temporada: aplique o patch de atualização nerfando o personagem para vender o próximo!
              </span>
            </div>
            <button
              onClick={handleNerfClick}
              className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all ${
                isNerfed
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  : 'bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-600/30 animate-pulse'
              }`}
            >
              {isNerfed ? 'PATCH APLICADO' : 'LANÇAR PATCH DE NERF'}
            </button>
          </div>
        </div>

        {/* Nerf Pop-up Notice modal */}
        {showNerfNotice && (
          <div className="mt-4 bg-rose-950/80 border-2 border-rose-500/80 p-4 rounded-xl text-left animate-pop">
            <div className="flex items-center gap-2 text-rose-300 font-black text-sm mb-1">
              <ShieldAlert className="w-5 h-5 text-rose-400" />
              <span>NOTA OFICIAL DE BALANCEAMENTO v1.2</span>
            </div>
            <p className="text-xs text-slate-200 leading-relaxed">
              &quot;Olá Guardiões! Para manter a arena justa e saudável agora que os jogadores gratuitos finalmente
              estão alcançando o Nível 80 do Passe, reduzimos o dano do Overlord em 85%. Não se preocupe! Na próxima
              semana começa a Temporada 2, com o novo herói cósmico ainda mais apelão disponível no Passe VIP!&quot;
            </p>
            <button
              onClick={() => setShowNerfNotice(false)}
              className="mt-3 px-3 py-1 rounded bg-rose-700 hover:bg-rose-600 text-white text-xs font-bold"
            >
              Entendido (Aguardando Temporada 2)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
