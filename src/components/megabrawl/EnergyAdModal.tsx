'use client';

import React, { useState, useEffect } from 'react';
import { PlayerProfile } from '@/lib/megabrawl/types';
import { sound } from '@/lib/megabrawl/sound';
import { Zap, X, Clock, PlaySquare, FastForward, CheckCircle2, AlertCircle } from 'lucide-react';

interface EnergyAdModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: PlayerProfile;
  onAddEnergy: (amount: number) => void;
  onBuyTickets: (gemsCost: number, ticketsAmount: number) => boolean;
  onSpendGems: (amount: number) => boolean;
  onOpenCreditCard: () => void;
}

export default function EnergyAdModal({
  isOpen,
  onClose,
  profile,
  onAddEnergy,
  onBuyTickets,
  onSpendGems,
  onOpenCreditCard,
}: EnergyAdModalProps) {
  const [adPlaying, setAdPlaying] = useState(false);
  const [countdown, setCountdown] = useState(6);
  const [adSuccess, setAdSuccess] = useState(false);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (adPlaying && countdown > 0) {
      timer = setTimeout(() => {
        setCountdown((c) => c - 1);
      }, 1000);
    } else if (adPlaying && countdown === 0) {
      setAdPlaying(false);
      setAdSuccess(true);
      sound.playCoin();
      onAddEnergy(5); // Migalhas de energia!
    }
    return () => clearTimeout(timer);
  }, [adPlaying, countdown, onAddEnergy]);

  if (!isOpen) return null;

  const handleStartAd = () => {
    sound.playClick();
    setAdSuccess(false);
    setCountdown(6); // 6 segundos satirizando os 30s
    setAdPlaying(true);
  };

  const handleInstantRefill = () => {
    if (profile.gems < 50) {
      onOpenCreditCard();
      return;
    }
    onSpendGems(50);
    sound.playCardSwipe();
    onAddEnergy(50);
  };

  const handleBuyTicketPack = () => {
    if (profile.gems < 200) {
      onOpenCreditCard();
      return;
    }
    const success = onBuyTickets(200, 5);
    if (success) {
      sound.playCardSwipe();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border-2 border-emerald-500/50 rounded-2xl max-w-lg w-full p-6 text-center shadow-2xl relative animate-pop overflow-hidden">
        {/* Glow */}
        <div className="absolute -top-20 -left-20 w-44 h-44 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />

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
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold uppercase tracking-wider mb-2">
            <Zap className="w-3.5 h-3.5" />
            <span>O Gargalo de Tempo e Automação</span>
          </div>
          <h2 className="text-2xl font-black bg-gradient-to-r from-emerald-300 via-teal-400 to-cyan-400 bg-clip-text text-transparent">
            Central de Energia e Automação
          </h2>
          <p className="text-xs text-slate-400">
            A energia recarrega irritantemente devagar. As crianças assistem a anúncios; os adultos compram tempo!
          </p>
        </div>

        {/* Current Energy Status */}
        <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 my-4 text-left">
          <div className="flex justify-between items-center mb-1">
            <span className="text-xs font-bold text-slate-300 flex items-center gap-1">
              <Zap className="w-4 h-4 text-emerald-400 fill-emerald-400" />
              Sua Energia Atual:
            </span>
            <span className="text-sm font-mono font-black text-emerald-400">
              {profile.energy} / {profile.maxEnergy}
            </span>
          </div>

          <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden my-2">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-cyan-400"
              style={{ width: `${Math.min(100, (profile.energy / profile.maxEnergy) * 100)}%` }}
            />
          </div>

          <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
            <Clock className="w-3 h-3 text-slate-600" />
            <span>Recarga Natural: 1 energia a cada 5 minutos (Restam 4h12min para recarga completa)</span>
          </div>
        </div>

        {/* Ad Simulation Screen */}
        {adPlaying ? (
          <div className="bg-slate-950 border-2 border-amber-500/80 p-5 rounded-xl my-4 text-center animate-pulse">
            <div className="text-4xl mb-2">🕹️</div>
            <h4 className="text-sm font-black text-amber-300 mb-1">
              &quot;PUXE O PINO PARA SALVAR O DINOSSAURO DA LAVA!&quot;
            </h4>
            <p className="text-[11px] text-slate-400 italic">
              (Paródia de anúncio de jogo móvel bizarro tocando na tela...)
            </p>
            <div className="mt-3 text-lg font-mono font-bold text-rose-400">
              Recompensa em: {countdown}s
            </div>
          </div>
        ) : adSuccess ? (
          <div className="bg-emerald-950/60 border border-emerald-500/50 p-3 rounded-xl my-4 text-xs text-emerald-300 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span>Você ganhou míseros +5 de Energia! Suficiente para meia batalha!</span>
          </div>
        ) : null}

        {/* The Two Paths (Kid Ad vs Adult Skip) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-left my-4">
          {/* Path A: Watch Ad */}
          <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800 flex flex-col justify-between">
            <div>
              <span className="font-extrabold text-xs text-slate-200 block mb-1">
                🧒 Para as Crianças (Grátis)
              </span>
              <p className="text-[11px] text-slate-400 leading-tight">
                Assista a um anúncio de 30 segundos de um jogo nada a ver para ganhar migalhas de energia (+5).
              </p>
            </div>

            <button
              disabled={adPlaying}
              onClick={handleStartAd}
              className="mt-3 w-full py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs border border-slate-700 transition-colors flex items-center justify-center gap-1.5"
            >
              <PlaySquare className="w-3.5 h-3.5 text-cyan-400" />
              <span>Ver Anúncio (+5 Energia)</span>
            </button>
          </div>

          {/* Path B: Adult Automation Tickets */}
          <div className="bg-purple-950/30 p-3.5 rounded-xl border border-purple-500/40 flex flex-col justify-between">
            <div>
              <span className="font-extrabold text-xs text-purple-300 block mb-1">
                👨‍💼 Para os Adultos (VIP)
              </span>
              <p className="text-[11px] text-purple-200/90 leading-tight">
                O dinheiro compra o tempo do adulto. Compre Tickets de Automação para pular as lutas ou encha a barra
                instantaneamente!
              </p>
            </div>

            <div className="mt-3 flex flex-col gap-1.5">
              <button
                onClick={handleInstantRefill}
                className="w-full py-1.5 rounded-lg bg-emerald-600/80 hover:bg-emerald-500 text-white font-bold text-xs transition-colors"
              >
                Recarregar Barra Cheia (💎 50 Gemas)
              </button>
              <button
                onClick={handleBuyTicketPack}
                className="w-full py-1.5 rounded-lg bg-purple-700 hover:bg-purple-600 text-white font-bold text-xs transition-colors flex items-center justify-center gap-1"
              >
                <FastForward className="w-3 h-3" />
                <span>+5 Tickets de Automação (💎 200 Gemas)</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
