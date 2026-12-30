'use client';

import React, { useState } from 'react';
import { HexTerritory } from '@/lib/cyberhex/types';
import { sound } from '@/lib/megabrawl/sound';
import { Sparkles, Crown, ShieldAlert, Flag, Bot, Megaphone, Check } from 'lucide-react';

interface VanityShopModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedHex: HexTerritory | null;
  neonCredits: number;
  onEquipCosmetic: (hexId: string, type: 'wall' | 'flag' | 'patrol', cosmeticName: string) => void;
  onBroadcastTaunt: (text: string) => void;
}

export default function VanityShopModal({
  isOpen,
  onClose,
  selectedHex,
  neonCredits,
  onEquipCosmetic,
  onBroadcastTaunt,
}: VanityShopModalProps) {
  const [activeCategory, setActiveCategory] = useState<'walls' | 'flags' | 'patrols' | 'taunts'>('walls');
  const [tauntMessage, setTauntMessage] = useState('A Cyber Vanguard agora governa este quadrante. Dobrem os joelhos!');

  if (!isOpen) return null;

  const cosmetics = {
    walls: [
      {
        id: 'wall-1',
        name: 'Muralha Holográfica Dragão Escarlate',
        price: 350,
        desc: 'Projeta um dragão de neon carmesim sobre o perímetro do hexágono para intimidar os rivais.',
        icon: '🐉',
        visualClass: 'border-rose-500 shadow-[0_0_20px_#f43f5e]',
      },
      {
        id: 'wall-2',
        name: 'Barreira Nanociano Protetora',
        price: 450,
        desc: 'Escudos hexagonais de pulso ciano de alto brilho visíveis a quilômetros de distância no mapa.',
        icon: '🛡️',
        visualClass: 'border-cyan-500 shadow-[0_0_20px_#06b6d4]',
      },
      {
        id: 'wall-3',
        name: 'Baluarte Solar Dourado de Ouro Real',
        price: 800,
        desc: 'Paredes espelhadas de liga dourada que refletem luz e demonstram riqueza incontestável.',
        icon: '☀️',
        visualClass: 'border-amber-400 shadow-[0_0_25px_#facc15]',
      },
    ],
    flags: [
      {
        id: 'flag-1',
        name: 'Bandeira Animada Gigante de Aliança',
        price: 250,
        desc: 'Holograma flutuante de 50 metros com o brasão animado da sua aliança tremulando ao vento.',
        icon: '🚩',
        visualClass: 'border-cyan-400',
      },
      {
        id: 'flag-2',
        name: 'Monólito de Glória Espectral',
        price: 500,
        desc: 'Coluna de luz ultravioleta que sobe até as nuvens com runas criptográficas de poder.',
        icon: '🔮',
        visualClass: 'border-purple-500',
      },
    ],
    patrols: [
      {
        id: 'patrol-1',
        name: 'Guarda de Honra Mecha Dourado',
        price: 400,
        desc: 'Androides patrulham as ruas do quarteirão com passos sincronizados e armas decorativas cromadas.',
        icon: '🤖',
        visualClass: 'border-amber-400',
      },
      {
        id: 'patrol-2',
        name: 'Esquadrão Cyber-Samurai Neon',
        price: 600,
        desc: 'Patrulheiros cibernéticos com capas holográficas e katanas de plasma patrulhando o setor.',
        icon: '⚔️',
        visualClass: 'border-emerald-400',
      },
    ],
  };

  const handleApplyCosmetic = (type: 'wall' | 'flag' | 'patrol', name: string) => {
    if (!selectedHex) return;
    sound.playCoin();
    onEquipCosmetic(selectedHex.id, type, name);
  };

  const handleSendBroadcast = () => {
    sound.playVictory();
    onBroadcastTaunt(tauntMessage);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-2xl rounded-2xl bg-slate-900 border border-amber-500/40 p-6 shadow-[0_0_50px_rgba(245,158,11,0.2)] text-slate-100 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/40">
              <Crown className="w-6 h-6 animate-bounce" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
                Loja de Ostentação Territorial
                <span className="text-xs px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30 uppercase font-mono">
                  Orgulho & Prestígio
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Personalize seus quarteirões com luxo intimidador. <span className="text-amber-300 font-semibold">Zero bônus de força.</span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="bg-slate-950 px-3 py-1.5 rounded-lg border border-amber-500/30 font-mono text-xs flex items-center gap-1.5 text-amber-300">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{neonCredits} Créditos Neon</span>
            </div>
            <button onClick={onClose} className="text-slate-400 hover:text-white p-2 rounded-lg">
              ✕
            </button>
          </div>
        </div>

        {/* Zero P2W Guarantee Note */}
        <div className="mt-3 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-2 text-xs text-emerald-300">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>
            <strong>Princípio de Justiça:</strong> O clã paga para o império parecer assustador e único na tela de todo o servidor, nunca para ter vantagens desleais de dano ou vida.
          </span>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 border-b border-slate-800 pt-3 pb-2 text-xs font-semibold">
          <button
            onClick={() => setActiveCategory('walls')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeCategory === 'walls'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Muralhas de Neon 🐉
          </button>
          <button
            onClick={() => setActiveCategory('flags')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeCategory === 'flags'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Bandeiras de Clã 🚩
          </button>
          <button
            onClick={() => setActiveCategory('patrols')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeCategory === 'patrols'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Skins de Patrulha 🤖
          </button>
          <button
            onClick={() => setActiveCategory('taunts')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeCategory === 'taunts'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Provocação Global 📢
          </button>
        </div>

        {/* Selected Hex Indicator */}
        <div className="text-xs text-slate-400 mt-2 font-mono">
          Quarteirão Ativo para Aplicação:{' '}
          <span className="text-cyan-300 font-bold">
            {selectedHex ? selectedHex.name : 'Nenhum selecionado (clique em um no mapa)'}
          </span>
        </div>

        {/* Items List */}
        <div className="flex-1 overflow-y-auto py-3 space-y-3">
          {activeCategory !== 'taunts' ? (
            cosmetics[activeCategory].map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-xl bg-slate-950 border border-slate-800 hover:border-amber-500/40 transition-all flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3">
                  <span className="text-3xl p-2 rounded-xl bg-slate-900 border border-slate-800">
                    {item.icon}
                  </span>
                  <div>
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      {item.name}
                    </h4>
                    <p className="text-xs text-slate-400 mt-0.5 leading-snug">{item.desc}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-xs font-mono text-amber-400 font-bold">
                    {item.price} Créditos
                  </div>
                  <button
                    onClick={() =>
                      handleApplyCosmetic(
                        activeCategory === 'walls' ? 'wall' : activeCategory === 'flags' ? 'flag' : 'patrol',
                        item.name
                      )
                    }
                    className="px-3 py-1.5 text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg shadow-md transition-all cursor-pointer"
                  >
                    Instalar no Mapa
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-4">
              <div className="flex items-center gap-2 text-rose-400 font-bold text-sm">
                <Megaphone className="w-5 h-5 animate-pulse" />
                <span>Transmissão Global de Provocação (Feed do Servidor)</span>
              </div>
              <p className="text-xs text-slate-300">
                Quando sua aliança expande o território, envie uma mensagem que ressoa na tela de todos os milhares de jogadores online no servidor!
              </p>
              <textarea
                value={tauntMessage}
                onChange={(e) => setTauntMessage(e.target.value)}
                rows={3}
                className="w-full rounded-lg bg-slate-900 border border-slate-700 p-3 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
              />
              <button
                onClick={handleSendBroadcast}
                className="w-full py-2.5 bg-gradient-to-r from-rose-500 to-amber-500 text-white font-bold text-xs rounded-xl shadow-lg hover:brightness-110 cursor-pointer"
              >
                Transmitir para Todo o Servidor (50 Créditos)
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            Concluir
          </button>
        </div>
      </div>
    </div>
  );
}
