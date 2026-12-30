'use client';

import React, { useState } from 'react';
import { PlayerProfile } from '@/lib/megabrawl/types';
import { sound } from '@/lib/megabrawl/sound';
import { CreditCard, X, Sparkles, CheckCircle2, ShieldCheck, Zap, Crown } from 'lucide-react';

interface FakePaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: PlayerProfile;
  onGrantPurchase: (gems: number, coins: number, tickets: number, newVipLevel: number) => void;
}

export default function FakePaymentModal({
  isOpen,
  onClose,
  profile,
  onGrantPurchase,
}: FakePaymentModalProps) {
  const [swiping, setSwiping] = useState(false);
  const [lastPurchasedPack, setLastPurchasedPack] = useState<string | null>(null);

  if (!isOpen) return null;

  const packs = [
    {
      id: 'pack_despair',
      name: 'Pix do Desespero',
      desc: 'Para quem acabou de perder na arena e não aguenta a humilhação.',
      gems: 1500,
      coins: 20000,
      tickets: 10,
      vip: 2,
      priceLabel: 'R$ 29,90',
      badge: 'POPULAR',
      color: 'border-cyan-500/50 bg-cyan-950/20',
    },
    {
      id: 'pack_dad_card',
      name: 'Cartão Sem Limites do Papai',
      desc: 'Compre 6 meses de progresso em 10 segundos com a fatura do mês que vem.',
      gems: 10000,
      coins: 150000,
      tickets: 50,
      vip: 5,
      priceLabel: 'R$ 189,90',
      badge: 'MELHOR VALOR P2W',
      color: 'border-amber-500/50 bg-amber-950/20',
    },
    {
      id: 'pack_whale_dubai',
      name: 'Cofre da Baleia de Dubai',
      desc: 'Domine o Rank 1 Global sem sequer olhar para o grid. O puro suco da vitória comprada.',
      gems: 100000,
      coins: 1000000,
      tickets: 999,
      vip: 10,
      priceLabel: 'R$ 999,90',
      badge: 'BALEIA SUPREMA',
      color: 'border-purple-500/50 bg-purple-950/20',
    },
  ];

  const handleSwipeCard = (pack: (typeof packs)[0]) => {
    sound.playCardSwipe();
    setSwiping(true);
    setLastPurchasedPack(pack.name);

    setTimeout(() => {
      setSwiping(false);
      sound.playGachaJackpot();
      onGrantPurchase(pack.gems, pack.coins, pack.tickets, Math.max(profile.vipLevel, pack.vip));
    }, 1200);
  };

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border-2 border-rose-500/50 rounded-2xl max-w-xl w-full p-6 text-center shadow-2xl relative animate-pop overflow-hidden max-h-[90vh] overflow-y-auto">
        {/* Glow */}
        <div className="absolute -top-24 -right-24 w-52 h-52 bg-rose-500/20 rounded-full blur-3xl pointer-events-none" />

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
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs font-bold uppercase tracking-wider mb-2">
            <CreditCard className="w-3.5 h-3.5" />
            <span>Simulador de Dopamina Financeira</span>
          </div>
          <h2 className="text-2xl font-black bg-gradient-to-r from-rose-400 via-pink-400 to-amber-300 bg-clip-text text-transparent">
            Central de Cartão Sem Limites
          </h2>
          <p className="text-xs text-slate-400">
            Passe o cartão fictício quantas vezes quiser e sinta a sensação de comprar a vitória!
          </p>
        </div>

        {/* Swiping Feedback */}
        {swiping ? (
          <div className="bg-slate-950 border-2 border-rose-500 p-6 rounded-xl my-4 flex flex-col items-center justify-center animate-pulse">
            <CreditCard className="w-12 h-12 text-rose-400 animate-bounce mb-2" />
            <span className="text-sm font-black text-rose-300">
              PASSANDO O CARTÃO NA MAQUININHA FICTÍCIA...
            </span>
            <span className="text-xs text-slate-400 mt-1">Cha-Ching! Registrando compra P2W instantânea...</span>
          </div>
        ) : lastPurchasedPack ? (
          <div className="bg-emerald-950/60 border border-emerald-500/50 p-3 rounded-xl my-3 text-left flex items-center gap-3 animate-pop">
            <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
            <div>
              <span className="text-xs font-bold text-emerald-300 block">
                COMPRA APROVADA: {lastPurchasedPack}!
              </span>
              <span className="text-[11px] text-slate-300">
                Seus recursos foram creditados na hora. O tempo do adulto foi comprado com sucesso!
              </span>
            </div>
          </div>
        ) : null}

        {/* Packs Grid */}
        <div className="grid grid-cols-1 gap-3 text-left my-4">
          {packs.map((pack) => (
            <div
              key={pack.id}
              className={`p-4 rounded-xl border transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-3 ${pack.color} hover:border-slate-500`}
            >
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-black text-sm text-white">{pack.name}</span>
                  <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    {pack.badge}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mb-2">{pack.desc}</p>
                <div className="flex items-center gap-3 text-xs font-mono font-bold">
                  <span className="text-cyan-300">💎 +{pack.gems.toLocaleString('pt-BR')} Gemas</span>
                  <span className="text-amber-300">🪙 +{pack.coins.toLocaleString('pt-BR')} Moedas</span>
                  <span className="text-purple-300">🎫 +{pack.tickets} Tickets</span>
                </div>
              </div>

              <button
                disabled={swiping}
                onClick={() => handleSwipeCard(pack)}
                className="w-full md:w-auto px-4 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white font-black text-xs shadow-lg shadow-rose-600/30 transition-all flex items-center justify-center gap-2 shrink-0 active:scale-95"
              >
                <CreditCard className="w-4 h-4" />
                <span>PASSAR ({pack.priceLabel})</span>
              </button>
            </div>
          ))}
        </div>

        {/* Satirical Security Disclaimer */}
        <div className="text-[11px] text-slate-500 flex items-center justify-center gap-1.5 pt-2 border-t border-slate-800">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
          <span>100% Simulado e Gratuito: Nenhuma cobrança real será feita. Apenas pura sátira e dopamina!</span>
        </div>
      </div>
    </div>
  );
}
