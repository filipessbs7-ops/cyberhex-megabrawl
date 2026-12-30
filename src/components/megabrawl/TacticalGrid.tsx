'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  CombatUnit,
  DamagePopup,
  GridPosition,
  PlayerProfile,
  PlayerHeroState,
  ArenaOpponent,
  SynergyInfo
} from '@/lib/megabrawl/types';
import { HERO_CATALOG, ARENA_OPPONENTS } from '@/lib/megabrawl/data';
import {
  buildCombatUnit,
  stepCombat,
  simulateFullBattle,
  CombatState,
  calculateSynergies
} from '@/lib/megabrawl/combatEngine';
import { sound } from '@/lib/megabrawl/sound';
import { FormationSlot } from '@/lib/megabrawl/gameState';
import {
  Shield,
  Zap,
  Flame,
  Sparkles,
  Play,
  FastForward,
  Trophy,
  Swords,
  ChevronRight,
  Crown,
  HelpCircle
} from 'lucide-react';

interface TacticalGridProps {
  profile: PlayerProfile;
  heroes: { [heroId: string]: PlayerHeroState };
  formation: FormationSlot[];
  onUpdateFormation: (newFormation: FormationSlot[]) => void;
  onBattleFinish: (won: boolean, rewards: { coins: number; trophies: number; fragmentsHeroId?: string }) => void;
  onConsumeEnergy: (amount: number) => boolean;
  onUseAutomationTicket: () => boolean;
  onOpenEnergyModal: () => void;
}

