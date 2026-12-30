'use client';

import React from 'react';
import { HexTerritory, FactionId } from '@/lib/cyberhex/types';
import { FACTIONS } from '@/lib/cyberhex/hexEngine';
import { BarChart3, TrendingUp, ShieldAlert, Activity, PieChart, Users, AlertOctagon, Flame } from 'lucide-react';

interface WarAnalyticsModalProps {
  isOpen: boolean;
  onClose: () => void;
  territories: Record<string, HexTerritory>;
  playerFaction: FactionId;
}

export default function WarAnalyticsModal({
  isOpen,
  onClose,
  territories,
  playerFaction,
}: WarAnalyticsModalProps) {
  if (!isOpen) return null;

  const hexList = Object.values(territories);
  const myHexes = hexList.filter((h) => h.faction === playerFaction);

  // Economic production calculation
  const totalCryptoPerHour = myHexes.reduce((acc, h) => acc + h.resourceProduction.crypto * 60, 0);
  const totalTitaniumPerHour = myHexes.reduce((acc, h) => acc + h.resourceProduction.titanium * 60, 0);
  const totalFusionPerHour = myHexes.reduce((acc, h) => acc + h.resourceProduction.fusion * 60, 0);

  // Total garrison mobilized
  const totalTroops = myHexes.reduce(
    (acc, h) => acc + h.garrison.shockInfantry + h.garrison.mechScouts + h.garrison.pulseArtillery,
    0
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-3xl rounded-2xl bg-slate-900 border border-cyan-500/40 p-6 shadow-[0_0_60px_rgba(6,182,212,0.2)] text-slate-100 max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/40">
              <BarChart3 className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
                Painel Analítico de Guerra & Big Data
                <span className="text-xs px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 uppercase font-mono">
                  Passe de Comandante
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Telemetria de atrito em tempo real, fluxo logístico e mapa de calor do servidor.
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-2 rounded-lg">
            ✕
          </button>
        </div>

        {/* Analytics Body */}
        <div className="flex-1 overflow-y-auto py-4 space-y-4">
          {/* Top High-level KPIs */}
          <div className="grid grid-cols-4 gap-3">
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
              <span className="text-[11px] font-mono text-slate-400 uppercase">Quarteirões Sob Controle</span>
              <div className="text-xl font-bold text-cyan-400 mt-1">{myHexes.length} Setores</div>
              <span className="text-[10px] text-emerald-400 font-mono">▲ +3 nas últimas 24h</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
              <span className="text-[11px] font-mono text-slate-400 uppercase">Força Total Mobilizada</span>
              <div className="text-xl font-bold text-white mt-1">{totalTroops} Unidades</div>
              <span className="text-[10px] text-slate-400 font-mono">Prontidão 98.4%</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
              <span className="text-[11px] font-mono text-slate-400 uppercase">Eficiência na Montanha</span>
              <div className="text-xl font-bold text-amber-400 mt-1">94.2% Vitórias</div>
              <span className="text-[10px] text-amber-300 font-mono">Defesa F2P Inabalável</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
              <span className="text-[11px] font-mono text-slate-400 uppercase">Geração de Cripto/h</span>
              <div className="text-xl font-bold text-emerald-400 mt-1">+{totalCryptoPerHour} /h</div>
              <span className="text-[10px] text-emerald-400 font-mono">Autossustentável</span>
            </div>
          </div>

          {/* Logistics & Production Curves */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-200 flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-emerald-400" />
                Projeção do Fluxo Logístico da Aliança (Por Hora)
              </span>
              <span className="font-mono text-slate-400 text-[11px]">Atualização em tempo real (1 tick/s)</span>
            </div>

            <div className="grid grid-cols-3 gap-3 text-xs">
              <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 space-y-1">
                <div className="flex justify-between text-slate-400">
                  <span>Criptocristais</span>
                  <span className="font-mono text-cyan-300 font-bold">+{totalCryptoPerHour}/h</span>
                </div>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div className="bg-cyan-400 h-full w-[78%]" />
                </div>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 space-y-1">
                <div className="flex justify-between text-slate-400">
                  <span>Aço Titânio</span>
                  <span className="font-mono text-slate-200 font-bold">+{totalTitaniumPerHour}/h</span>
                </div>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div className="bg-slate-300 h-full w-[65%]" />
                </div>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 space-y-1">
                <div className="flex justify-between text-slate-400">
                  <span>Baterias Fusão</span>
                  <span className="font-mono text-amber-300 font-bold">+{totalFusionPerHour}/h</span>
                </div>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div className="bg-amber-400 h-full w-[52%]" />
                </div>
              </div>
            </div>
          </div>

          {/* Tactical Attrition by Terrain Breakdown */}
          <div className="grid grid-cols-2 gap-4">
            {/* Terrain Heatmap Table */}
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-cyan-400" />
                Matriz de Atrito Tático por Terreno
              </span>
              <div className="space-y-1.5 text-xs font-mono">
                <div className="flex justify-between items-center p-2 rounded bg-slate-900/60 border border-slate-800">
                  <span className="text-yellow-400 font-bold">⛰️ Montanha (+45% DEF)</span>
                  <span className="text-emerald-400 font-bold">94.2% Defesa Sucesso</span>
                </div>
                <div className="flex justify-between items-center p-2 rounded bg-slate-900/60 border border-slate-800">
                  <span className="text-slate-200 font-bold">🛡️ Bastião (+30% DEF)</span>
                  <span className="text-cyan-400 font-bold">81.0% Defesa Sucesso</span>
                </div>
                <div className="flex justify-between items-center p-2 rounded bg-slate-900/60 border border-slate-800">
                  <span className="text-slate-300">🏙️ Urbano (+10% DEF)</span>
                  <span className="text-slate-400">58.4% Emboscadas</span>
                </div>
                <div className="flex justify-between items-center p-2 rounded bg-slate-900/60 border border-slate-800">
                  <span className="text-rose-400">⚡ Planície de Dados (+5% DEF)</span>
                  <span className="text-rose-400 font-bold">39.1% Vulnerável</span>
                </div>
              </div>
            </div>

            {/* Rival Intelligence Alert */}
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <span className="text-xs font-bold text-rose-400 flex items-center gap-1.5">
                <AlertOctagon className="w-4 h-4" />
                Monitor de Inteligência de Clãs Rivais
              </span>
              <div className="space-y-2 text-xs">
                <div className="p-2 rounded bg-rose-950/20 border border-rose-500/30">
                  <span className="font-bold text-rose-300">Neon Syndicate (Barão Vex):</span>
                  <p className="text-slate-300 text-[11px] mt-0.5">
                    Mobilizando artilharia pesada na fronteira leste. Alerta de possível investida em 30 min.
                  </p>
                </div>
                <div className="p-2 rounded bg-purple-950/20 border border-purple-500/30">
                  <span className="font-bold text-purple-300">Void Cartel (Sombra Nyx):</span>
                  <p className="text-slate-300 text-[11px] mt-0.5">
                    Movimentação clandestina de batedores. Risco elevado de quebra de pacto não-agressão!
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            Fechar Relatório
          </button>
        </div>
      </div>
    </div>
  );
}
