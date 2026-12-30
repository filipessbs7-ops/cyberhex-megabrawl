'use client';

import React, { useState } from 'react';
import { AllianceState, FactionId, ServerLogMessage } from '@/lib/cyberhex/types';
import { FACTIONS } from '@/lib/cyberhex/hexEngine';
import { sound } from '@/lib/megabrawl/sound';
import { Users, ShieldAlert, Skull, Send, Vote, Vault, Handshake, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface AllianceDiplomacyModalProps {
  isOpen: boolean;
  onClose: () => void;
  alliance: AllianceState;
  onBetrayNAP: (targetFaction: FactionId) => void;
  onVoteLeader: (candidateName: string) => void;
  onDonateVault: (amount: number) => void;
  onSendChatMessage: (text: string) => void;
  chatMessages: ServerLogMessage[];
}

export default function AllianceDiplomacyModal({
  isOpen,
  onClose,
  alliance,
  onBetrayNAP,
  onVoteLeader,
  onDonateVault,
  onSendChatMessage,
  chatMessages,
}: AllianceDiplomacyModalProps) {
  const [activeTab, setActiveTab] = useState<'diplomacy' | 'voting' | 'vault' | 'chat'>('diplomacy');
  const [chatInput, setChatInput] = useState('');

  if (!isOpen) return null;

  const handleExecuteBetrayal = (targetFaction: FactionId) => {
    sound.playDefeat();
    onBetrayNAP(targetFaction);
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    sound.playClick();
    onSendChatMessage(chatInput.trim());
    setChatInput('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-2xl rounded-2xl bg-slate-900 border border-purple-500/40 p-6 shadow-[0_0_50px_rgba(168,85,247,0.2)] text-slate-100 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/40">
              <Users className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
                {alliance.name}
                <span className="text-xs px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30 uppercase font-mono">
                  Diplomacia & Intrigas
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Líder Eleito: <span className="text-cyan-300 font-semibold">{alliance.leader}</span> // Rede política de clãs
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-2 rounded-lg">
            ✕
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 border-b border-slate-800 pt-3 pb-2 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('diplomacy')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'diplomacy'
                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Pactos & Traição 🗡️
          </button>
          <button
            onClick={() => setActiveTab('voting')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'voting'
                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Votação de Líder 🗳️
          </button>
          <button
            onClick={() => setActiveTab('vault')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'vault'
                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Cofre de Guerra 🏦
          </button>
          <button
            onClick={() => setActiveTab('chat')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'chat'
                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Chat da Aliança 💬
          </button>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto py-3 space-y-4">
          {/* TAB 1: DIPLOMACY & BETRAYAL */}
          {activeTab === 'diplomacy' && (
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-purple-950/20 border border-purple-500/30 text-xs text-purple-200">
                Alianças são formadas para cercar zonas ricas em recursos. Mas em um servidor de milhares de jogadores, a ambição sempre fala mais alto...
              </div>

              {/* Factions Treaty Status */}
              <div className="space-y-2">
                {(['solar', 'syndicate', 'void'] as FactionId[]).map((fId) => {
                  const fac = FACTIONS[fId];
                  const hasNAP = alliance.nonAggressionPacts.includes(fId);
                  const isAtWar = alliance.warDeclarations.includes(fId);

                  return (
                    <div
                      key={fId}
                      className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{fac.bannerIcon}</span>
                        <div>
                          <h4 className="text-sm font-bold text-white flex items-center gap-2">
                            {fac.name}
                            {hasNAP && (
                              <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                                Pacto de Não-Agressão (NAP)
                              </span>
                            )}
                            {isAtWar && (
                              <span className="text-[10px] px-2 py-0.5 rounded bg-rose-500/20 text-rose-400 border border-rose-500/30 animate-pulse">
                                Guerra Declarada
                              </span>
                            )}
                          </h4>
                          <p className="text-xs text-slate-400 mt-0.5">{fac.description}</p>
                        </div>
                      </div>

                      {/* Action buttons */}
                      <div>
                        {hasNAP ? (
                          <button
                            onClick={() => handleExecuteBetrayal(fId)}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/50 rounded-lg transition-all cursor-pointer"
                          >
                            <Skull className="w-3.5 h-3.5" />
                            Trair Pacto de Surpresa!
                          </button>
                        ) : (
                          <span className="text-xs font-mono text-slate-500">Inimigo Aberto</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: CLAN LEADER ELECTIONS */}
          {activeTab === 'voting' && (
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300">
                O líder do clã decide a distribuição de recursos do cofre e autoriza declarações de guerra. Membros ativos votam semanalmente no general de sua preferência.
              </div>

              <div className="space-y-2">
                {Object.entries(alliance.votes).map(([candidate, count]) => (
                  <div
                    key={candidate}
                    className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between"
                  >
                    <div>
                      <h4 className="text-sm font-bold text-white flex items-center gap-2">
                        {candidate}
                        {candidate === alliance.leader && (
                          <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-400">
                            Líder Atual
                          </span>
                        )}
                      </h4>
                      <span className="text-xs text-slate-400 font-mono">{count} votos recebidos</span>
                    </div>

                    <button
                      onClick={() => {
                        sound.playCoin();
                        onVoteLeader(candidate);
                      }}
                      className="flex items-center gap-1 px-3 py-1.5 text-xs font-bold bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 rounded-lg transition-all cursor-pointer"
                    >
                      <Vote className="w-3.5 h-3.5" />
                      Votar
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: SHARED VAULT */}
          {activeTab === 'vault' && (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-center">
                  <span className="text-[11px] text-slate-400 font-mono">Cripto da Aliança</span>
                  <div className="text-lg font-bold text-cyan-300 mt-1">{alliance.sharedVault.crypto}</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-center">
                  <span className="text-[11px] text-slate-400 font-mono">Titânio Armazenado</span>
                  <div className="text-lg font-bold text-slate-200 mt-1">{alliance.sharedVault.titanium}</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-center">
                  <span className="text-[11px] text-slate-400 font-mono">Células de Fusão</span>
                  <div className="text-lg font-bold text-amber-300 mt-1">{alliance.sharedVault.fusion}</div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-white">Doar Recursos para Construção de Fortalezas</h4>
                  <p className="text-[11px] text-slate-400">Ajude sua aliança a fortificar quarteirões de fronteira.</p>
                </div>
                <button
                  onClick={() => {
                    sound.playCoin();
                    onDonateVault(100);
                  }}
                  className="px-3 py-1.5 text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-lg cursor-pointer transition-all"
                >
                  Doar 100 Cripto
                </button>
              </div>
            </div>
          )}

          {/* TAB 4: ALLIANCE REALTIME CHAT */}
          {activeTab === 'chat' && (
            <div className="space-y-3 flex flex-col h-[280px]">
              <div className="flex-1 overflow-y-auto space-y-2 p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs">
                {chatMessages.map((msg) => (
                  <div key={msg.id} className="leading-snug">
                    <span className="text-slate-500 text-[10px]">[{msg.timestamp}] </span>
                    <span
                      style={{ color: FACTIONS[msg.faction]?.color || '#38bdf8' }}
                      className="font-bold"
                    >
                      {FACTIONS[msg.faction]?.tag || 'SISTEMA'}:{' '}
                    </span>
                    <span className="text-slate-200">{msg.text}</span>
                  </div>
                ))}
              </div>

              <form onSubmit={handleSendChat} className="flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Enviar mensagem tática para o clã..."
                  className="flex-1 rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-400 font-mono"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-slate-800 flex justify-end">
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
