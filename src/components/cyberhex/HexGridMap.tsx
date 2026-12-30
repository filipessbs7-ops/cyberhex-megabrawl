'use client';

import React, { useMemo } from 'react';
import { HexTerritory, FactionId } from '@/lib/cyberhex/types';
import { FACTIONS } from '@/lib/cyberhex/hexEngine';
import { Shield, Zap, Mountain, Building2, Flame, Flag, Crosshair } from 'lucide-react';

interface HexGridMapProps {
  territories: Record<string, HexTerritory>;
  selectedHexId: string | null;
  onSelectHex: (hex: HexTerritory) => void;
  playerFaction: FactionId;
  recentlyCapturedId?: string | null;
}

export default function HexGridMap({
  territories,
  selectedHexId,
  onSelectHex,
  playerFaction,
  recentlyCapturedId,
}: HexGridMapProps) {
  // Hexagon geometry parameters
  const HEX_SIZE = 48; // radius of hexagon in px
  const WIDTH = 920;
  const HEIGHT = 680;
  const CENTER_X = WIDTH / 2;
  const CENTER_Y = HEIGHT / 2;

  // Axial (q, r) to pixel (x, y)
  // Pointy topped hex:
  // x = size * sqrt(3) * (q + r / 2)
  // y = size * 3/2 * r
  const getHexPixelPos = (q: number, r: number) => {
    const x = CENTER_X + HEX_SIZE * Math.sqrt(3) * (q + r / 2);
    const y = CENTER_Y + HEX_SIZE * (3 / 2) * r;
    return { x, y };
  };

  // Generate SVG polygon points for a regular pointy-topped hexagon
  const hexPoints = useMemo(() => {
    const points: string[] = [];
    for (let i = 0; i < 6; i++) {
      const angleDeg = 60 * i - 30;
      const angleRad = (Math.PI / 180) * angleDeg;
      const px = HEX_SIZE * Math.cos(angleRad);
      const py = HEX_SIZE * Math.sin(angleRad);
      points.push(`${px},${py}`);
    }
    return points.join(' ');
  }, [HEX_SIZE]);

  const hexList = useMemo(() => Object.values(territories), [territories]);

  // Territorial breakdown statistics
  const factionCounts = useMemo(() => {
    const counts: Record<FactionId, number> = {
      vanguard: 0,
      syndicate: 0,
      solar: 0,
      void: 0,
      neutral: 0,
    };
    hexList.forEach((hex) => {
      counts[hex.faction] = (counts[hex.faction] || 0) + 1;
    });
    return counts;
  }, [hexList]);

  const totalHexes = hexList.length || 1;

  return (
    <div className="relative w-full rounded-2xl bg-slate-950/90 border border-cyan-500/30 overflow-hidden shadow-[0_0_50px_rgba(6,182,212,0.15)] select-none">
      {/* Background Cyberpunk Grid pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:40px_40px] opacity-40 pointer-events-none" />
      <div className="absolute inset-0 bg-radial from-cyan-950/20 via-transparent to-slate-950/90 pointer-events-none" />

      {/* Top Map HUD: Realtime Territory Dominance Bar ("Colorir o Servidor") */}
      <div className="relative z-10 px-5 py-3 border-b border-slate-800/80 bg-slate-900/80 backdrop-blur-md flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_10px_#22d3ee]" />
          <span className="font-mono text-xs font-bold tracking-wider text-cyan-300 uppercase">
            MAPA DO SERVIDOR EM TEMPO REAL // PINTURA DE QUARTEIRÕES
          </span>
        </div>

        {/* Faction Dominance Gauge */}
        <div className="flex items-center gap-3 bg-slate-950/70 px-3 py-1.5 rounded-lg border border-slate-800">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Domínio:</span>
          <div className="flex items-center gap-3">
            {(['vanguard', 'syndicate', 'solar', 'void', 'neutral'] as FactionId[]).map((fId) => {
              const fac = FACTIONS[fId];
              const percent = Math.round(((factionCounts[fId] || 0) / totalHexes) * 100);
              return (
                <div key={fId} className="flex items-center gap-1.5" title={`${fac.name}: ${percent}%`}>
                  <div
                    className="w-3 h-3 rounded-sm shadow-sm"
                    style={{ backgroundColor: fac.color, boxShadow: `0 0 8px ${fac.color}` }}
                  />
                  <span className="font-mono text-xs font-semibold text-slate-200">
                    {fac.tag} <span className="text-slate-400 font-normal">{percent}%</span>
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Interactive SVG Hexagon Field */}
      <div className="relative overflow-x-auto flex justify-center py-4 px-2">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className="w-full max-w-[920px] h-auto drop-shadow-2xl"
          style={{ minHeight: '520px' }}
        >
          <defs>
            {/* Glow Filters */}
            <filter id="glow-cyan" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
            <filter id="glow-red" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>

            {/* Terrain Patterns & Gradients */}
            <radialGradient id="grad-vanguard" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#0891b2" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#0e7490" stopOpacity="0.45" />
            </radialGradient>
            <radialGradient id="grad-syndicate" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#e11d48" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#be123c" stopOpacity="0.45" />
            </radialGradient>
            <radialGradient id="grad-solar" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ca8a04" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#a16207" stopOpacity="0.45" />
            </radialGradient>
            <radialGradient id="grad-void" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#9333ea" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#7e22ce" stopOpacity="0.45" />
            </radialGradient>
            <radialGradient id="grad-neutral" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#334155" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#1e293b" stopOpacity="0.5" />
            </radialGradient>
          </defs>

          {/* Render Each Hexagon */}
          {hexList.map((hex) => {
            const { x, y } = getHexPixelPos(hex.q, hex.r);
            const faction = FACTIONS[hex.faction];
            const isSelected = selectedHexId === hex.id;
            const isJustCaptured = recentlyCapturedId === hex.id;

            // Fill gradient based on faction
            const fillGrad = `url(#grad-${hex.faction})`;

            return (
              <g
                key={hex.id}
                transform={`translate(${x}, ${y})`}
                onClick={() => onSelectHex(hex)}
                className="cursor-pointer transition-transform duration-200 hover:scale-[1.04]"
                style={{ transformOrigin: `${x}px ${y}px` }}
              >
                {/* Captured shockwave ripple effect */}
                {isJustCaptured && (
                  <circle
                    r={HEX_SIZE * 1.4}
                    fill="none"
                    stroke={faction.color}
                    strokeWidth="3"
                    className="animate-ping opacity-80"
                  />
                )}

                {/* Cyberpunk Block 3D Base Shadow */}
                <polygon
                  points={hexPoints}
                  transform="translate(0, 4)"
                  fill="#030712"
                  opacity="0.9"
                />

                {/* Main Hexagon Cell */}
                <polygon
                  points={hexPoints}
                  fill={fillGrad}
                  stroke={isSelected ? '#ffffff' : faction.borderColor}
                  strokeWidth={isSelected ? '3.5' : '1.5'}
                  strokeDasharray={isSelected ? '6 3' : 'none'}
                  className="transition-colors duration-300"
                  style={{
                    filter: isSelected ? 'drop-shadow(0 0 10px #ffffff)' : `drop-shadow(0 0 6px ${faction.glowColor})`,
                  }}
                />

                {/* Vanity Neon Wall Effect if active */}
                {hex.vanityWall && (
                  <polygon
                    points={hexPoints}
                    fill="none"
                    stroke="#f43f5e"
                    strokeWidth="4"
                    strokeDasharray="4 2"
                    className="animate-pulse"
                    style={{ filter: 'drop-shadow(0 0 10px #f43f5e)' }}
                  />
                )}

                {/* Terrain & Defense Badge */}
                <g transform="translate(0, -14)">
                  {hex.terrain === 'mountain' && (
                    <g transform="translate(-10, -8)">
                      <rect x="0" y="0" width="20" height="15" rx="3" fill="#0f172a" opacity="0.85" />
                      <text x="10" y="11" textAnchor="middle" fontSize="10" fill="#facc15" fontWeight="bold">
                        ⛰️+45%
                      </text>
                    </g>
                  )}
                  {hex.terrain === 'urban' && (
                    <text x="0" y="4" textAnchor="middle" fontSize="13">
                      🏙️
                    </text>
                  )}
                  {hex.terrain === 'data_plain' && (
                    <text x="0" y="4" textAnchor="middle" fontSize="13">
                      ⚡
                    </text>
                  )}
                  {hex.terrain === 'refinery' && (
                    <text x="0" y="4" textAnchor="middle" fontSize="14" className="animate-spin" style={{ transformOrigin: '0px 0px' }}>
                      ☢️
                    </text>
                  )}
                  {hex.terrain === 'bastion' && (
                    <text x="0" y="4" textAnchor="middle" fontSize="13">
                      🛡️
                    </text>
                  )}
                </g>

                {/* Territory Label / District number */}
                <text
                  x="0"
                  y="6"
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="9.5"
                  fontWeight="bold"
                  fontFamily="monospace"
                  className="pointer-events-none drop-shadow"
                >
                  {hex.name.length > 13 ? hex.name.slice(0, 11) + '..' : hex.name}
                </text>

                {/* Garrison Troop Count or Vanity Indicator */}
                <g transform="translate(0, 22)">
                  <rect
                    x="-20"
                    y="-7"
                    width="40"
                    height="13"
                    rx="6"
                    fill="#020617"
                    fillOpacity="0.8"
                    stroke={faction.borderColor}
                    strokeWidth="0.8"
                  />
                  <text
                    x="0"
                    y="2.5"
                    textAnchor="middle"
                    fill="#e2e8f0"
                    fontSize="8.5"
                    fontWeight="bold"
                    fontFamily="monospace"
                  >
                    ⚔️ {hex.garrison.shockInfantry + hex.garrison.mechScouts + hex.garrison.pulseArtillery}
                  </text>
                </g>

                {/* Vanity Holographic Animated Clan Flag */}
                {hex.vanityFlag && (
                  <g transform="translate(18, -20)" className="animate-bounce">
                    <circle r="7" fill="#06b6d4" opacity="0.9" />
                    <text x="0" y="3.5" textAnchor="middle" fontSize="8" fill="#ffffff">
                      🚩
                    </text>
                  </g>
                )}

                {/* Crosshair indicator if selected */}
                {isSelected && (
                  <circle
                    r={HEX_SIZE * 0.9}
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="1.5"
                    strokeDasharray="3 3"
                    className="animate-spin"
                    style={{ animationDuration: '8s', transformOrigin: '0px 0px' }}
                  />
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Bottom Map Quick Legend */}
      <div className="relative z-10 px-5 py-2.5 bg-slate-950/90 border-t border-slate-800/80 flex flex-wrap items-center justify-between text-xs text-slate-400 font-mono gap-3">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5 text-slate-300">
            <span className="text-yellow-400 font-bold">⛰️ Montanha</span>: +45% Defesa (Ouro Tático F2P)
          </span>
          <span className="flex items-center gap-1.5 text-slate-300">
            <span className="text-cyan-400 font-bold">⚡ Dados</span>: +Recursos Cripto
          </span>
          <span className="flex items-center gap-1.5 text-slate-300">
            <span className="text-emerald-400 font-bold">🏙️ Urbano</span>: Emboscada
          </span>
        </div>
        <div className="text-[11px] text-cyan-400 flex items-center gap-1">
          <Crosshair className="w-3.5 h-3.5" />
          <span>Clique em qualquer quarteirão para inspecionar, atacar ou construir</span>
        </div>
      </div>
    </div>
  );
}