export default function TacticalGrid({
  profile,
  heroes,
  formation,
  onUpdateFormation,
  onBattleFinish,
  onConsumeEnergy,
  onUseAutomationTicket,
  onOpenEnergyModal,
}: TacticalGridProps) {
  // Opponent selector
  const [selectedOpponentIndex, setSelectedOpponentIndex] = useState(0);
  const currentOpponent = ARENA_OPPONENTS[selectedOpponentIndex];

  // Battle state
  const [inBattle, setInBattle] = useState(false);
  const [battleSpeed, setBattleSpeed] = useState<1 | 2>(1);
  const [combatState, setCombatState] = useState<CombatState | null>(null);
  const [battleResult, setBattleResult] = useState<'player' | 'enemy' | 'draw' | null>(null);
  const [selectedHeroForMove, setSelectedHeroForMove] = useState<string | null>(null);

  const loopRef = useRef<number | null>(null);

  // Pre-calculate player side units for preview
  const previewPlayerUnits = formation.map((slot) => {
    const heroState = heroes[slot.heroId];
    return buildCombatUnit(
      'player',
      slot.heroId,
      heroState?.level || 1,
      heroState?.stars || 1,
      { x: slot.gridX, y: slot.gridY },
      heroState?.equippedSkinId,
      profile.seasonNerfed
    );
  });

  const playerSynergies = calculateSynergies(previewPlayerUnits);

  // Start Realtime Auto-Battler
  const handleStartBattle = () => {
    if (profile.energy < 10) {
      sound.playAdBuzzer();
      onOpenEnergyModal();
      return;
    }

    const energyOk = onConsumeEnergy(10);
    if (!energyOk) {
      onOpenEnergyModal();
      return;
    }

    sound.playClick();

    // Build real player combat units
    const playerUnits = formation.map((slot) => {
      const heroState = heroes[slot.heroId];
      return buildCombatUnit(
        'player',
        slot.heroId,
        heroState?.level || 1,
        heroState?.stars || 1,
        { x: slot.gridX, y: slot.gridY },
        heroState?.equippedSkinId,
        profile.seasonNerfed
      );
    });

    // Build enemy combat units
    const enemyUnits = currentOpponent.formation.map((slot) => {
      return buildCombatUnit(
        'enemy',
        slot.heroId,
        slot.level,
        slot.stars,
        { x: slot.gridX, y: slot.gridY },
        slot.skinId,
        profile.seasonNerfed
      );
    });

    const initialCombat: CombatState = {
      units: [...playerUnits, ...enemyUnits],
      popups: [],
      time: 0,
      winner: null,
      synergies: {
        player: calculateSynergies(playerUnits),
        enemy: calculateSynergies(enemyUnits),
      },
      battleLog: ['🥊 Combate automático iniciado! Que vença a melhor sinergia (ou a melhor carteira)!'],
    };

    setCombatState(initialCombat);
    setBattleResult(null);
    setInBattle(true);
  };

  // Instant Skip with Automation VIP Ticket
  const handleInstantSkipWithTicket = () => {
    if (profile.automationTickets <= 0) {
      sound.playDefeat();
      alert('Você não tem Tickets de Automação VIP! Compre na loja ou passe o cartão para comprar o tempo do adulto.');
      return;
    }

    if (profile.energy < 10) {
      onOpenEnergyModal();
      return;
    }

    const ticketUsed = onUseAutomationTicket();
    if (!ticketUsed) return;

    onConsumeEnergy(10);
    sound.playCardSwipe();

    // Fast simulate
    const playerUnits = formation.map((slot) => {
      const heroState = heroes[slot.heroId];
      return buildCombatUnit(
        'player',
        slot.heroId,
        heroState?.level || 1,
        heroState?.stars || 1,
        { x: slot.gridX, y: slot.gridY },
        heroState?.equippedSkinId,
        profile.seasonNerfed
      );
    });

    const enemyUnits = currentOpponent.formation.map((slot) => {
      return buildCombatUnit(
        'enemy',
        slot.heroId,
        slot.level,
        slot.stars,
        { x: slot.gridX, y: slot.gridY },
        slot.skinId,
        profile.seasonNerfed
      );
    });

    const result = simulateFullBattle(playerUnits, enemyUnits);
    setBattleResult(result.winner);
    if (result.winner === 'player') {
      sound.playVictory();
      onBattleFinish(true, { coins: 1500, trophies: 30, fragmentsHeroId: 'rexy_pyro' });
    } else {
      sound.playDefeat();
      onBattleFinish(false, { coins: 250, trophies: -15 });
    }
  };

  // Loop simulation for live combat
  useEffect(() => {
    if (!inBattle || !combatState || battleResult) return;

    let lastTime = performance.now();

    const loop = (time: number) => {
      const dt = ((time - lastTime) / 1000) * battleSpeed;
      lastTime = time;

      setCombatState((prev) => {
        if (!prev || prev.winner) return prev;
        const next = stepCombat(prev, Math.min(0.08, Math.max(0.016, dt)));
        if (next.winner && !battleResult) {
          setBattleResult(next.winner);
          if (next.winner === 'player') {
            sound.playVictory();
            onBattleFinish(true, { coins: 1200, trophies: 25, fragmentsHeroId: 'sparky_fox' });
          } else {
            sound.playDefeat();
            onBattleFinish(false, { coins: 200, trophies: -10 });
          }
        }
        return next;
      });

      loopRef.current = requestAnimationFrame(loop);
    };

    loopRef.current = requestAnimationFrame(loop);

    return () => {
      if (loopRef.current) cancelAnimationFrame(loopRef.current);
    };
  }, [inBattle, battleResult, battleSpeed]);

  // Click grid cell to move or place heroes
  const handleCellClick = (x: number, y: number) => {
    if (inBattle) return;
    if (x > 2) return; // Player can only place in columns 0, 1, 2

    const existingAtSlot = formation.find((s) => s.gridX === x && s.gridY === y);

    if (selectedHeroForMove) {
      sound.playClick();
      // Move selected hero to this slot
      const updated = formation.map((slot) => {
        if (slot.heroId === selectedHeroForMove) {
          return { ...slot, gridX: x, gridY: y };
        }
        if (existingAtSlot && slot.heroId === existingAtSlot.heroId) {
          // Swap positions
          const old = formation.find((s) => s.heroId === selectedHeroForMove);
          return { ...slot, gridX: old ? old.gridX : 0, gridY: old ? old.gridY : 0 };
        }
        return slot;
      });
      onUpdateFormation(updated);
      setSelectedHeroForMove(null);
    } else if (existingAtSlot) {
      sound.playClick();
      setSelectedHeroForMove(existingAtSlot.heroId);
    }
  };

  const totalPlayerPower = previewPlayerUnits.reduce((acc, u) => acc + u.attack * 2 + u.maxHp + u.defense, 0);

  return (
    <div className="w-full flex flex-col gap-4">
      {/* Top Controls: Opponent Picker & Active Synergies */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* Opponent Card */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 flex flex-col justify-between shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-rose-400 flex items-center gap-1">
              <Swords className="w-3.5 h-3.5" /> Adversário na Arena Ranqueada
            </span>
            <div className="flex gap-1">
              {ARENA_OPPONENTS.map((op, idx) => (
                <button
                  key={op.id}
                  disabled={inBattle}
                  onClick={() => {
                    sound.playClick();
                    setSelectedOpponentIndex(idx);
                  }}
                  className={`w-6 h-6 rounded text-xs font-bold transition-all ${
                    idx === selectedOpponentIndex
                      ? 'bg-rose-500 text-white font-extrabold scale-110 shadow-md shadow-rose-500/40'
                      : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3 my-2 bg-slate-950/60 p-2.5 rounded-lg border border-slate-800/80">
            <div className="text-3xl p-1 bg-slate-900 rounded-lg border border-slate-700/60 shadow-inner">
              {currentOpponent.avatar}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-sm text-slate-100 truncate">{currentOpponent.name}</span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  {currentOpponent.p2wRank}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 truncate">{currentOpponent.title}</p>
              <div className="text-[10px] text-emerald-400 font-mono mt-0.5">
                Gasto Estimado: {currentOpponent.spendingEstimate}
              </div>
            </div>
          </div>
        </div>

        {/* Player Squad & Synergies Summary */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 flex flex-col justify-between shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1">
              <Shield className="w-3.5 h-3.5" /> Sinergias do Esquadrão
            </span>
            <span className="text-xs font-mono font-bold text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/30">
              ⚡ Poder: {totalPlayerPower.toLocaleString('pt-BR')}
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5 my-2">
            {playerSynergies.length === 0 ? (
              <span className="text-xs text-slate-500 italic p-1">
                Posicione 2 ou mais heróis do mesmo elemento/classe para ativar bônus!
              </span>
            ) : (
              playerSynergies.map((syn) => (
                <div
                  key={syn.name}
                  className="flex items-center gap-1 bg-cyan-950/50 border border-cyan-500/30 px-2 py-1 rounded text-[11px] text-cyan-200"
                  title={syn.description}
                >
                  <Sparkles className="w-3 h-3 text-cyan-400" />
                  <span className="font-bold">{syn.name}</span>
                  <span className="text-[10px] bg-cyan-500/20 text-cyan-300 px-1 rounded font-mono">
                    Tier {syn.tier}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Battle Action Buttons */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 flex flex-col justify-between shadow-lg">
          <div className="flex items-center justify-between text-xs font-bold text-slate-300">
            <span>Ações de Batalha</span>
            <span className="text-emerald-400">Custo: 10 Energia</span>
          </div>

          {!inBattle ? (
            <div className="flex flex-col gap-2 my-1">
              <button
                onClick={handleStartBattle}
                className="w-full py-2.5 rounded-lg bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-black text-sm tracking-wide shadow-lg shadow-emerald-600/30 active:scale-98 transition-all flex items-center justify-center gap-2 border border-emerald-400/40"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>INICIAR BATALHA AUTOMÁTICA</span>
              </button>

              <button
                onClick={handleInstantSkipWithTicket}
                className="w-full py-1.5 rounded-lg bg-gradient-to-r from-purple-800 to-indigo-900 hover:from-purple-700 hover:to-indigo-800 text-purple-200 border border-purple-500/40 font-bold text-xs shadow-md transition-all flex items-center justify-center gap-1.5 group"
                title="Pule o combate e pegue o loot instantaneamente! Compre o tempo do adulto."
              >
                <FastForward className="w-3.5 h-3.5 text-purple-300 group-hover:scale-110" />
                <span>PULAR COM TICKET VIP (1 Ticket)</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 my-1">
              <button
                onClick={() => setBattleSpeed((s) => (s === 1 ? 2 : 1))}
                className="flex-1 py-2 bg-slate-800 border border-slate-700 hover:bg-slate-700 rounded-lg text-xs font-bold text-amber-300 transition-colors"
              >
                Velocidade: {battleSpeed}x
              </button>
              <button
                onClick={() => {
                  sound.playClick();
                  // Force conclude
                  if (combatState) {
                    const sim = simulateFullBattle(
                      combatState.units.filter((u) => u.side === 'player'),
                      combatState.units.filter((u) => u.side === 'enemy')
                    );
                    setBattleResult(sim.winner);
                  }
                }}
                className="flex-1 py-2 bg-rose-900/60 border border-rose-500/40 hover:bg-rose-800 rounded-lg text-xs font-bold text-rose-200 transition-colors"
              >
                Acelerar Fim
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Interactive 6x4 Tactical Battlefield */}
      <div className="relative w-full bg-slate-950/90 rounded-2xl border-2 border-slate-800 p-3 md:p-5 shadow-2xl overflow-hidden min-h-[380px] flex flex-col justify-between select-none">
        {/* Background tactical pitch lines */}
        <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:24px_24px]" />
        <div className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-dashed border-l border-dashed border-slate-600/60 z-0 pointer-events-none" />

        {/* Labels for sides */}
        <div className="flex justify-between items-center text-[11px] font-black uppercase tracking-widest text-slate-500 px-2 mb-2 z-10">
          <span className="text-cyan-400/90 flex items-center gap-1">
            🛡️ SEU ESQUADRÃO (CLIQUE PARA POSICIONAR)
          </span>
          <span className="text-rose-400/90 flex items-center gap-1">
            ⚔️ ESQUADRÃO INIMIGO (ARENA)
          </span>
        </div>

        {/* 6 Columns (0..2 Player, 3..5 Enemy) x 4 Rows (0..3) Grid */}
        <div className="grid grid-cols-6 grid-rows-4 gap-2 md:gap-3 flex-1 z-10 relative">
          {Array.from({ length: 4 }).map((_, rowIndex) =>
            Array.from({ length: 6 }).map((_, colIndex) => {
              const isPlayerSide = colIndex <= 2;

              // Find unit stationed here
              let unitHere: CombatUnit | undefined;

              if (inBattle && combatState) {
                unitHere = combatState.units.find(
                  (u) => Math.round(u.gridX) === colIndex && Math.round(u.gridY) === rowIndex && !u.isDead
                );
              } else {
                if (isPlayerSide) {
                  const slot = formation.find((s) => s.gridX === colIndex && s.gridY === rowIndex);
                  if (slot) {
                    unitHere = previewPlayerUnits.find((u) => u.heroId === slot.heroId);
                  }
                } else {
                  const enemySlot = currentOpponent.formation.find(
                    (s) => s.gridX === colIndex && s.gridY === rowIndex
                  );
                  if (enemySlot) {
                    unitHere = buildCombatUnit(
                      'enemy',
                      enemySlot.heroId,
                      enemySlot.level,
                      enemySlot.stars,
                      { x: enemySlot.gridX, y: enemySlot.gridY },
                      enemySlot.skinId,
                      profile.seasonNerfed
                    );
                  }
                }
              }

              const isSelected = selectedHeroForMove && unitHere && unitHere.heroId === selectedHeroForMove;

              return (
                <div
                  key={`${colIndex}-${rowIndex}`}
                  onClick={() => handleCellClick(colIndex, rowIndex)}
                  className={`relative rounded-xl border flex flex-col items-center justify-center p-1.5 transition-all duration-150 min-h-[64px] md:min-h-[78px] ${
                    isPlayerSide
                      ? isSelected
                        ? 'bg-cyan-500/20 border-cyan-400 ring-2 ring-cyan-400 shadow-lg shadow-cyan-500/40 scale-105'
                        : 'bg-slate-900/60 border-cyan-500/20 hover:border-cyan-400/50 cursor-pointer'
                      : 'bg-slate-900/40 border-rose-500/20'
                  }`}
                >
                  {unitHere ? (
                    <div className="w-full h-full flex flex-col items-center justify-center relative">
                      {/* Avatar with Glow and Armor Indication */}
                      <div className="relative">
                        <div
                          className="text-2xl md:text-3xl filter drop-shadow-md transition-transform"
                          style={{
                            transform: inBattle && unitHere.isCastingUltimate ? 'scale(1.3)' : 'none',
                          }}
                        >
                          {unitHere.avatarIcon}
                        </div>

                        {/* Stars indicator */}
                        <div className="absolute -top-1 -right-2 flex text-[9px] text-amber-300 drop-shadow">
                          {'★'.repeat(unitHere.stars)}
                        </div>

                        {/* P2W Skin Crown indicator */}
                        {unitHere.hasP2WSkinBonus && (
                          <div
                            className="absolute -top-2 -left-2 text-[10px] animate-pulse"
                            title="Skin Premium Equipada com Atributos Ocultos!"
                          >
                            👑
                          </div>
                        )}
                      </div>

                      {/* Name & Level */}
                      <span className="text-[10px] md:text-[11px] font-bold text-slate-200 truncate max-w-full leading-tight mt-0.5">
                        {unitHere.name.split(' ')[0]}
                      </span>

                      {/* HP & Mana Bars in Battle */}
                      {inBattle && (
                        <div className="w-full mt-1 flex flex-col gap-0.5">
                          {/* HP Bar */}
                          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden border border-slate-700/60">
                            <div
                              className={`h-full transition-all duration-150 ${
                                unitHere.side === 'player' ? 'bg-emerald-400' : 'bg-rose-500'
                              }`}
                              style={{
                                width: `${Math.max(0, Math.min(100, (unitHere.currentHp / unitHere.maxHp) * 100))}%`,
                              }}
                            />
                          </div>

                          {/* Mana Bar */}
                          <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-cyan-400 transition-all duration-100"
                              style={{
                                width: `${Math.max(0, Math.min(100, (unitHere.currentMana / unitHere.maxMana) * 100))}%`,
                              }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <span className="text-[10px] text-slate-700/60 font-mono">
                      {isPlayerSide ? 'Livre' : ''}
                    </span>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Floating Damage & P2W Popups */}
        {inBattle &&
          combatState &&
          combatState.popups.map((popup) => (
            <div
              key={popup.id}
              className={`absolute pointer-events-none font-black text-xs md:text-sm animate-pop z-30 drop-shadow-md select-none ${
                popup.type === 'p2w'
                  ? 'text-amber-300 font-extrabold scale-125 bg-amber-950/80 px-2 py-0.5 rounded border border-amber-400'
                  : popup.type === 'crit'
                  ? 'text-yellow-400 scale-125'
                  : popup.type === 'heal'
                  ? 'text-emerald-400'
                  : 'text-rose-400'
              }`}
              style={{
                left: `${popup.x}%`,
                top: `${popup.y}%`,
                transform: 'translate(-50%, -50%)',
              }}
            >
              {popup.value}
            </div>
          ))}

        {/* Tactical Hint Footer */}
        <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400 border-t border-slate-800/80 pt-2 z-10">
          <span>
            💡 <strong>Dica Tática:</strong> Coloque Colossos e Tanques na coluna 2 (linha de frente) e Atiradores na
            coluna 0.
          </span>
          {selectedHeroForMove && (
            <span className="text-cyan-300 font-bold animate-pulse">
              Clique em outro quadrado livre para mover!
            </span>
          )}
        </div>
      </div>

      {/* Battle Victory / Defeat Modal */}
      {battleResult && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border-2 border-indigo-500/40 rounded-2xl max-w-md w-full p-6 text-center shadow-2xl relative animate-pop">
            <div className="text-6xl mb-3">{battleResult === 'player' ? '🏆' : '💀'}</div>

            <h2
              className={`text-2xl font-black mb-1 ${
                battleResult === 'player'
                  ? 'bg-gradient-to-r from-amber-300 via-yellow-400 to-emerald-400 bg-clip-text text-transparent'
                  : 'text-rose-400'
              }`}
            >
              {battleResult === 'player' ? 'VITÓRIA GLORIOSA!' : 'DERROTA ESMAGADORA!'}
            </h2>

            <p className="text-xs text-slate-400 mb-4">
              {battleResult === 'player'
                ? 'Sua formação tática e cálculos de DPS superaram o oponente!'
                : 'O oponente tinha mais fragmentos de evolução e skins com atributos ocultos!'}
            </p>

            {/* Rewards or Satirical Advice */}
            {battleResult === 'player' ? (
              <div className="bg-slate-950/70 border border-emerald-500/30 rounded-xl p-3 mb-5 flex justify-around text-xs font-bold">
                <div className="flex items-center gap-1 text-amber-300">
                  <span>🪙</span>
                  <span>+1.200 Moedas</span>
                </div>
                <div className="flex items-center gap-1 text-cyan-300">
                  <span>🏆</span>
                  <span>+25 Troféus</span>
                </div>
                <div className="flex items-center gap-1 text-purple-300">
                  <span>🧩</span>
                  <span>+5 Fragmentos</span>
                </div>
              </div>
            ) : (
              <div className="bg-rose-950/40 border border-rose-500/30 rounded-xl p-3 mb-5 text-left text-xs">
                <span className="font-bold text-rose-300 block mb-1">
                  💡 Dica Oficial da Desenvolvedora:
                </span>
                <span className="text-slate-300 text-[11px] leading-relaxed block">
                  Você perdeu por falta de estatísticas puras! Desbloqueie 3★ com fragmentos ou compre a Skin Premium
                  com +15% de Dano Crítico na Loja para vencer na revanche sem precisar pensar!
                </span>
              </div>
            )}

            <button
              onClick={() => {
                sound.playClick();
                setInBattle(false);
                setBattleResult(null);
                setCombatState(null);
              }}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-extrabold text-sm shadow-lg shadow-indigo-600/30 transition-all"
            >
              CONTINUAR
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
