'use client';

import React, { useState, useEffect } from 'react';
import {
  HexTerritory,
  FactionId,
  PlayerCommander,
  AllianceState,
  ServerLogMessage,
} from '@/lib/cyberhex/types';
import {
  FACTIONS,
  generateInitialHexMap,
  createInitialPlayer,
  createInitialAlliance,
  getInitialLogs,
  areHexNeighbors,
} from '@/lib/cyberhex/hexEngine';
import { sound } from '@/lib/megabrawl/sound';

import HexGridMap from './HexGridMap';
import CombatModal from './CombatModal';
import VanityShopModal from './VanityShopModal';
import CommanderPassModal from './CommanderPassModal';
import WarAnalyticsModal from './WarAnalyticsModal';
import AllianceDiplomacyModal from './AllianceDiplomacyModal';
import DatabaseArchitectureModal from './DatabaseArchitectureModal';

import {
  Shield,
  Zap,
  Crown,
  BarChart3,
  Users,
  Database,
  Hammer,
  Clock,
  Flame,
  Swords,
  Layers,
  Sparkles,
  Mountain,
  AlertTriangle,
  Volume2,
  VolumeX,
} from 'lucide-react';

export default function CyberHexApp() {
  const [territories, setTerritories] = useState<Record<string, HexTerritory>>(() => generateInitialHexMap());
  const [player, setPlayer] = useState<PlayerCommander>(() => createInitialPlayer());
  const [alliance, setAlliance] = useState<AllianceState>(() => createInitialAlliance());
  const [logs, setLogs] = useState<ServerLogMessage[]>(() => getInitialLogs());

  const [selectedHexId, setSelectedHexId] = useState<string | null>('hex_-1_0');
  const [recentlyCapturedId, setRecentlyCapturedId] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(false);

  // Modals
  const [modalOpen, setModalOpen] = useState({
    combat: false,
    vanity: false,
    pass: false,
    analytics: false,
    diplomacy: false,
    database: false,
  });

  const selectedHex = selectedHexId ? territories[selectedHexId] : null;

  // Realtime simulation tick: passive resource gain & building queue progression
  useEffect(() => {
    const timer = setInterval(() => {
      setPlayer((prev) => {
        // Calculate production from owned hexes
        let addCrypto = 0;
        let addTitanium = 0;
        let addFusion = 0;

        Object.values(territories).forEach((h) => {
          if (h.faction === prev.faction) {
            addCrypto += Math.floor(h.resourceProduction.crypto / 10);
            addTitanium += Math.floor(h.resourceProduction.titanium / 10);
            addFusion += Math.floor(h.resourceProduction.fusion / 10);
          }
        });

        // Advance build queue
        const now = Date.now();
        const updatedQueue = prev.buildQueue.filter((item) => item.completesAt > now);

        return {
          ...prev,
          resources: {
            ...prev.resources,
            crypto: prev.resources.crypto + addCrypto,
            titanium: prev.resources.titanium + addTitanium,
            fusion: prev.resources.fusion + addFusion,
          },
          buildQueue: updatedQueue,
        };
      });
    }, 4000);

    return () => clearInterval(timer);
  }, [territories]);

  // Audio mute toggle
  const toggleAudio = () => {
    const muted = sound.toggleMute();
    setIsMuted(muted);
  };

  // Territory capture handler
  const handleConquestSuccess = (hexId: string, conquerorFaction: FactionId) => {
    setTerritories((prev) => {
      const target = prev[hexId];
      if (!target) return prev;

      return {
        ...prev,
        [hexId]: {
          ...target,
          faction: conquerorFaction,
          capturedAt: Date.now(),
          underAttack: false,
          garrison: {
            shockInfantry: 20,
            mechScouts: 10,
            pulseArtillery: 5,
          },
        },
      };
    });

    setRecentlyCapturedId(hexId);
    setTimeout(() => setRecentlyCapturedId(null), 3000);

    // Push server log
    const nowStr = new Date().toLocaleTimeString('pt-BR');
    const conquerorInfo = FACTIONS[conquerorFaction];
    const newLog: ServerLogMessage = {
      id: `log-${Date.now()}`,
      timestamp: nowStr,
      type: 'conquest',
      faction: conquerorFaction,
      text: `${conquerorInfo.name} conquistou e pintou com sucesso o setor ${territories[hexId]?.name || hexId}!`,
    };

    setLogs((prev) => [newLog, ...prev.slice(0, 15)]);
  };

  // Build building on hex
  const handleStartBuilding = (buildingType: 'turret' | 'radar' | 'crypto_rig') => {
    if (!selectedHex) return;
    const maxSlots = player.isCommanderPassActive ? 3 : 1;

    if (player.buildQueue.length >= maxSlots) {
      sound.playDefeat();
      alert(
        player.isCommanderPassActive
          ? 'Fila de construções cheia (limite de 3 atingido)!'
          : 'Limite de 1 construção na fila para jogadores gratuitos! Ative o Passe de Comandante para até 3 construções simultâneas.'
      );
      return;
    }

    sound.playCoin();
    const duration = 12; // 12 seconds for interactive demonstration
    const completesAt = Date.now() + duration * 1000;

    setPlayer((prev) => ({
      ...prev,
      buildQueue: [
        ...prev.buildQueue,
        {
          hexId: selectedHex.id,
          buildingType,
          completesAt,
          durationSeconds: duration,
        },
      ],
    }));

    // Instantly set building on hex
    setTerritories((prev) => ({
      ...prev,
      [selectedHex.id]: {
        ...prev[selectedHex.id],
        building: {
          type: buildingType,
          level: (prev[selectedHex.id].building?.level || 0) + 1,
          name:
            buildingType === 'turret'
              ? 'Canhão Laser de Defesa'
              : buildingType === 'radar'
              ? 'Antena de Reconhecimento'
              : 'Plataforma de Mineração',
        },
      },
    }));
  };

  // Equip vanity cosmetics
  const handleEquipCosmetic = (hexId: string, type: 'wall' | 'flag' | 'patrol', name: string) => {
    setTerritories((prev) => {
      const hex = prev[hexId];
      if (!hex) return prev;
      return {
        ...prev,
        [hexId]: {
          ...hex,
          vanityWall: type === 'wall' ? name : hex.vanityWall,
          vanityFlag: type === 'flag' ? name : hex.vanityFlag,
          patrolSkin: type === 'patrol' ? name : hex.patrolSkin,
        },
      };
    });

    const nowStr = new Date().toLocaleTimeString('pt-BR');
    setLogs((prev) => [
      {
        id: `vanity-${Date.now()}`,
        timestamp: nowStr,
        type: 'taunt',
        faction: player.faction,
        text: `OSTENTAÇÃO: A aliança ${FACTIONS[player.faction].name} equipou ${name} no setor ${territories[hexId]?.name}!`,
      },
      ...prev,
    ]);
  };

  // Broadcast taunt
  const handleBroadcastTaunt = (msg: string) => {
    const nowStr = new Date().toLocaleTimeString('pt-BR');
    setLogs((prev) => [
      {
        id: `taunt-${Date.now()}`,
        timestamp: nowStr,
        type: 'taunt',
        faction: player.faction,
        text: `📢 TRANSMISSÃO GLOBAL: "${msg}"`,
      },
      ...prev,
    ]);
  };

  // Toggle commander pass
  const handleToggleCommanderPass = () => {
    setPlayer((prev) => ({
      ...prev,
      isCommanderPassActive: !prev.isCommanderPassActive,
      maxQueueSlots: !prev.isCommanderPassActive ? 3 : 1,
    }));
  };

  // Diplomacy Betrayal
  const handleBetrayNAP = (targetFaction: FactionId) => {
    setAlliance((prev) => ({
      ...prev,
      nonAggressionPacts: prev.nonAggressionPacts.filter((f) => f !== targetFaction),
      warDeclarations: [...prev.warDeclarations, targetFaction],
    }));

    // Forcefully capture one neighboring border hex of that faction as a betrayal surprise attack!
    const targetHexes = Object.values(territories).filter((h) => h.faction === targetFaction);
    if (targetHexes.length > 0) {
      const victimHex = targetHexes[0];
      handleConquestSuccess(victimHex.id, player.faction);
    }

    const nowStr = new Date().toLocaleTimeString('pt-BR');
    setLogs((prev) => [
      {
        id: `betrayal-${Date.now()}`,
        timestamp: nowStr,
        type: 'betrayal',
        faction: player.faction,
        text: `🚨 TRAIÇÃO DIPLOMÁTICA! A aliança quebrou o Pacto de Não-Agressão com ${FACTIONS[targetFaction].name} e capturou suas fronteiras!`,
      },
      ...prev,
    ]);
  };

  // Vote clan leader
  const handleVoteLeader = (candidate: string) => {
    setAlliance((prev) => ({
      ...prev,
      votes: {
        ...prev.votes,
        [candidate]: (prev.votes[candidate] || 0) + 1,
      },
      leader: candidate,
    }));
  };

  // Donate to alliance vault
  const handleDonateVault = (amount: number) => {
    setPlayer((prev) => ({
      ...prev,
      resources: { ...prev.resources, crypto: Math.max(0, prev.resources.crypto - amount) },
    }));
    setAlliance((prev) => ({
      ...prev,
      sharedVault: { ...prev.sharedVault, crypto: prev.sharedVault.crypto + amount },
    }));
  };

  // Send clan chat
  const handleSendChatMessage = (text: string) => {
    const nowStr = new Date().toLocaleTimeString('pt-BR');
    setLogs((prev) => [
      {
        id: `chat-${Date.now()}`,
        timestamp: nowStr,
        type: 'battle',
        faction: player.faction,
        text: `[Chat Aliança] ${player.name}: ${text}`,
      },
      ...prev,
    ]);
  };

  const isHexOwnedByPlayer = selectedHex && selectedHex.faction === player.faction;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500/30">
      {/* Top Cyberpunk Game Navigation Bar */}
      <header className="sticky top-0 z-40 bg-slate-900/90 backdrop-blur-md border-b border-cyan-500/30 px-4 py-2.5 shadow-[0_4px_30px_rgba(0,0,0,0.5)]">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          {/* Logo & Faction Identity */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-600 to-blue-500 flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.5)] border border-cyan-400">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-black tracking-tight text-white uppercase font-mono">
                  CYBER-HEX: WARLORDS
                </h1>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-mono font-bold">
                  v2.0 MMO
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Sua Facção: <span className="text-cyan-400 font-bold">Cyber Vanguard [VNG]</span> // Zero P2W
              </p>
            </div>
          </div>

          {/* Commander Resources Ticker */}
          <div className="flex items-center gap-2 sm:gap-3 bg-slate-950/80 px-3 py-1.5 rounded-xl border border-slate-800 text-xs font-mono">
            <div className="flex items-center gap-1.5" title="Criptocristais de Mineração">
              <Zap className="w-3.5 h-3.5 text-cyan-400" />
              <span className="font-bold text-slate-200">{player.resources.crypto}</span>
            </div>
            <div className="w-px h-3.5 bg-slate-800" />
            <div className="flex items-center gap-1.5" title="Aço Titânio">
              <Shield className="w-3.5 h-3.5 text-slate-300" />
              <span className="font-bold text-slate-200">{player.resources.titanium}</span>
            </div>
            <div className="w-px h-3.5 bg-slate-800" />
            <div className="flex items-center gap-1.5" title="Células de Fusão">
              <Flame className="w-3.5 h-3.5 text-amber-400" />
              <span className="font-bold text-slate-200">{player.resources.fusion}</span>
            </div>
            <div className="w-px h-3.5 bg-slate-800" />
            <div className="flex items-center gap-1.5 text-amber-300" title="Créditos Neon (Apenas Cosméticos)">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span className="font-bold">{player.resources.neonCredits}</span>
            </div>
          </div>

          {/* Action Modals Navigation Buttons */}
          <div className="flex items-center gap-1.5">
            {/* Audio Toggle */}
            <button
              onClick={toggleAudio}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
              title={isMuted ? 'Ativar Efeitos Sonoros' : 'Mutar Som'}
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
            </button>

            {/* Vanity Shop */}
            <button
              onClick={() => {
                sound.playClick();
                setModalOpen((m) => ({ ...m, vanity: true }));
              }}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-bold transition-all cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Ostentação</span>
            </button>

            {/* Commander Pass */}
            <button
              onClick={() => {
                sound.playClick();
                setModalOpen((m) => ({ ...m, pass: true }));
              }}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                player.isCommanderPassActive
                  ? 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/50 shadow-[0_0_15px_rgba(234,179,8,0.2)]'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
              }`}
            >
              <Crown className="w-3.5 h-3.5" />
              <span>{player.isCommanderPassActive ? 'Passe Ativo ⚡' : 'Passe Comandante'}</span>
            </button>

            {/* Alliance & Diplomacy */}
            <button
              onClick={() => {
                sound.playClick();
                setModalOpen((m) => ({ ...m, diplomacy: true }));
              }}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/40 text-xs font-bold transition-all cursor-pointer"
            >
              <Users className="w-3.5 h-3.5" />
              <span>Aliança & Traição</span>
            </button>

            {/* War Analytics (Unlocked for Pass or Generals) */}
            <button
              onClick={() => {
                sound.playClick();
                setModalOpen((m) => ({ ...m, analytics: true }));
              }}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 text-xs font-bold transition-all cursor-pointer"
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Analytics</span>
            </button>

            {/* Architecture Explanation */}
            <button
              onClick={() => {
                sound.playClick();
                setModalOpen((m) => ({ ...m, database: true }));
              }}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-xs font-bold transition-all cursor-pointer"
            >
              <Database className="w-3.5 h-3.5" />
              <span>Arquitetura de Dados</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Warzone Grid & Tactical Command Split */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column: Realtime Hex Map (Satisfação de Colorir o Servidor) */}
        <section className="lg:col-span-8 flex flex-col gap-4">
          <HexGridMap
            territories={territories}
            selectedHexId={selectedHexId}
            onSelectHex={(hex) => {
              sound.playClick();
              setSelectedHexId(hex.id);
            }}
            playerFaction={player.faction}
            recentlyCapturedId={recentlyCapturedId}
          />

          {/* Server Global War Broadcast Feed */}
          <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-4 shadow-lg">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800 text-xs">
              <span className="font-bold text-slate-300 flex items-center gap-2">
                <Flame className="w-4 h-4 text-rose-400" />
                Feed Global de Conquistas e Traições em Tempo Real
              </span>
              <span className="text-[10px] font-mono text-cyan-400">10.482 jogadores online</span>
            </div>

            <div className="mt-3 space-y-2 max-h-36 overflow-y-auto font-mono text-xs pr-1">
              {logs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-start gap-2 p-2 rounded-lg bg-slate-950/60 border border-slate-800/80 leading-snug"
                >
                  <span className="text-[10px] text-slate-500 shrink-0 mt-0.5">[{log.timestamp}]</span>
                  <span
                    style={{ color: FACTIONS[log.faction]?.color || '#ffffff' }}
                    className="font-bold shrink-0"
                  >
                    [{FACTIONS[log.faction]?.tag || 'SERVER'}]:
                  </span>
                  <span className="text-slate-300 text-[11px]">{log.text}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Right Column: Selected District Intel & Actions */}
        <aside className="lg:col-span-4 flex flex-col gap-4">
          {/* District Inspector Panel */}
          {selectedHex ? (
            <div className="rounded-2xl bg-slate-900/90 border border-cyan-500/30 p-5 shadow-xl space-y-4">
              {/* Header */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-400">
                    SETOR DE COORDENADAS ({selectedHex.q}, {selectedHex.r})
                  </span>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    {selectedHex.name}
                  </h3>
                </div>
                <div
                  className="px-2.5 py-1 rounded-lg text-xs font-bold border"
                  style={{
                    backgroundColor: `${FACTIONS[selectedHex.faction].color}20`,
                    borderColor: FACTIONS[selectedHex.faction].borderColor,
                    color: FACTIONS[selectedHex.faction].color,
                  }}
                >
                  {FACTIONS[selectedHex.faction].name}
                </div>
              </div>

              {/* Terrain Bonus & Golden Rule Badge */}
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Tipo de Terreno:</span>
                  <span className="font-bold text-amber-300 uppercase font-mono flex items-center gap-1">
                    {selectedHex.terrain === 'mountain' && <Mountain className="w-3.5 h-3.5" />}
                    {selectedHex.terrain.toUpperCase()}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Bônus de Defesa:</span>
                  <span className="font-bold text-emerald-400 font-mono">
                    +{selectedHex.defenceBonus}% Defesa Tática
                  </span>
                </div>

                {selectedHex.terrain === 'mountain' && (
                  <div className="p-2 rounded bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-300 leading-tight">
                    ⛰️ <strong>Fortaleza Natural:</strong> Tropas posicionadas aqui anulam frotas de choque desordenadas. A base da igualdade Zero P2W!
                  </div>
                )}
              </div>

              {/* Garrison & Production */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                  <span className="text-slate-400 font-mono text-[10px]">Guarnição Defensiva</span>
                  <div className="font-bold text-white text-sm">
                    {selectedHex.garrison.shockInfantry +
                      selectedHex.garrison.mechScouts +
                      selectedHex.garrison.pulseArtillery}{' '}
                    Unidades
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono">
                    Inf:{selectedHex.garrison.shockInfantry} | Bat:{selectedHex.garrison.mechScouts} | Art:
                    {selectedHex.garrison.pulseArtillery}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                  <span className="text-slate-400 font-mono text-[10px]">Produção / Minuto</span>
                  <div className="font-bold text-cyan-300 text-sm">
                    +{selectedHex.resourceProduction.crypto} Cripto
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono">
                    +{selectedHex.resourceProduction.titanium} Titânio | +{selectedHex.resourceProduction.fusion} Fusão
                  </div>
                </div>
              </div>

              {/* Active Vanity Cosmetics on this Hex */}
              {(selectedHex.vanityWall || selectedHex.vanityFlag) && (
                <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs space-y-1">
                  <span className="font-bold text-amber-300 text-[11px] uppercase flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> Ostentação Ativa no Quarteirão:
                  </span>
                  {selectedHex.vanityWall && (
                    <div className="text-slate-200 text-[11px]">• Muralha: {selectedHex.vanityWall}</div>
                  )}
                  {selectedHex.vanityFlag && (
                    <div className="text-slate-200 text-[11px]">• Bandeira: {selectedHex.vanityFlag}</div>
                  )}
                </div>
              )}

              {/* Action Buttons */}
              <div className="space-y-2 pt-2">
                {!isHexOwnedByPlayer ? (
                  <button
                    onClick={() => {
                      sound.playClick();
                      setModalOpen((m) => ({ ...m, combat: true }));
                    }}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-rose-600 to-red-500 hover:from-rose-500 hover:to-red-400 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(244,63,94,0.4)] cursor-pointer transition-all"
                  >
                    <Swords className="w-4 h-4" />
                    Atacar & Pintar Quarteirão
                  </button>
                ) : (
                  <div className="space-y-2">
                    <div className="text-xs font-bold text-slate-400 uppercase tracking-wide">
                      Ações de Soberania (Seu Território):
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => handleStartBuilding('turret')}
                        className="p-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                      >
                        <Hammer className="w-3.5 h-3.5 text-cyan-400" />
                        Erguer Canhão
                      </button>
                      <button
                        onClick={() => handleStartBuilding('crypto_rig')}
                        className="p-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                      >
                        <Zap className="w-3.5 h-3.5 text-amber-400" />
                        Mina de Cripto
                      </button>
                    </div>

                    <button
                      onClick={() => {
                        sound.playClick();
                        setModalOpen((m) => ({ ...m, vanity: true }));
                      }}
                      className="w-full py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Instalar Muralha / Bandeira de Ostentação
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-slate-900/60 border border-slate-800 p-8 text-center text-slate-500 text-xs">
              Selecione um quarteirão no mapa para inspecionar.
            </div>
          )}

          {/* Construction Queue (Passe de Comandante Showcase) */}
          <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-300 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-cyan-400" />
                Fila de Construção ({player.buildQueue.length}/{player.maxQueueSlots} Slots)
              </span>
              {!player.isCommanderPassActive && (
                <button
                  onClick={() => setModalOpen((m) => ({ ...m, pass: true }))}
                  className="text-[10px] text-yellow-400 hover:underline font-mono"
                >
                  Liberar 3 Slots +
                </button>
              )}
            </div>

            {/* Queue Slots */}
            <div className="space-y-2">
              {Array.from({ length: player.maxQueueSlots }).map((_, idx) => {
                const item = player.buildQueue[idx];
                return (
                  <div
                    key={idx}
                    className={`p-2.5 rounded-xl border text-xs font-mono flex items-center justify-between ${
                      item
                        ? 'bg-cyan-950/30 border-cyan-500/40 text-cyan-300'
                        : 'bg-slate-950 border-slate-800/80 text-slate-500'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] w-4 text-slate-500">#{idx + 1}</span>
                      {item ? (
                        <div>
                          <span className="font-bold text-white capitalize">{item.buildingType}</span>
                          <span className="text-[10px] text-slate-400 ml-2">({item.hexId})</span>
                        </div>
                      ) : (
                        <span>Slot Livre</span>
                      )}
                    </div>
                    {item && (
                      <span className="text-[10px] bg-cyan-500/20 px-2 py-0.5 rounded border border-cyan-500/40 animate-pulse">
                        Em montagem...
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </aside>
      </main>

      {/* Modals Suite */}
      <CombatModal
        isOpen={modalOpen.combat}
        onClose={() => setModalOpen((m) => ({ ...m, combat: false }))}
        targetHex={selectedHex}
        playerFaction={player.faction}
        onConquestSuccess={handleConquestSuccess}
      />

      <VanityShopModal
        isOpen={modalOpen.vanity}
        onClose={() => setModalOpen((m) => ({ ...m, vanity: false }))}
        selectedHex={selectedHex}
        neonCredits={player.resources.neonCredits}
        onEquipCosmetic={handleEquipCosmetic}
        onBroadcastTaunt={handleBroadcastTaunt}
      />

      <CommanderPassModal
        isOpen={modalOpen.pass}
        onClose={() => setModalOpen((m) => ({ ...m, pass: false }))}
        player={player}
        onToggleCommanderPass={handleToggleCommanderPass}
        onOpenAnalytics={() => setModalOpen((m) => ({ ...m, analytics: true }))}
      />

      <WarAnalyticsModal
        isOpen={modalOpen.analytics}
        onClose={() => setModalOpen((m) => ({ ...m, analytics: false }))}
        territories={territories}
        playerFaction={player.faction}
      />

      <AllianceDiplomacyModal
        isOpen={modalOpen.diplomacy}
        onClose={() => setModalOpen((m) => ({ ...m, diplomacy: false }))}
        alliance={alliance}
        onBetrayNAP={handleBetrayNAP}
        onVoteLeader={handleVoteLeader}
        onDonateVault={handleDonateVault}
        onSendChatMessage={handleSendChatMessage}
        chatMessages={logs.filter((l) => l.type === 'battle' || l.type === 'betrayal')}
      />

      <DatabaseArchitectureModal
        isOpen={modalOpen.database}
        onClose={() => setModalOpen((m) => ({ ...m, database: false }))}
      />
    </div>
  );
}
