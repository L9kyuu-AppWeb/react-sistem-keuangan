/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Dompet, Transaksi, Kategori } from '../types';
import { formatRupiah, formatTanggal, formatTanggalLengkap, isInBillingCycle } from '../utils';
import { Search, Calendar, Trash2, ArrowRight, CornerDownRight, Filter, Eye, AlertCircle, ArrowRightLeft } from 'lucide-react';
import { DynamicIcon } from './DynamicIcon';

interface HistoryTabProps {
  wallets: Dompet[];
  transactions: Transaksi[];
  categories: Kategori[];
  onDeleteTransaction: (id: number) => void;
  billingCycleStartDay: number;
  id?: string;
}

export const HistoryTab: React.FC<HistoryTabProps> = ({
  wallets,
  transactions,
  categories,
  onDeleteTransaction,
  billingCycleStartDay,
  id
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'semua' | 'masuk' | 'keluar' | 'transfer'>('semua');
  const [filterWalletId, setFilterWalletId] = useState<number>(0); // 0 = Semua Dompet
  const [filterDateRange, setFilterDateRange] = useState<'semua' | 'hari-ini' | '7-hari' | 'bulan-ini'>('semua');

  // Multi-Filter Application
  const filteredTransactions = transactions.filter(t => {
    // 1. Filter Search Term (Catatan/Notes)
    if (searchTerm) {
      const notesMatch = t.catatan?.toLowerCase().includes(searchTerm.toLowerCase());
      const cat = categories.find(c => c.id_kategori === t.id_kategori);
      const catMatch = cat?.nama_kategori.toLowerCase().includes(searchTerm.toLowerCase());
      const wallet = wallets.find(w => w.id_dompet === t.id_dompet);
      const walletMatch = wallet?.nama_dompet.toLowerCase().includes(searchTerm.toLowerCase());
      const targetWallet = t.id_dompet_tujuan ? wallets.find(w => w.id_dompet === t.id_dompet_tujuan) : null;
      const targetMatch = targetWallet?.nama_dompet.toLowerCase().includes(searchTerm.toLowerCase());
      
      if (!notesMatch && !catMatch && !walletMatch && !targetMatch) return false;
    }

    // 2. Filter Transaction Type
    if (filterType !== 'semua' && t.jenis_transaksi !== filterType) return false;

    // 3. Filter Specific Wallet (Matches source OR target wallet)
    if (filterWalletId !== 0) {
      const matchSource = t.id_dompet === filterWalletId;
      const matchTarget = t.id_dompet_tujuan === filterWalletId;
      if (!matchSource && !matchTarget) return false;
    }

    // 4. Filter Date range
    if (filterDateRange !== 'semua') {
      const date = new Date(t.tanggal);
      const now = new Date();
      // Reset hours to compare dates only
      const dDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
      const dNow = new Date(now.getFullYear(), now.getMonth(), now.getDate());

      if (filterDateRange === 'hari-ini') {
        if (dDate.getTime() !== dNow.getTime()) return false;
      } else if (filterDateRange === '7-hari') {
        const sevenDaysAgo = new Date(dNow.getTime() - 7 * 24 * 60 * 60 * 1000);
        if (dDate < sevenDaysAgo) return false;
      } else if (filterDateRange === 'bulan-ini') {
        if (!isInBillingCycle(t.tanggal, billingCycleStartDay)) return false;
      }
    }

    return true;
  }).sort((a, b) => new Date(b.tanggal).getTime() - new Date(a.tanggal).getTime()); // Newest first

  return (
    <div id={id || "history-tab-container"} className="space-y-4 pb-24">
      
      {/* 1. SEAMLESS MOBILE SEARCH & FILTER BAR */}
      <div id="history-search-filter-panel" className="bg-white border border-neutral-150 p-4 rounded-3xl shadow-2xs space-y-3.5 mx-6">
        {/* Search Input bar */}
        <div className="relative" id="history-search-bar">
          <Search size={16} className="absolute left-3.5 top-3.5 text-neutral-450 font-bold" />
          <input
            id="input-search-history"
            type="text"
            placeholder="Cari transaksi, catatan, dompet..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:outline-hidden focus:border-neutral-950 focus:ring-1 focus:ring-neutral-250 placeholder:text-neutral-400 text-neutral-800 transition-all font-semibold"
          />
        </div>

        {/* Filters Grid Toggle */}
        <div className="grid grid-cols-2 gap-2" id="history-quick-dropdowns">
          {/* Wallet Dropdown selector */}
          <div className="flex flex-col gap-1">
            <span className="text-[9px] font-bold text-neutral-450 uppercase tracking-wider pl-1">Semua Dompet</span>
            <select
              id="select-wallet-filter"
              value={filterWalletId}
              onChange={(e) => setFilterWalletId(Number(e.target.value))}
              className="text-xs bg-neutral-50 border border-neutral-200 text-neutral-700 py-2.5 px-2 rounded-xl focus:outline-hidden focus:border-neutral-950 font-semibold"
            >
              <option value="0">Semua Dompet</option>
              {wallets.map((w) => (
                <option key={`opt-wallet-${w.id_dompet}`} value={w.id_dompet}>
                  {w.nama_dompet}
                </option>
              ))}
            </select>
          </div>

          {/* Date range filters dropdown */}
          <div className="flex flex-col gap-1">
            <span className="text-[9px] font-bold text-neutral-450 uppercase tracking-wider pl-1">Waktu Transaksi</span>
            <select
              id="select-date-range-filter"
              value={filterDateRange}
              onChange={(e) => setFilterDateRange(e.target.value as any)}
              className="text-xs bg-neutral-50 border border-neutral-200 text-neutral-700 py-2.5 px-2 rounded-xl focus:outline-hidden focus:border-neutral-950 font-semibold"
            >
              <option value="semua">Semua Waktu</option>
              <option value="hari-ini">Hari ini</option>
              <option value="7-hari">7 Hari Terakhir</option>
              <option value="bulan-ini">Bulan ini</option>
            </select>
          </div>
        </div>

        {/* Scrollable Horizontal Pills filter for Type */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none" id="history-type-pills">
          <button
            id="btn-pill-type-all"
            onClick={() => setFilterType('semua')}
            className={`py-1.5 px-3.5 text-[10px] font-bold uppercase tracking-wider rounded-lg border shrink-0 transition-all cursor-pointer ${
              filterType === 'semua'
                ? 'bg-neutral-900 border-neutral-900 text-white shadow-xs'
                : 'bg-neutral-50 border-neutral-200 text-neutral-550 hover:bg-neutral-100'
            }`}
          >
            Semua Tipe
          </button>
          <button
            id="btn-pill-type-masuk"
            onClick={() => setFilterType('masuk')}
            className={`py-1.5 px-3.5 text-[10px] font-bold uppercase tracking-wider rounded-lg border shrink-0 transition-all cursor-pointer ${
              filterType === 'masuk'
                ? 'bg-neutral-900 border-neutral-900 text-white shadow-xs'
                : 'bg-neutral-50 border-neutral-200 text-neutral-550 hover:bg-neutral-100'
            }`}
          >
            Pemasukan
          </button>
          <button
            id="btn-pill-type-keluar"
            onClick={() => setFilterType('keluar')}
            className={`py-1.5 px-3.5 text-[10px] font-bold uppercase tracking-wider rounded-lg border shrink-0 transition-all cursor-pointer ${
              filterType === 'keluar'
                ? 'bg-neutral-900 border-neutral-900 text-white shadow-xs'
                : 'bg-neutral-50 border-neutral-200 text-neutral-550 hover:bg-neutral-100'
            }`}
          >
            Pengeluaran
          </button>
          <button
            id="btn-pill-type-transfer"
            onClick={() => setFilterType('transfer')}
            className={`py-1.5 px-3.5 text-[10px] font-bold uppercase tracking-wider rounded-lg border shrink-0 transition-all cursor-pointer ${
              filterType === 'transfer'
                ? 'bg-neutral-900 border-neutral-900 text-white shadow-xs'
                : 'bg-neutral-50 border-neutral-200 text-neutral-550 hover:bg-neutral-100'
            }`}
          >
            Pindah Saldo
          </button>
        </div>
      </div>

      {/* 2. CHRONOLOGICAL TRANSACTIONS LIST */}
      <div className="px-6 space-y-3" id="history-transactions-list-container">
        <div className="flex justify-between items-center px-1">
          <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest">
            Log Mutasi ({filteredTransactions.length} Hasil)
          </span>
          {(searchTerm || filterType !== 'semua' || filterWalletId !== 0 || filterDateRange !== 'semua') && (
            <button
              id="btn-reset-filters"
              onClick={() => {
                setSearchTerm('');
                setFilterType('semua');
                setFilterWalletId(0);
                setFilterDateRange('semua');
              }}
              className="text-[10px] font-bold uppercase tracking-wide text-neutral-900 hover:underline cursor-pointer"
            >
              Reset Filter
            </button>
          )}
        </div>

        {filteredTransactions.length === 0 ? (
          <div id="history-empty-state-card" className="bg-neutral-50 border border-neutral-200 rounded-2xl p-8 text-center text-neutral-500">
            <AlertCircle className="w-8 h-8 text-neutral-300 mx-auto mb-2" />
            <p className="text-xs font-bold uppercase">Transaksi tidak ditemukan</p>
            <p className="text-[11px] text-neutral-400 mt-1">Coba sesuaikan kata kunci pencarian atau ubah filter Anda.</p>
          </div>
        ) : (
          <div className="space-y-3" id="history-infinite-scroll-rows">
            {filteredTransactions.map((trx) => {
              const walletSource = wallets.find(w => w.id_dompet === trx.id_dompet);
              const walletTarget = trx.id_dompet_tujuan ? wallets.find(w => w.id_dompet === trx.id_dompet_tujuan) : null;
              const category = trx.id_kategori ? categories.find(c => c.id_kategori === trx.id_kategori) : null;

              // Row styling
              let bgAccent = 'bg-neutral-100 text-neutral-600';
              let iconName = 'HelpCircle';
              let operandSymbol = '';
              let nominalColor = '';

              if (trx.jenis_transaksi === 'masuk') {
                bgAccent = 'bg-emerald-55 text-emerald-600';
                iconName = category?.icon || 'TrendingUp';
                operandSymbol = '+';
                nominalColor = 'text-emerald-500';
              } else if (trx.jenis_transaksi === 'keluar') {
                bgAccent = 'bg-amber-100/70 text-amber-600';
                if (category?.id_kategori === 11) bgAccent = 'bg-rose-100/70 text-rose-600';
                iconName = category?.icon || 'TrendingDown';
                operandSymbol = '-';
                nominalColor = 'text-rose-500';
              } else {
                bgAccent = 'bg-neutral-100 text-neutral-700';
                iconName = 'ArrowRightLeft';
                operandSymbol = '';
                nominalColor = 'text-neutral-500';
              }

              return (
                <div
                  key={`history-trx-${trx.id_transaksi}`}
                  id={`history-trx-row-${trx.id_transaksi}`}
                  className="bg-white border border-neutral-100 rounded-2xl p-4 flex flex-col gap-3 shadow-2xs transition-all relative overflow-hidden group hover:border-neutral-200"
                >
                  {/* Top: Metadata & Delete Action inline */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      {/* Left: Category Icon */}
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${bgAccent}`}>
                        <DynamicIcon name={iconName} className="w-5 h-5 font-bold" />
                      </div>

                      {/* Name & Note */}
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-neutral-900 flex items-center gap-1.5">
                          {trx.jenis_transaksi === 'transfer' ? (
                            <span className="inline-flex items-center gap-1.5 font-bold text-neutral-900">
                              <span>{walletSource?.nama_dompet}</span>
                              <ArrowRight size={11} className="text-neutral-400" />
                              <span>{walletTarget?.nama_dompet}</span>
                            </span>
                          ) : (
                            category?.nama_kategori || 'Transaksi'
                          )}
                        </p>
                        <p className="text-[10px] text-neutral-400 truncate mt-0.5">
                          {trx.catatan || (trx.jenis_transaksi === 'transfer' ? 'Pindah Saldo' : '-')}
                        </p>
                      </div>
                    </div>

                    {/* Right: Trx Nominal Badge */}
                    <div className="text-right flex flex-col items-end pl-2 shrink-0">
                      <span className={`text-sm font-bold font-mono ${nominalColor}`}>
                        {operandSymbol}{formatRupiah(trx.jumlah, true).replace('\u200B', '')}
                      </span>
                      <span className="text-[8px] font-bold text-neutral-400 mt-1 uppercase tracking-wider bg-neutral-100 rounded px-1.5 py-0.5">
                        {trx.jenis_transaksi}
                      </span>
                    </div>
                  </div>

                  {/* Bottom details & Interactive Delete Button */}
                  <div className="flex items-center justify-between border-t border-neutral-100 pt-2.5 text-[9px] font-mono font-medium text-neutral-400">
                    <div>
                      <span>{formatTanggalLengkap(trx.tanggal)}</span>
                      <span className="mx-1.5">•</span>
                      <span className="text-neutral-500 font-semibold">{walletSource?.nama_dompet}</span>
                    </div>

                    {/* Delete action wrapper */}
                    <button
                      id={`btn-delete-trx-${trx.id_transaksi}`}
                      onClick={() => {
                        if (confirm('Apakah Anda yakin ingin menghapus data transaksi ini? Tindakan ini akan mengupdate saldo dompet secara logis.')) {
                          onDeleteTransaction(trx.id_transaksi);
                        }
                      }}
                      className="p-1.5 text-rose-500 rounded-lg hover:bg-rose-50 active:scale-90 transition-all cursor-pointer block"
                      title="Hapus Transaksi"
                    >
                      <Trash2 size={13} />
                    </button>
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
