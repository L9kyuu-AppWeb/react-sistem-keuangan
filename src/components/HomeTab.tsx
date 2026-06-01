/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Dompet, Transaksi, Kategori } from '../types';
import { formatRupiah, formatTanggal, isInBillingCycle, getBillingCycleRange } from '../utils';
import { WalletCarousel } from './WalletCard';
import { DynamicIcon } from './DynamicIcon';
import { TrendingUp, TrendingDown, ArrowRightLeft, ArrowRight, ArrowUpRight, Plus, HelpCircle, ChevronRight, Sparkles } from 'lucide-react';

interface HomeTabProps {
  wallets: Dompet[];
  transactions: Transaksi[];
  categories: Kategori[];
  selectedWalletId: number;
  onSelectWallet: (walletId: number) => void;
  onNavigateToHistory: () => void;
  onNavigateToWallets: () => void;
  onOpenAddTransaction: (type?: 'masuk' | 'keluar' | 'transfer') => void;
  billingCycleStartDay: number;
  id?: string;
}

export const HomeTab: React.FC<HomeTabProps> = ({
  wallets,
  transactions,
  categories,
  selectedWalletId,
  onSelectWallet,
  onNavigateToHistory,
  onNavigateToWallets,
  onOpenAddTransaction,
  billingCycleStartDay,
  id
}) => {
  // Calculate total net balance of all wallets combined
  const totalNetBalance = wallets.reduce((sum, w) => sum + w.saldo_saat_ini, 0);

  const monthlyTransactions = transactions.filter(t => {
    return isInBillingCycle(t.tanggal, billingCycleStartDay);
  });

  const monthlyIncome = monthlyTransactions
    .filter(t => t.jenis_transaksi === 'masuk')
    .reduce((sum, t) => sum + t.jumlah, 0);

  const monthlyExpense = monthlyTransactions
    .filter(t => t.jenis_transaksi === 'keluar')
    .reduce((sum, t) => sum + t.jumlah, 0);

  // Get active selected wallet details
  const activeWallet = wallets.find(w => w.id_dompet === selectedWalletId);

  // Get recent 4 transactions, sorted by date (newest first)
  const recentTransactions = [...transactions]
    .sort((a, b) => new Date(b.tanggal).getTime() - new Date(a.tanggal).getTime())
    .slice(0, 4);

  // Generate current cycle range text for header
  const cycleRange = getBillingCycleRange(billingCycleStartDay);
  const cycleText = `${cycleRange.start.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })} - ${cycleRange.end.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}`;

  return (
    <div id={id || "home-tab-container"} className="space-y-6 pb-24">
      
      {/* 1. HEADER SUMMARY */}
      <div id="home-net-balance-header" className="px-6 py-6 bg-white border-b border-neutral-100">
        <p className="text-neutral-550 text-xs font-semibold uppercase tracking-wider">Total Saldo Bersih</p>
        <h1 className="text-3xl font-extrabold text-neutral-900 tracking-tight mt-1 font-mono">
          {formatRupiah(totalNetBalance)}
        </h1>
        <div className="flex flex-wrap items-center justify-between gap-2 mt-3">
          <div className="flex gap-4">
            <div className="flex items-center text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full text-[10px] font-bold">
              ↑ {formatRupiah(monthlyIncome, true)}
            </div>
            <div className="flex items-center text-rose-600 bg-rose-50 px-2.5 py-1 rounded-full text-[10px] font-bold">
              ↓ {formatRupiah(monthlyExpense, true)}
            </div>
          </div>
          <span className="text-[8px] font-extrabold text-neutral-500 bg-neutral-100 px-2 py-1 rounded-md uppercase tracking-wider font-mono">
            Siklus: {cycleText}
          </span>
        </div>
      </div>

      {/* 2. CAROUSEL DOMPET */}
      <div id="home-wallets-section">
        <div className="flex justify-between items-center px-6 mb-3">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-neutral-900 uppercase tracking-wider">Daftar Dompet Anda</span>
            <span className="text-[10px] font-bold bg-neutral-100 text-neutral-700 px-1.5 py-0.5 rounded-full">
              {wallets.length} Pos
            </span>
          </div>
          <button
            id="btn-see-all-wallets"
            onClick={onNavigateToWallets}
            className="text-xs font-semibold text-neutral-900 flex items-center hover:opacity-80 cursor-pointer"
          >
            <span>Kelola</span>
            <ChevronRight size={14} />
          </button>
        </div>

        {/* The Carousel */}
        <WalletCarousel
          wallets={wallets}
          selectedWalletId={selectedWalletId}
          onSelectWallet={onSelectWallet}
        />
      </div>

      {/* 3. QUICK OPERATION PILLS */}
      <div id="home-quick-actions" className="px-6">
        <div className="bg-neutral-50/50 border border-neutral-100 p-4 rounded-2xl">
          <p className="text-[9px] font-bold text-neutral-500 uppercase tracking-widest text-center mb-3">Akses Cepat Satu Tangan</p>
          <div className="grid grid-cols-3 gap-2">
            <button
              id="btn-quick-masuk"
              onClick={() => onOpenAddTransaction('masuk')}
              className="flex flex-col items-center justify-center py-2.5 px-2 bg-white rounded-xl border border-neutral-200/60 shadow-2xs active:scale-95 transition-all text-center gap-1.5 hover:bg-neutral-50 cursor-pointer"
            >
              <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <TrendingUp size={15} />
              </div>
              <span className="text-[10px] font-bold text-neutral-850">Catat Masuk</span>
            </button>

            <button
              id="btn-quick-keluar"
              onClick={() => onOpenAddTransaction('keluar')}
              className="flex flex-col items-center justify-center py-2.5 px-2 bg-white rounded-xl border border-neutral-200/60 shadow-2xs active:scale-95 transition-all text-center gap-1.5 hover:bg-neutral-50 cursor-pointer"
            >
              <div className="w-8 h-8 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center">
                <TrendingDown size={15} />
              </div>
              <span className="text-[10px] font-bold text-neutral-850">Catat Keluar</span>
            </button>

            <button
              id="btn-quick-transfer"
              onClick={() => onOpenAddTransaction('transfer')}
              className="flex flex-col items-center justify-center py-2.5 px-2 bg-white rounded-xl border border-neutral-200/60 shadow-2xs active:scale-95 transition-all text-center gap-1.5 hover:bg-slate-50 cursor-pointer"
            >
              <div className="w-8 h-8 rounded-full bg-neutral-100 text-neutral-800 flex items-center justify-center">
                <ArrowRightLeft size={14} />
              </div>
              <span className="text-[10px] font-bold text-neutral-850">Pindah Saldo</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4. RIWAYAT TERBARU (RECENT TRANSACTION LISTS) */}
      <div id="home-recent-transactions" className="px-6">
        <div className="flex justify-between items-end mb-3">
          <span className="text-sm font-bold text-neutral-850">Transaksi Terakhir</span>
          <button
            id="btn-see-all-history"
            onClick={onNavigateToHistory}
            className="text-xs font-semibold text-neutral-400 hover:text-neutral-900 cursor-pointer"
          >
            <span>Lihat Semua</span>
          </button>
        </div>

        {recentTransactions.length === 0 ? (
          <div id="home-trxs-empty" className="bg-neutral-50/50 rounded-2xl border border-neutral-100 p-6 text-center select-none">
            <Sparkles className="w-7 h-7 text-neutral-300 mx-auto mb-2" />
            <p className="text-neutral-500 text-xs font-semibold">Belum ada transaksi</p>
            <p className="text-neutral-400 text-[10px] mt-0.5">Mulai dengan mengetuk tombol lingkaran (+) di bawah.</p>
          </div>
        ) : (
          <div className="space-y-3" id="home-trxs-list">
            {recentTransactions.map((trx) => {
              // Extract details
              const walletSource = wallets.find(w => w.id_dompet === trx.id_dompet);
              const walletTarget = trx.id_dompet_tujuan ? wallets.find(w => w.id_dompet === trx.id_dompet_tujuan) : null;
              const category = trx.id_kategori ? categories.find(c => c.id_kategori === trx.id_kategori) : null;

              // Row styling depending on types
              let bgAccent = 'bg-neutral-100 text-neutral-600';
              let iconName = 'HelpCircle';
              if (trx.jenis_transaksi === 'masuk') {
                bgAccent = 'bg-emerald-55 text-emerald-600';
                iconName = category?.icon || 'TrendingUp';
              } else if (trx.jenis_transaksi === 'keluar') {
                bgAccent = 'bg-amber-100/70 text-amber-600';
                if (category?.id_kategori === 11) bgAccent = 'bg-rose-100/70 text-rose-600';
                iconName = category?.icon || 'TrendingDown';
              } else {
                bgAccent = 'bg-neutral-100 text-neutral-700';
                iconName = 'ArrowRightLeft';
              }

              return (
                <div
                  key={`home-trx-${trx.id_transaksi}`}
                  id={`home-trx-row-${trx.id_transaksi}`}
                  className="flex items-center justify-between py-2.5 border-b border-neutral-100 last:border-0"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${bgAccent}`}>
                      <DynamicIcon name={iconName} className="w-5 h-5 font-bold" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-neutral-900 truncate">
                        {trx.jenis_transaksi === 'transfer' ? (
                          <span className="flex items-center gap-1">
                            <span>{walletSource?.nama_dompet}</span>
                            <ArrowRight size={10} className="text-neutral-400" />
                            <span>{walletTarget?.nama_dompet}</span>
                          </span>
                        ) : (
                          category?.nama_kategori || 'Transaksi'
                        )}
                      </p>
                      <p className="text-[10px] text-neutral-400 truncate mt-0.5">
                        {category?.nama_kategori && trx.jenis_transaksi !== 'transfer' ? `${category.nama_kategori} • ` : ''}
                        {trx.catatan || (trx.jenis_transaksi === 'transfer' ? 'Pindah Saldo' : '-')}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0 ml-2">
                    <p className={`text-sm font-bold font-mono ${
                      trx.jenis_transaksi === 'masuk' ? 'text-emerald-500' : trx.jenis_transaksi === 'keluar' ? 'text-rose-500' : 'text-neutral-500'
                    }`}>
                      {trx.jenis_transaksi === 'masuk' ? '+' : trx.jenis_transaksi === 'keluar' ? '-' : ''}
                      {formatRupiah(trx.jumlah, true).replace('\u200B', '')}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
};
