/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Home, BarChart3, Plus, History, CreditCard } from 'lucide-react';

interface BottomNavProps {
  activeTab: 'home' | 'analysis' | 'history' | 'wallets';
  onChangeTab: (tab: 'home' | 'analysis' | 'history' | 'wallets') => void;
  onOpenAddTransaction: () => void;
  id?: string;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onChangeTab,
  onOpenAddTransaction,
  id
}) => {
  return (
    <div
      id={id || "bottom-nav-container"}
      className="absolute bottom-0 left-0 right-0 h-18 bg-white/95 backdrop-blur-md border-t border-neutral-100 flex items-center justify-around z-40 px-4 pb-safe"
    >
      {/* Beranda */}
      <button
        id="btn-nav-home"
        onClick={() => onChangeTab('home')}
        className={`flex flex-col items-center justify-center flex-1 h-full py-1 text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${
          activeTab === 'home' ? 'text-neutral-900' : 'text-neutral-400 hover:text-neutral-600'
        }`}
      >
        <Home size={18} className={`mb-1 transition-transform ${activeTab === 'home' ? 'scale-110 stroke-[2.5]' : ''}`} />
        <span>Beranda</span>
      </button>

      {/* Analisis */}
      <button
        id="btn-nav-analysis"
        onClick={() => onChangeTab('analysis')}
        className={`flex flex-col items-center justify-center flex-1 h-full py-1 text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${
          activeTab === 'analysis' ? 'text-neutral-900' : 'text-neutral-400 hover:text-neutral-600'
        }`}
      >
        <BarChart3 size={18} className={`mb-1 transition-transform ${activeTab === 'analysis' ? 'scale-110 stroke-[2.5]' : ''}`} />
        <span>Analisis</span>
      </button>

      {/* FLOATING ACTION BUTTON */}
      <div className="relative -top-3 flex justify-center items-center flex-1">
        <button
          id="btn-nav-fab"
          onClick={onOpenAddTransaction}
          className="w-14 h-14 bg-neutral-900 rounded-full flex items-center justify-center text-white shadow-xl hover:scale-105 active:scale-95 transition-all z-10 cursor-pointer"
          aria-label="Tambah Transaksi"
        >
          <Plus size={26} className="stroke-[2.5]" />
        </button>
      </div>

      {/* Riwayat */}
      <button
        id="btn-nav-history"
        onClick={() => onChangeTab('history')}
        className={`flex flex-col items-center justify-center flex-1 h-full py-1 text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${
          activeTab === 'history' ? 'text-neutral-900' : 'text-neutral-400 hover:text-neutral-600'
        }`}
      >
        <History size={18} className={`mb-1 transition-transform ${activeTab === 'history' ? 'scale-110 stroke-[2.5]' : ''}`} />
        <span>Riwayat</span>
      </button>

      {/* Dompet */}
      <button
        id="btn-nav-wallets"
        onClick={() => onChangeTab('wallets')}
        className={`flex flex-col items-center justify-center flex-1 h-full py-1 text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${
          activeTab === 'wallets' ? 'text-neutral-900' : 'text-neutral-400 hover:text-neutral-600'
        }`}
      >
        <CreditCard size={18} className={`mb-1 transition-transform ${activeTab === 'wallets' ? 'scale-110 stroke-[2.5]' : ''}`} />
        <span>Dompet</span>
      </button>
    </div>
  );
};
