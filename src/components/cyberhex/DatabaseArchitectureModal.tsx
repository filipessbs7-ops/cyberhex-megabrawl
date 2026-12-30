'use client';

import React, { useState } from 'react';
import { Database, Server, Cpu, Zap, Layers, GitBranch, Terminal, ShieldCheck } from 'lucide-react';

interface DatabaseArchitectureModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function DatabaseArchitectureModal({ isOpen, onClose }: DatabaseArchitectureModalProps) {
  const [activeTab, setActiveTab] = useState<'stack' | 'concurrency' | 'schema' | 'python'>('stack');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-3xl rounded-2xl bg-slate-900 border border-emerald-500/40 p-6 shadow-[0_0_60px_rgba(16,185,129,0.25)] text-slate-100 max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
              <Database className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
                Arquitetura de Dados em Tempo Real (Escala Massiva)
                <span className="text-xs px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 uppercase font-mono">
                  Python + Híbrido
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Solução para concorrência de 10.000+ jogadores simultâneos disputando os mesmos hexágonos.
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-2 rounded-lg">
            ✕
          </button>
        </div>

        {/* Tab Buttons */}
        <div className="flex items-center gap-2 border-b border-slate-800 pt-3 pb-2 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('stack')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'stack'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            A Tríade de Bancos 🏛️
          </button>
          <button
            onClick={() => setActiveTab('concurrency')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'concurrency'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Concorrência Sem Split-Brain ⚡
          </button>
          <button
            onClick={() => setActiveTab('schema')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'schema'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Indexação Hexagonal PostGIS 🗺️
          </button>
          <button
            onClick={() => setActiveTab('python')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'python'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Backend Python Assíncrono 🐍
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto py-3 space-y-3 font-sans">
          {/* TAB 1: THE DATABASE TRIAD */}
          {activeTab === 'stack' && (
            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="flex items-center gap-2 text-red-400 font-bold">
                  <Zap className="w-4 h-4" />
                  <span>1. Camada em Memória / Real-Time Ticks: REDIS (ou KeyDB / Dragonfly)</span>
                </div>
                <p className="text-slate-300 leading-relaxed">
                  Para o combate e pintura do mapa segundo a segundo, <strong>nenhum banco relacional tradicional aguenta 50.000 requisições simultâneas por segundo sem travar em disk I/O</strong>. O Redis guarda o estado quente dos hexágonos em Hashes em memória (<code className="text-cyan-300 font-mono">HSET hex:q:r faction vanguard</code>) e roda <strong>Scripts Lua atômicos</strong> para travar a captura de território instantaneamente, disparando eventos via <strong>Redis Pub/Sub & WebSockets</strong> para pintar a tela dos jogadores.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="flex items-center gap-2 text-blue-400 font-bold">
                  <Database className="w-4 h-4" />
                  <span>2. Fonte da Verdade Relacional & Espacial: POSTGRESQL + POSTGIS (ou Uber H3)</span>
                </div>
                <p className="text-slate-300 leading-relaxed">
                  Garante a consistência ACID para membros de alianças, integridade de transações financeiras dos cosméticos, eleição de líderes e histórico topológico. Com a biblioteca <strong>H3 (Hexagonal Hierarchical Spatial Index)</strong> integrada ao Postgres, consultas de vizinhança territorial (<code className="text-cyan-300 font-mono">h3_grid_disk</code>) e cálculo de fronteiras de aliança rodam com índices GiST em milissegundos.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="flex items-center gap-2 text-amber-400 font-bold">
                  <Layers className="w-4 h-4" />
                  <span>3. Big Data e Telemetria de Guerra: CLICKHOUSE</span>
                </div>
                <p className="text-slate-300 leading-relaxed">
                  É a arma secreta que viabiliza o <strong>Passe de Comandante e os dashboards dos Generais de Clã</strong>. O ClickHouse é um banco colunar OLAP que ingere milhões de logs de baixas e combates por minuto sem pestanejar, calculando agregações analíticas instantâneas (ex: <i>"Qual a taxa de sobrevivência de infantaria atacando a montanha nas últimas 6 horas?"</i>).
                </p>
              </div>
            </div>
          )}

          {/* TAB 2: CONCURRENCY & LOCKS */}
          {activeTab === 'concurrency' && (
            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <h4 className="font-bold text-amber-300 mb-1 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" />
                  O Problema do Ataque Simultâneo (Race Condition no Hexágono)
                </h4>
                <p className="text-slate-300 leading-relaxed">
                  Quando 10 clãs atacam o mesmo hexágono central no mesmo milissegundo, como evitar que dois clãs vençam ao mesmo tempo e o mapa fique corrompido?
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 font-mono text-[11px] space-y-2">
                <span className="text-cyan-300 font-bold">// Script Lua Atômico executado diretamente dentro do Redis:</span>
                <pre className="text-slate-300 overflow-x-auto p-2 bg-slate-900 rounded border border-slate-800">
{`-- atomic_claim_territory.lua
local hex_key = KEYS[1]
local attacker_clan = ARGV[1]
local battle_power = tonumber(ARGV[2])

local current_owner = redis.call('HGET', hex_key, 'owner')
local garrison = tonumber(redis.call('HGET', hex_key, 'garrison') or '0')

if garrison <= 0 or current_owner == attacker_clan then
  -- Território vazio ou já conquistado: transfere posse atomicamente
  redis.call('HSET', hex_key, 'owner', attacker_clan)
  redis.call('PUBLISH', 'server:map_updates', cjson.encode({hex=hex_key, owner=attacker_clan}))
  return 1
else
  -- Combate em andamento com lock de atrito
  return 0
end`}
                </pre>
              </div>

              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300">
                Como o script Lua roda de forma <strong>mono-thread atômica no engine do Redis</strong>, é impossível haver colisão de escrita ou <i>split-brain</i> de facções!
              </div>
            </div>
          )}

          {/* TAB 3: SCHEMA & POSTGIS */}
          {activeTab === 'schema' && (
            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-[11px] space-y-2">
                <span className="text-cyan-300 font-bold">// Estrutura de Tabelas Otimizada no PostgreSQL (Drizzle / SQLAlchemy):</span>
                <pre className="text-slate-300 overflow-x-auto p-2 bg-slate-900 rounded border border-slate-800">
{`-- Tabela de Territórios com Coordenadas Axiais H3
CREATE TABLE territories (
  h3_index BIGINT PRIMARY KEY,     -- Identificador espacial hexagonal H3
  q INT NOT NULL,                  -- Coordenada axial Q
  r INT NOT NULL,                  -- Coordenada axial R
  terrain_type VARCHAR(32) NOT NULL, -- 'mountain', 'urban', 'data_plain'
  defence_bonus INT DEFAULT 10,    -- 45% na montanha!
  faction_id VARCHAR(32) NOT NULL, -- Faction dona
  vanity_wall VARCHAR(64),         -- 'Barreira Dragão Escarlate'
  vanity_flag VARCHAR(64),         -- Holograma animado de clã
  last_captured_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índice Espacial para Consultas Rápidas de Adjacência de Fronteira
CREATE INDEX idx_territories_coords ON territories (q, r);
CREATE INDEX idx_territories_faction ON territories (faction_id);`}
                </pre>
              </div>
            </div>
          )}

          {/* TAB 4: PYTHON ASYNC ENGINE */}
          {activeTab === 'python' && (
            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-[11px] space-y-2">
                <span className="text-emerald-300 font-bold flex items-center gap-1.5">
                  <Terminal className="w-4 h-4" />
                  // Backend Python em FastAPI + AsyncIO + WebSockets:
                </span>
                <pre className="text-slate-300 overflow-x-auto p-2 bg-slate-900 rounded border border-slate-800">
{`from fastapi import FastAPI, WebSocket
import asyncio
import redis.asyncio as aioredis

app = FastAPI(title="CyberHex MMO Backend")
redis_client = aioredis.from_url("redis://localhost:6379")

# Tick contínuo de 1 segundo para recursos territoriais
async def game_tick_loop():
    while True:
        # Calcula produção passiva de recursos de todos os quarteirões
        await process_territory_production(redis_client)
        await asyncio.sleep(1.0)

@app.on_event("startup")
async def startup_event():
    asyncio.create_task(game_tick_loop())

@app.websocket("/ws/map-stream")
async def map_stream_endpoint(websocket: WebSocket):
    await websocket.accept()
    pubsub = redis_client.pubsub()
    await pubsub.subscribe("server:map_updates")
    try:
        async for message in pubsub.listen():
            if message["type"] == "message":
                # Transmite quarteirão pintado instantaneamente para o cliente
                await websocket.send_text(message["data"].decode("utf-8"))
    except Exception:
        await pubsub.unsubscribe("server:map_updates")`}
                </pre>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            Fechar Arquitetura
          </button>
        </div>
      </div>
    </div>
  );
}
