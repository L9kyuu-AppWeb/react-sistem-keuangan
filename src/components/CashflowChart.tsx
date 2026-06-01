/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { TrendingUp, TrendingDown, Landmark } from 'lucide-react';
import { formatRupiah } from '../utils';

interface CashflowChartProps {
  totalIncome: number;
  totalExpense: number;
  id?: string;
}

export const CashflowChart: React.FC<CashflowChartProps> = ({
  totalIncome,
  totalExpense,
  id
}) => {
  const sum = totalIncome + totalExpense;
  const incomePer = sum > 0 ? (totalIncome / sum) * 100 : 50;
  const expensePer = sum > 0 ? (totalExpense / sum) * 100 : 50;
  
  const netSavings = totalIncome - totalExpense;
  const isSurplus = netSavings >= 0;

  // Efficiency ratio (how much of income is spent)
  const spentRatio = totalIncome > 0 ? (totalExpense / totalIncome) * 100 : 0;

  return (
    <div id={id || "cashflow-chart-container"} className="w-full bg-white rounded-3xl border border-neutral-150 p-4 space-y-4 shadow-2xs">
      {/* Title block */}
      <div className="flex justify-between items-center px-1">
        <span className="text-[10px] font-extrabold text-neutral-500 uppercase tracking-widest">Perbandingan Arus Kas</span>
        <div className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full flex items-center gap-1 ${
          isSurplus ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-rose-50 text-rose-700 border border-rose-100'
        }`}>
          {isSurplus ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
          <span>{isSurplus ? 'Surplus' : 'Defisit'}</span>
        </div>
      </div>

      {/* Numerical Meters */}
      <div className="grid grid-cols-2 gap-3" id="cashflow-meters">
        {/* Income Card */}
        <div className="bg-neutral-52 p-3 rounded-xl border border-neutral-100 flex flex-col justify-between">
          <span className="text-[9px] font-extrabold text-neutral-400 uppercase tracking-widest">Total Masuk</span>
          <p className="text-base font-bold text-emerald-500 font-mono mt-1 leading-none">{formatRupiah(totalIncome)}</p>
          <div className="w-full bg-neutral-200/50 h-1 rounded-full mt-2 overflow-hidden">
            <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${incomePer}%` }} />
          </div>
        </div>

        {/* Expense Card */}
        <div className="bg-neutral-52 p-3 rounded-xl border border-neutral-100 flex flex-col justify-between">
          <span className="text-[9px] font-extrabold text-neutral-400 uppercase tracking-widest">Total Keluar</span>
          <p className="text-base font-bold text-rose-500 font-mono mt-1 leading-none">{formatRupiah(totalExpense)}</p>
          <div className="w-full bg-neutral-200/50 h-1 rounded-full mt-2 overflow-hidden">
            <div className="bg-rose-500 h-full rounded-full" style={{ width: `${expensePer}%` }} />
          </div>
        </div>
      </div>

      {/* Continuous comparative bar */}
      <div className="space-y-1.5" id="cashflow-percentage-bars">
        <div className="flex justify-between text-[9px] font-bold text-neutral-400 uppercase tracking-wider px-1">
          <span>{incomePer.toFixed(0)}% Masuk</span>
          <span>{expensePer.toFixed(0)}% Keluar</span>
        </div>
        <div className="w-full h-3 bg-neutral-100 rounded-full flex overflow-hidden">
          {totalIncome === 0 && totalExpense === 0 ? (
            <div className="w-full bg-neutral-200 h-full flex items-center justify-center text-[9px] text-neutral-450 font-bold">
              Belum ada perbandingan data
            </div>
          ) : (
            <>
              <div 
                className="bg-emerald-500 h-full transition-all duration-500" 
                style={{ width: `${incomePer}%` }} 
              />
              <div 
                className="bg-rose-500 h-full transition-all duration-500" 
                style={{ width: `${expensePer}%` }} 
              />
            </>
          )}
        </div>
      </div>

      {/* Net savings summary feedback */}
      {sum > 0 && (
        <div className="p-3 bg-neutral-50 border border-neutral-150 rounded-xl flex items-center justify-between text-xs" id="cashflow-concluding-banner">
          <div>
            <p className="text-[9px] font-extrabold uppercase tracking-widest text-neutral-400">Selisih Bersih (Arus Kas)</p>
            <p className={`text-sm font-bold font-mono mt-0.5 ${isSurplus ? 'text-emerald-500' : 'text-rose-500'}`}>
              {isSurplus ? '+' : ''}{formatRupiah(netSavings)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[9px] font-extrabold uppercase tracking-widest text-neutral-400">Rasio Pengeluaran</p>
            <p className="text-xs font-bold font-mono text-neutral-800 mt-0.5">
              {spentRatio.toFixed(1).replace('.', ',')}%
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
