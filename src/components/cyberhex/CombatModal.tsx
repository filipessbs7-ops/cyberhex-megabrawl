'use client';

import React, { useState } from 'react';
import { HexTerritory, FactionId, CombatResult } from '@/lib/cyberhex/types';
import { FACTIONS, executeTacticalCombat } from '@/lib/cyberhex/hexEngine';
import { sound } from '@/lib/megabrawl/sound';
import { Swords, Shield, AlertTriangle, CheckCircle2, XCircle, Sparkles, Mountain, ArrowRight, Zap, Target } from 'lucide-react';

interface CombatModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetHex: HexTerritory | null;
  playerFaction: FactionId;
  onConquestSuccess: (hexId: string, conquerorFaction: FactionId) => void;
}

export default function CombatModal({
  isOpen,
  onClose,
  targetHex,
  playerFaction,
  onConquestSuccess,
}: CombatModalProps) {
  const [shockTroops, setShockTroops] = useState(25);
  const [mechScouts, setMechScouts] = useState(15);
  const [pulseArtillery, setPulseArtillery] = useState(8);

  const [combatResult, setCombatResult] = useState<CombatResult | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);

  if (!isOpen || !targetHex) return null;

  const targetFactionInfo = FACTIONS[targetHex.faction];
  const playerFactionInfo = FACTIONS[playerFaction];

  const handleLaunchAttack = (isTestScenario = false) => {
    sound.playClick();
    setIsSimulating(true);

    const troops = isTestScenario
      ? { shock: 35, scout: 25, artillery: 2 } // careless premium rush
      : { shock: shockTroops, scout: mechScouts, artillery: pulseArtillery };

    setTimeout(() => {
      const result = executeTacticalCombat(playerFaction, targetHex, troops, {
        isAttackerCareless: isTestScenario,
      });

      setCombatResult(result);
      setIsSimulating(false);

      if (result.winner === 'attacker') {
        sound.playVictory();
        onConquestSuccess(targetHex.id, playerFaction);
      } else {
        sound.playDefeat();
      }
    }, 600);
  };

  const handleRunGoldenRuleDemo = () => {
    // Demonstration of F2P on mountain crushing careless premium attacker
    sound.playClick();
    setIsSimulating(true);

    setTimeout(() => {
      // Force mountain defense scenario
      const mountainHex: HexTerritory = {
        ...targetHex,
        terrain: 'mountain',
        defenceBonus: 45,
        garrison: { shockInfantry: 28, mechScouts: 12, pulseArtillery: 10 },
      };

      const result = executeTacticalCombat(
        'syndicate', // Premium syndicate attacking
        mountainHex, // Free player defending on mountain
        { shock: 35, scout: 30, artillery: 4 } // careless cavalry/scout rush into mountain
      );

      setCombatResult(result);
      setIsSimulating(false);
      sound.playDefeat();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-2xl rounded-2xl bg-slate-900 border border-cyan-500/40 p-6 shadow-[0_0_50px_rgba(6,182,212,0.25)] text-slate-100 overflow-hidden max-h-[90vh] flex flex-col">
        {/* Neon Glow border header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/40">
              <Swords className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
                Confronto Tático de Território
                <span className="text-xs px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 uppercase font-mono">
                  Zero P2W
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Alvo: <span className="text-cyan-300 font-semibold">{targetHex.name}</span> // Ocupante:{' '}
                <span style={{ color: targetFactionInfo.color }} className="font-semibold">
                  {targetFactionInfo.name}
                </span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-2 rounded-lg hover:bg-slate-800 transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Content body */}
        <div className="flex-1 overflow-y-auto py-4 space-y-4 pr-1">
          {/* Golden Rule Highlight Banner */}
          <div className="p-3.5 rounded-xl bg-gradient-to-r from-amber-500/10 via-yellow-500/15 to-transparent border border-amber-500/30 flex items-start gap-3">
            <Mountain className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div className="text-xs">
              <span className="font-bold text-amber-300 uppercase tracking-wide">
                A Regra de Ouro do Combate (Justiça Absoluta):
              </span>
              <p className="text-slate-300 mt-0.5 leading-relaxed">
                Nenhuma tropa quebrada à venda. O resultado é pura matemática de terreno, formações e batedores.
                Uma defesa gratuita na <strong className="text-white">Montanha (+45% DEF)</strong> sempre massacra um jogador premium que ataca sem estratégia!
              </p>
            </div>
          </div>

          {/* Territory Intel Cards */}
          <div className="grid grid-cols-2 gap-3">
            {/* Target Specs */}
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Informações do Alvo</span>
                <span className="uppercase font-mono text-[11px] text-cyan-400">{targetHex.terrain}</span>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-emerald-400" />
                <span className="text-sm font-semibold text-slate-200">
                  Bônus Defensivo: +{targetHex.defenceBonus}%
                </span>
              </div>
              <div className="text-xs text-slate-400 font-mono space-y-0.5">
                <div>Infantaria: {targetHex.garrison.shockInfantry}</div>
                <div>Batedores: {targetHex.garrison.mechScouts}</div>
                <div>Artilharia: {targetHex.garrison.pulseArtillery}</div>
              </div>
            </div>

            {/* Troop Allocation */}
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <div className="text-xs text-slate-400 flex items-center justify-between">
                <span>Sua Força Expedicionária</span>
                <span className="text-[11px] text-cyan-400 font-mono">{playerFactionInfo.tag}</span>
              </div>
              <div className="space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-300">Infantaria ({shockTroops}):</span>
                  <input
                    type="range"
                    min="10"
                    max="60"
                    value={shockTroops}
                    onChange={(e) => setShockTroops(Number(e.target.value))}
                    className="w-24 accent-cyan-400"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-300">Batedores ({mechScouts}):</span>
                  <input
                    type="range"
                    min="5"
                    max="40"
                    value={mechScouts}
                    onChange={(e) => setMechScouts(Number(e.target.value))}
                    className="w-24 accent-cyan-400"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-300">Artilharia ({pulseArtillery}):</span>
                  <input
                    type="range"
                    min="2"
                    max="20"
                    value={pulseArtillery}
                    onChange={(e) => setPulseArtillery(Number(e.target.value))}
                    className="w-24 accent-cyan-400"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Special Demo Button */}
          <div className="p-3 rounded-xl bg-slate-950/60 border border-dashed border-amber-500/40 flex items-center justify-between gap-3">
            <div>
              <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Demonstrar Prova Prática Zero-P2W:
              </span>
              <p className="text-[11px] text-slate-400">
                Simular um jogador premium (skin dourada) atacando a montanha defendida por um F2P!
              </p>
            </div>
            <button
              onClick={handleRunGoldenRuleDemo}
              disabled={isSimulating}
              className="px-3 py-1.5 text-xs font-bold bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/50 rounded-lg transition-all shrink-0 cursor-pointer"
            >
              Testar Prova F2P 🪨
            </button>
          </div>

          {/* Combat Results & Tactical Logs */}
          {combatResult && (
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-700 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {combatResult.winner === 'attacker' ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  ) : (
                    <XCircle className="w-5 h-5 text-rose-400" />
                  )}
                  <span className="font-bold text-sm">
                    {combatResult.winner === 'attacker'
                      ? 'CONQUISTA REALIZADA! O quarteirão mudou de cor.'
                      : 'ATAQUE REPELIDO! As defesas seguraram o território.'}
                  </span>
                </div>
              </div>

              {/* Fair Play Highlight */}
              <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-300">
                {combatResult.fairPlayHighlight}
              </div>

              {/* Detailed Combat Rounds Log */}
              <div className="space-y-1 font-mono text-[11px] bg-slate-900/90 p-3 rounded-lg border border-slate-800 max-h-40 overflow-y-auto">
                {combatResult.tacticalLog.map((log, i) => (
                  <div
                    key={i}
                    className={
                      log.startsWith('---')
                        ? 'text-cyan-400 font-bold mt-1'
                        : log.includes('VITÓRIA')
                        ? 'text-emerald-400 font-bold'
                        : log.includes('DEFESA ESMAGADORA')
                        ? 'text-amber-400 font-bold'
                        : 'text-slate-300'
                    }
                  >
                    {log}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons Footer */}
        <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            Fechar
          </button>

          <button
            onClick={() => handleLaunchAttack(false)}
            disabled={isSimulating}
            className="flex items-center gap-2 px-5 py-2.5 text-xs font-bold rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-[0_0_20px_rgba(6,182,212,0.4)] transition-all cursor-pointer disabled:opacity-50"
          >
            <Swords className="w-4 h-4" />
            {isSimulating ? 'Calculando Confronto...' : 'Lançar Invasão Tática'}
          </button>
        </div>
      </div>
    </div>
  );
}
