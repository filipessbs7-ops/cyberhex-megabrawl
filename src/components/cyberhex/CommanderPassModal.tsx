'use client';

import React from 'react';
import { PlayerCommander } from '@/lib/cyberhex/types';
import { sound } from '@/lib/megabrawl/sound';
import { Crown, Check, X, Clock, BarChart3, Layers, Sparkles, ShieldCheck } from 'lucide-react';

interface CommanderPassModalProps {
  isOpen: boolean;
  onClose: () => void;
  player: PlayerCommander;
  onToggleCommanderPass: () => void;
  onOpenAnalytics: () => void;
}

export default function CommanderPassModal({
  isOpen,
  onClose,
  player,
  onToggleCommanderPass,
  onOpenAnalytics,
}: CommanderPassModalProps) {
  if (!isOpen) return null;

  const isPassActive = player.isCommanderPassActive;

  const handleToggle = () => {
    sound.playVictory();
    onToggleCommanderPass();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-2xl rounded-2xl bg-slate-900 border border-yellow-500/40 p-6 shadow-[0_0_50px_rgba(234,179,8,0.2)] text-slate-100 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-yellow-500/20 text-yellow-400 border border-yellow-500/40">
              <Crown className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
                Passe de Comandante
                <span className="text-xs px-2 py-0.5 rounded bg-yellow-500/20 text-yellow-300 border border-yellow-500/30 uppercase font-mono">
                  Conveniência & Inteligência
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Zero heróis quebrados. Máxima qualidade de vida e relatórios analíticos para quem joga sério.
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-2 rounded-lg">
            ✕
          </button>
        </div>

        {/* Status Badge */}
        <div className="mt-4 p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400">Seu Status Atual:</span>
            {isPassActive ? (
              <span className="px-2.5 py-0.5 rounded-full bg-yellow-500/20 text-yellow-300 font-bold font-mono border border-yellow-500/40 flex items-center gap-1">
                <Crown className="w-3 h-3" /> ATIVO (3 Slots na Fila + Analytics)
              </span>
            ) : (
              <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 font-bold font-mono border border-slate-700">
                JOGADOR GRATUITO (1 Slot na Fila)
              </span>
            )}
          </div>
          <button
            onClick={handleToggle}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              isPassActive
                ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                : 'bg-yellow-500 hover:bg-yellow-400 text-slate-950 shadow-md font-extrabold'
            }`}
          >
            {isPassActive ? 'Alternar p/ Modo Gratuito' : 'Ativar Passe de Comandante ⚡'}
          </button>
        </div>

        {/* Side-by-Side Comparison Grid */}
        <div className="grid grid-cols-2 gap-4 mt-4">
          {/* Free Tier */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
            <div className="border-b border-slate-800 pb-2">
              <span className="text-xs font-mono uppercase text-slate-400 font-bold">Jogador Gratuito</span>
              <h3 className="text-sm font-bold text-slate-200">Experiência F2P Pura</h3>
            </div>
            <ul className="space-y-2 text-xs text-slate-400">
              <li className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-slate-500 shrink-0" />
                <span>1 construção por vez na fila</span>
              </li>
              <li className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-slate-500 shrink-0" />
                <span>Precisa logar a cada 4 horas para repor a esteira</span>
              </li>
              <li className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-slate-500 shrink-0" />
                <span>Relatórios táticos básicos pós-batalha</span>
              </li>
              <li className="flex items-center gap-2 text-emerald-400 font-medium">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Mesma força de combate militar que qualquer jogador!</span>
              </li>
            </ul>
          </div>

          {/* Commander Pass Tier */}
          <div className="p-4 rounded-xl bg-gradient-to-b from-yellow-500/10 to-slate-950 border border-yellow-500/40 space-y-3 shadow-[0_0_20px_rgba(234,179,8,0.1)]">
            <div className="border-b border-yellow-500/20 pb-2 flex items-center justify-between">
              <div>
                <span className="text-xs font-mono uppercase text-yellow-400 font-bold">Passe Pago</span>
                <h3 className="text-sm font-bold text-white">Comandante Supremo</h3>
              </div>
              <Crown className="w-4 h-4 text-yellow-400" />
            </div>
            <ul className="space-y-2 text-xs text-slate-200">
              <li className="flex items-center gap-2 text-yellow-300 font-semibold">
                <Layers className="w-4 h-4 text-yellow-400 shrink-0" />
                <span>Até 3 construções simultâneas na fila</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Construção contínua sem precisar acordar de madrugada</span>
              </li>
              <li className="flex items-center gap-2 text-cyan-300 font-semibold">
                <BarChart3 className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>Painel Analítico Militar & Big Data do Clã desbloqueado</span>
              </li>
              <li className="flex items-center gap-2 text-slate-400">
                <X className="w-4 h-4 text-rose-400 shrink-0" />
                <span>Zero buffs de ataque ou defesa (Não quebra o jogo)</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Analytics Shortcut if Active */}
        {isPassActive && (
          <div className="mt-4 p-3.5 rounded-xl bg-cyan-950/40 border border-cyan-500/30 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <BarChart3 className="w-5 h-5 text-cyan-400" />
              <div>
                <span className="text-xs font-bold text-cyan-300">
                  Painel Analítico Militar Disponível
                </span>
                <p className="text-[11px] text-slate-300">
                  Acesse gráficos de calor de baixas, projeção de fluxo de recursos e eficiência do clã.
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                onClose();
                onOpenAnalytics();
              }}
              className="px-3 py-1.5 text-xs font-bold bg-cyan-500 hover:bg-cyan-400 text-slate-950 rounded-lg shadow-md cursor-pointer transition-all"
            >
              Abrir Analytics 📊
            </button>
          </div>
        )}

        {/* Footer */}
        <div className="mt-4 pt-3 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
