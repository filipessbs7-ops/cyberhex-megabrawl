'use client';

import React, { useState } from 'react';
import CyberHexApp from "@/components/cyberhex/CyberHexApp";
import MegaBrawlApp from "@/components/megabrawl/MegaBrawlApp";

export default function Page() {
  const [currentView, setCurrentView] = useState<'cyberhex' | 'megabrawl'>('cyberhex');

  return (
    <div className="relative min-h-screen">
      {/* Discreet floating mode toggle in bottom-right */}
      <div className="fixed bottom-3 right-3 z-50">
        <button
          onClick={() => setCurrentView((v) => (v === 'cyberhex' ? 'megabrawl' : 'cyberhex'))}
          className="px-3 py-1.5 rounded-full bg-slate-900/90 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-700 text-[10px] font-mono shadow-2xl backdrop-blur-md transition-all cursor-pointer"
        >
          {currentView === 'cyberhex' ? 'Trocar para: MegaBrawl (Gacha)' : 'Trocar para: CyberHex (Guerra de Território)'}
        </button>
      </div>

      {currentView === 'cyberhex' ? <CyberHexApp /> : <MegaBrawlApp />}
    </div>
  );
}
