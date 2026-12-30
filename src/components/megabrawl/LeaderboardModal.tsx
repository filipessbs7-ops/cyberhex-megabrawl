'use client';

import React from 'react';
import { PlayerProfile } from '@/lib/megabrawl/types';
import { LEADERBOARD_SEED } from '@/lib/megabrawl/data';
import { sound } from '@/lib/megabrawl/sound';
import { Trophy, X, Crown, TrendingUp, AlertCircle, CreditCard } from 'lucide-react';

interface LeaderboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: PlayerProfile;
}

export default function LeaderboardModal({ isOpen, onClose, profile }: LeaderboardModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border-2 border-amber-500/50 rounded-2xl max-w-xl w-full p-6 text-center shadow-2xl relative animate-pop overflow-hidden max-h-[90vh] overflow-y-auto">
        {/* Glow */}
        <div className="absolute -top-20 -right-20 w-48 h-48 bg-amber-500/20 rounded-full blur-3xl pointer-events-none" />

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
            <Trophy className="w-3.5 h-3.5" />
            <span>Leaderboard Global Ranqueado</span>
          </div>
          <h2 className="text-2xl font-black bg-gradient-to-r from-amber-300 via-yellow-400 to-rose-400 bg-clip-text text-transparent">
            Hall dos Conquistadores (e das Faturas)
          </h2>
          <p className="text-xs text-slate-400">
            A matemática não mente: quanto maior o investimento financeiro, maior o cálculo absoluto de DPS!
          </p>
        </div>

        {/* Leaderboard Table */}
        <div className="bg-slate-950/80 rounded-xl border border-slate-800 overflow-hidden my-4 text-left">
          <div className="grid grid-cols-12 bg-slate-900/90 px-3 py-2 text-[10px] font-black uppercase text-slate-400 tracking-wider border-b border-slate-800">
            <div className="col-span-2">Rank</div>
            <div className="col-span-4">Jogador</div>
            <div className="col-span-3">Gasto Estimado</div>
            <div className="col-span-3 text-right">Troféus / WR</div>
          </div>

          <div className="divide-y divide-slate-800/60 text-xs">
            {LEADERBOARD_SEED.map((entry) => (
              <div
                key={entry.rank}
                className={`grid grid-cols-12 px-3 py-2.5 items-center transition-colors ${
                  entry.rank <= 3
                    ? 'bg-amber-950/15 hover:bg-amber-950/30'
                    : 'hover:bg-slate-900/40'
                }`}
              >
                <div className="col-span-2 font-black flex items-center gap-1">
                  {entry.rank === 1 ? '🥇' : entry.rank === 2 ? '🥈' : entry.rank === 3 ? '🥉' : `#${entry.rank}`}
                </div>

                <div className="col-span-4">
                  <span className="font-extrabold text-slate-200 block truncate">{entry.name}</span>
                  <span className="text-[10px] text-amber-400 font-bold">{entry.badge}</span>
                </div>

                <div className="col-span-3 font-mono text-[11px] text-emerald-400 font-bold">
                  {entry.spent}
                </div>

                <div className="col-span-3 text-right">
                  <span className="font-mono font-bold text-amber-300 block">{entry.trophies} 🏆</span>
                  <span className="text-[10px] text-cyan-300 font-mono">WR: {entry.winRate}</span>
                </div>
              </div>
            ))}

            {/* Current Player Row */}
            <div className="grid grid-cols-12 px-3 py-2.5 items-center bg-indigo-950/40 border-t-2 border-indigo-500/40 text-indigo-200 font-bold">
              <div className="col-span-2 font-black">#1240</div>
              <div className="col-span-4">
                <span className="text-white truncate block">{profile.name} (Você)</span>
                <span className="text-[10px] text-cyan-300">VIP {profile.vipLevel}</span>
              </div>
              <div className="col-span-3 font-mono text-[11px] text-emerald-300">
                R$ {(profile.creditCardSwipes * 49.9).toFixed(2).replace('.', ',')}
              </div>
              <div className="col-span-3 text-right">
                <span className="text-amber-300 block">{profile.rankedTrophies} 🏆</span>
                <span className="text-[10px] text-slate-400">Progredindo!</span>
              </div>
            </div>
          </div>
        </div>

        {/* Satirical Note */}
        <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 text-[11px] text-slate-400 text-left">
          💡 <strong>Nota da Equipe de Desenvolvimento:</strong> O ranking ranqueado é 100% meritocrático — valoriza
          o mérito daqueles que utilizam cartões com limite mais elevado para financiar os servidores do jogo!
        </div>
      </div>
    </div>
  );
}
