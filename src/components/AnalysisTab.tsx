/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Dompet, Transaksi, Kategori } from '../types';
import { formatRupiah, isInBillingCycle, getBillingCycleRange } from '../utils';
import { CashflowChart } from './CashflowChart';
import { DonutChart } from './DonutChart';
import { Wallet, TrendingUp, TrendingDown, RefreshCcw, Calendar } from 'lucide-react';

interface AnalysisTabProps {
  wallets: Dompet[];
  transactions: Transaksi[];
  categories: Kategori[];
  billingCycleStartDay: number;
  id?: string;
}

const VIRTUAL_CATEGORIES: Kategori[] = [
  {
    id_kategori: -99,
    nama_kategori: 'Transfer Keluar',
    jenis: 'keluar',
    icon: 'ArrowRightLeft',
    warna: 'bg-neutral-100/50 text-neutral-600 border-neutral-200'
  },
  {
    id_kategori: -98,
    nama_kategori: 'Transfer Masuk',
    jenis: 'masuk',
    icon: 'ArrowRightLeft',
    warna: 'bg-neutral-100/50 text-neutral-600 border-neutral-200'
  }
];

export const AnalysisTab: React.FC<AnalysisTabProps> = ({
  wallets,
  transactions,
  categories,
  billingCycleStartDay,
  id
}) => {
  const [period, setPeriod] = useState<'bulan' | 'minggu' | 'semua'>('bulan');
  const [chartType, setChartType] = useState<'masuk' | 'keluar'>('keluar');
  const [selectedWalletId, setSelectedWalletId] = useState<number | 'semua'>('semua');

  // Filter transactions according to timeframes
  const filterTransactionsByPeriod = (trxs: Transaksi[]) => {
    const now = new Date();
    return trxs.filter(t => {
      const tDate = new Date(t.tanggal);
      if (period === 'semua') return true;

      if (period === 'bulan') {
        return isInBillingCycle(t.tanggal, billingCycleStartDay);
      }

      if (period === 'minggu') {
        const lastWeek = new Date();
        lastWeek.setDate(now.getDate() - 7);
        return tDate >= lastWeek && tDate <= now;
      }

      return true;
    });
  };

  const periodTransactions = filterTransactionsByPeriod(transactions);

  // Filter & Transform transactions by selected wallet
  const analyzedTransactions = useMemo(() => {
    if (selectedWalletId === 'semua') {
      // For all wallets, standard inflows and outflows. Transfers are internal, so excluded.
      return periodTransactions.filter(t => t.jenis_transaksi === 'masuk' || t.jenis_transaksi === 'keluar');
    }

    const list: Transaksi[] = [];
    periodTransactions.forEach(t => {
      if (t.id_dompet === selectedWalletId) {
        if (t.jenis_transaksi === 'masuk' || t.jenis_transaksi === 'keluar') {
          list.push(t);
        } else if (t.jenis_transaksi === 'transfer') {
          // Money leaving this wallet is spent/outflow (keluar)
          list.push({
            ...t,
            jenis_transaksi: 'keluar',
            id_kategori: -99 // Virtual Category for outward transfer
          });
        }
      } else if (t.id_dompet_tujuan === selectedWalletId && t.jenis_transaksi === 'transfer') {
        // Money arriving in this wallet is input/inflow (masuk)
        list.push({
          ...t,
          jenis_transaksi: 'masuk',
          id_kategori: -98 // Virtual Category for inward transfer
        });
      }
    });

    return list;
  }, [periodTransactions, selectedWalletId]);

  // Combine standard categories with virtual ones for transfer representation
  const extendedCategories = useMemo(() => {
    return [...categories, ...VIRTUAL_CATEGORIES];
  }, [categories]);

  // Calculate high level aggregates
  const totalIncome = useMemo(() => {
    return analyzedTransactions
      .filter(t => t.jenis_transaksi === 'masuk')
      .reduce((sum, t) => sum + t.jumlah, 0);
  }, [analyzedTransactions]);

  const totalExpense = useMemo(() => {
    return analyzedTransactions
      .filter(t => t.jenis_transaksi === 'keluar')
      .reduce((sum, t) => sum + t.jumlah, 0);
  }, [analyzedTransactions]);

  // MONITORING DOMPET: Calculate wallet flow performance
  const walletPerformanceList = wallets.map(w => {
    const wTrxs = periodTransactions.filter(t => t.id_dompet === w.id_dompet || t.id_dompet_tujuan === w.id_dompet);
    
    let added = 0;
    let subtracted = 0;
 
    wTrxs.forEach(t => {
      if (t.jenis_transaksi === 'masuk') {
        added += t.jumlah;
      } else if (t.jenis_transaksi === 'keluar') {
        subtracted += t.jumlah;
      } else if (t.jenis_transaksi === 'transfer') {
        if (t.id_dompet === w.id_dompet) {
          subtracted += t.jumlah; // Left this wallet
        }
        if (t.id_dompet_tujuan === w.id_dompet) {
          added += t.jumlah; // Arrived at this wallet
        }
      }
    });

    const netEffect = added - subtracted;

    return {
      wallet: w,
      added,
      subtracted,
      netEffect
    };
  });

  // Calculate info texts for the active period
  const getPeriodDescriptionText = () => {
    const now = new Date();
    if (period === 'semua') {
      return 'Menganalisis seluruh mutasi transaksi Anda';
    }
    if (period === 'minggu') {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(now.getDate() - 7);
      return `Periode: ${sevenDaysAgo.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })} - ${now.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}`;
    }
    if (period === 'bulan') {
      const cycle = getBillingCycleRange(billingCycleStartDay);
      return `Siklus: ${cycle.start.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })} - ${cycle.end.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}`;
    }
    return '';
  };

  return (
    <div id={id || "analysis-tab-container"} className="space-y-6 pb-24">
      {/* 1. PERIOD FILTER PILLS STATEMENTS */}
      <div className="space-y-3">
        <div id="analysis-time-filters" className="flex items-center justify-center p-1 bg-neutral-100 rounded-xl max-w-xs mx-auto mt-4 px-2">
          <button
            id="btn-filter-minggu"
            onClick={() => setPeriod('minggu')}
            className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all flex-1 text-center cursor-pointer ${
              period === 'minggu' ? 'bg-neutral-900 text-white shadow-xs' : 'text-neutral-550 hover:text-neutral-900'
            }`}
          >
            7 Hari
          </button>
          <button
            id="btn-filter-bulan"
            onClick={() => setPeriod('bulan')}
            className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all flex-1 text-center cursor-pointer ${
              period === 'bulan' ? 'bg-neutral-900 text-white shadow-xs' : 'text-neutral-550 hover:text-neutral-900'
            }`}
          >
            Bulan Ini
          </button>
          <button
            id="btn-filter-semua"
            onClick={() => setPeriod('semua')}
            className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all flex-1 text-center cursor-pointer ${
              period === 'semua' ? 'bg-neutral-900 text-white shadow-xs' : 'text-neutral-550 hover:text-neutral-900'
            }`}
          >
            Semua
          </button>
        </div>

        {/* Dynamic Horizontal Wallet Filter Scrollbar */}
        <div className="px-6" id="analysis-wallet-filter-container">
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none [-ms-overflow-style:none] [scrollbar-width:none]">
            <button
              id="btn-wallet-filter-semua"
              type="button"
              onClick={() => setSelectedWalletId('semua')}
              className={`px-3 py-2 text-[10px] font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap border shrink-0 ${
                selectedWalletId === 'semua'
                  ? 'bg-neutral-900 border-neutral-900 text-white shadow-2xs'
                  : 'bg-white border-neutral-200 text-neutral-600 hover:bg-neutral-50'
              }`}
            >
              <Wallet size={11} className="stroke-[2.5]" />
              <span>Semua Dompet</span>
            </button>

            {wallets.map(w => {
              const isSelected = selectedWalletId === w.id_dompet;
              const n = w.nama_dompet.toLowerCase();
              return (
                <button
                  key={`wallet-filter-${w.id_dompet}`}
                  id={`btn-wallet-filter-${w.id_dompet}`}
                  type="button"
                  onClick={() => setSelectedWalletId(w.id_dompet)}
                  className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap border shrink-0 ${
                    isSelected
                      ? 'bg-neutral-900 border-neutral-900 text-white shadow-2xs'
                      : 'bg-white border-neutral-200 text-neutral-600 hover:bg-neutral-50'
                  }`}
                >
                  <div className={`w-2 h-2 rounded-full shrink-0 ${
                    n.includes('bca') || n.includes('rekening') || n.includes('bank') ? 'bg-blue-500' :
                    n.includes('dana') || n.includes('gopay') || n.includes('ovo') || n.includes('digital') ? 'bg-sky-400' :
                    n.includes('tunai') || n.includes('cash') ? 'bg-emerald-500' : 'bg-neutral-500'
                  }`} />
                  <span>{w.nama_dompet}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic Combined Timeframe & Wallet Details Label */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 mt-1" id="analysis-period-wallet-indicators font-mono">
          <span className="inline-flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-widest text-neutral-450 bg-neutral-105 px-2.5 py-0.5 rounded-md font-mono">
            <Calendar size={9} />
            <span>{getPeriodDescriptionText()}</span>
          </span>
          {selectedWalletId !== 'semua' && (
            <span className="inline-flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-widest text-neutral-450 bg-neutral-105 px-2.5 py-0.5 rounded-md font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-neutral-400 shrink-0" />
              <span>Dompet: {wallets.find(w => w.id_dompet === selectedWalletId)?.nama_dompet}</span>
            </span>
          )}
        </div>
      </div>

      {/* 2. CASHFLOW PLOTS METER */}
      <div id="analysis-cashflow-section" className="px-6">
        <CashflowChart totalIncome={totalIncome} totalExpense={totalExpense} />
      </div>

      {/* 3. CHART SWITCHER & DONUT GRAPH SECTION */}
      <div id="analysis-category-section" className="px-6">
        <div className="bg-white rounded-2xl border border-neutral-100 p-5 shadow-2xs space-y-5">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-neutral-900 uppercase tracking-wider">Analisis Kategori</span>
            {/* Quick Toggle pill */}
            <div className="flex bg-neutral-100 p-0.5 rounded-lg border border-neutral-150" id="analysis-chart-pill">
              <button
                id="btn-chart-io-keluar"
                onClick={() => setChartType('keluar')}
                className={`px-3 py-1.5 text-[9px] font-bold uppercase tracking-wide rounded-md transition-all cursor-pointer ${
                  chartType === 'keluar' ? 'bg-neutral-900 text-white shadow-xs' : 'text-neutral-550 hover:text-neutral-900'
                }`}
              >
                Pengeluaran
              </button>
              <button
                id="btn-chart-io-masuk"
                onClick={() => setChartType('masuk')}
                className={`px-3 py-1.5 text-[9px] font-bold uppercase tracking-wide rounded-md transition-all cursor-pointer ${
                  chartType === 'masuk' ? 'bg-neutral-900 text-white shadow-xs' : 'text-neutral-550 hover:text-neutral-900'
                }`}
              >
                Pemasukan
              </button>
            </div>
          </div>

          {/* Donut Chart visual leg */}
          <DonutChart
            categories={extendedCategories}
            transactions={analyzedTransactions}
            type={chartType}
          />
        </div>
      </div>

      {/* 4. MONITORING DOMPET (WALLET FLOW SUMMARY) */}
      <div id="analysis-wallet-performance" className="px-6">
        <div className="bg-white rounded-2xl border border-neutral-100 p-5 shadow-2xs space-y-4">
          <div className="flex items-center gap-1.5 border-b border-neutral-100 pb-3">
            <Wallet className="w-4 h-4 text-neutral-600" />
            <span className="text-xs font-bold text-neutral-900 uppercase tracking-wider">Arus Kas Dompet</span>
          </div>

          <div className="space-y-3" id="analysis-wallet-perf-list">
            {walletPerformanceList.map(perf => {
              const isSelected = selectedWalletId === perf.wallet.id_dompet;
              const n = perf.wallet.nama_dompet.toLowerCase();
              return (
                <div
                  key={`wallet-perf-${perf.wallet.id_dompet}`}
                  id={`wallet-perf-item-${perf.wallet.id_dompet}`}
                  onClick={() => setSelectedWalletId(isSelected ? 'semua' : perf.wallet.id_dompet)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer flex flex-col gap-2 ${
                    isSelected
                      ? 'bg-neutral-50 border-neutral-900 ring-1 ring-neutral-900 shadow-3xs'
                      : 'bg-neutral-50/50 border-neutral-100 hover:bg-neutral-100/50'
                  }`}
                >
                  {/* Header Name */}
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <div className={`w-2 h-2 rounded-full shrink-0 ${
                        n.includes('bca') || n.includes('rekening') || n.includes('bank') ? 'bg-blue-500' :
                        n.includes('dana') || n.includes('gopay') || n.includes('ovo') || n.includes('digital') ? 'bg-sky-400' :
                        n.includes('tunai') || n.includes('cash') ? 'bg-emerald-500' : 'bg-neutral-400'
                      }`} />
                      <span className="text-xs font-bold text-neutral-900 truncate">{perf.wallet.nama_dompet}</span>
                      {isSelected && (
                        <span className="text-[8px] bg-neutral-900 text-white font-bold uppercase py-0.5 px-1.5 rounded-md font-mono shrink-0">
                          Dipilih
                        </span>
                      )}
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      perf.netEffect >= 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                    }`}>
                      {perf.netEffect >= 0 ? '+' : ''}{formatRupiah(perf.netEffect, true)}
                    </span>
                  </div>

                  {/* Sub performance meters */}
                  <div className="grid grid-cols-2 gap-2 text-[10px] font-semibold text-neutral-400 border-t border-neutral-100 pt-2 font-mono">
                    <div className="flex items-center gap-1">
                      <TrendingUp size={11} className="text-emerald-500" />
                      <span>Masuk: {formatRupiah(perf.added, true)}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <TrendingDown size={11} className="text-rose-500" />
                      <span>Keluar: {formatRupiah(perf.subtracted, true)}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

    </div>
  );
};
