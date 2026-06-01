/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Kategori, Transaksi } from '../types';
import { formatRupiah } from '../utils';
import { DynamicIcon } from './DynamicIcon';

interface DonutChartProps {
  categories: Kategori[];
  transactions: Transaksi[];
  type: 'masuk' | 'keluar';
  id?: string;
}

export const DonutChart: React.FC<DonutChartProps> = ({
  categories,
  transactions,
  type,
  id
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  // Filter transactions by type (income vs expense) and ignore transfers
  const targetTrxs = transactions.filter(t => t.jenis_transaksi === type);
  
  // Aggregate sum per category
  const categorySummaryMap: { [catId: number]: number } = {};
  targetTrxs.forEach(t => {
    if (t.id_kategori !== undefined) {
      categorySummaryMap[t.id_kategori] = (categorySummaryMap[t.id_kategori] || 0) + t.jumlah;
    }
  });

  // Convert to chart data array
  const rawChartData = Object.keys(categorySummaryMap).map(catIdStr => {
    const catId = parseInt(catIdStr, 10);
    const cat = categories.find(c => c.id_kategori === catId);
    return {
      category: cat || { id_kategori: catId, nama_kategori: 'Lainnya', jenis: type, icon: 'HelpCircle', warna: 'text-slate-500 bg-slate-50 border-slate-100' },
      total: categorySummaryMap[catId]
    };
  }).sort((a, b) => b.total - a.total); // Sort highest first

  const grandTotal = rawChartData.reduce((sum, item) => sum + item.total, 0);

  // Map to visual segments
  let accumulatedAngle = 0;
  const chartData = rawChartData.map((item, idx) => {
    const percentage = grandTotal > 0 ? (item.total / grandTotal) * 100 : 0;
    const value = item.total;
    const currentAngle = (percentage / 100) * 360;
    const startAngle = accumulatedAngle;
    accumulatedAngle += currentAngle;

    return {
      ...item,
      percentage,
      startAngle,
      endAngle: accumulatedAngle,
      index: idx
    };
  });

  const MINIMAL_PALETTE = [
    '#171717', // Carbon Black
    '#404040', // Charcoal Gray
    '#666666', // Muted Slate
    '#8c8c8c', // Ash Gray
    '#a3a3a3', // Muted Silver
    '#c2c2c2', // Warm Gray
    '#d4d4d4', // Cloud Gray
    '#e5e5e5'  // Neutral-200
  ];

  // SVG parameters
  const size = 180;
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  // Render centered information
  const activeFocusItem = hoveredIdx !== null ? chartData[hoveredIdx] : null;

  return (
    <div id={id || "donut-chart-container"} className="flex flex-col items-center">
      {grandTotal === 0 ? (
        <div id="donut-empty-state" className="h-44 flex flex-col items-center justify-center text-center p-4">
          <p className="text-neutral-400 font-bold text-xs uppercase tracking-wider">Belum ada data {type === 'masuk' ? 'pemasukan' : 'pengeluaran'}</p>
          <p className="text-neutral-400 text-[11px] mt-1">Tambahkan beberapa transaksi baru untuk melihat visual grafik.</p>
        </div>
      ) : (
        <>
          {/* Interactive Donut Render */}
          <div className="relative w-[180px] h-[180px] mb-8" id="donut-graphics">
            <svg width={size} height={size} style={{ transform: 'rotate(-90deg)', transformOrigin: 'center' }}>
              {chartData.map((item, idx) => {
                // Calculate cumulative stroke offset
                let previousPercentagesTotal = 0;
                for (let i = 0; i < idx; i++) {
                  previousPercentagesTotal += chartData[i].percentage;
                }

                // Shift dash pattern clockwise using standard strokeDashoffset offset
                const strokeDashOffset = - (previousPercentagesTotal / 100) * circumference;
                const strokeDashArray = `${(item.percentage / 100) * circumference} ${circumference}`;

                const isFocused = hoveredIdx === idx;
                const strokeColor = MINIMAL_PALETTE[idx % MINIMAL_PALETTE.length];

                return (
                  <circle
                    key={`donut-slice-${idx}`}
                    id={`donut-slice-${idx}`}
                    cx={center}
                    cy={center}
                    r={radius}
                    fill="transparent"
                    stroke={strokeColor}
                    strokeWidth={isFocused ? strokeWidth + 3 : strokeWidth}
                    strokeDasharray={strokeDashArray}
                    strokeDashoffset={strokeDashOffset}
                    style={{
                      transition: 'stroke-width 0.2s ease, stroke 0.2s ease',
                      cursor: 'pointer',
                    }}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    onClick={() => setHoveredIdx(hoveredIdx === idx ? null : idx)}
                  />
                );
              })}
            </svg>

            {/* Centered label widget inside donut-hole */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4 pointer-events-none" id="donut-hole-info">
              {activeFocusItem ? (
                <>
                  <span className="text-[9px] text-neutral-400 font-bold uppercase tracking-wider line-clamp-1 w-24">
                    {activeFocusItem.category.nama_kategori}
                  </span>
                  <span className="text-base font-bold text-neutral-900 leading-none my-1 font-mono">
                    {formatRupiah(activeFocusItem.total, true)}
                  </span>
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-neutral-100 text-neutral-800">
                    {activeFocusItem.percentage.toFixed(1).replace('.', ',')}%
                  </span>
                </>
              ) : (
                <>
                  <span className="text-[9px] text-neutral-400 font-bold uppercase tracking-wider">
                    Total {type === 'masuk' ? 'In' : 'Out'}
                  </span>
                  <span className={`text-base font-bold font-mono tracking-tight my-0.5 ${
                    type === 'masuk' ? 'text-emerald-500' : 'text-rose-500'
                  }`}>
                    {formatRupiah(grandTotal, true)}
                  </span>
                  <span className="text-[8px] tracking-wider uppercase font-extrabold text-neutral-400 font-mono">
                    {chartData.length} Kategori
                  </span>
                </>
              )}
            </div>
          </div>

          {/* GRID LEGEND (SLICED/LEGEND AT THE BOTTOM AS STATED IN RDP SECTION 4) */}
          <div className="w-full space-y-1.5 border-t border-neutral-150 pt-5 px-1" id="donut-legend-grid">
            {chartData.map((item, idx) => {
              const sliceColor = MINIMAL_PALETTE[idx % MINIMAL_PALETTE.length];
              const isFocused = hoveredIdx === idx;

              return (
                <div
                  key={`legend-item-${item.category.id_kategori}`}
                  id={`legend-item-${item.category.id_kategori}`}
                  onClick={() => setHoveredIdx(isFocused ? null : idx)}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className={`flex items-center justify-between p-2 rounded-xl transition-all cursor-pointer ${
                    isFocused ? 'bg-neutral-50 border border-neutral-200/50 scale-101' : 'hover:bg-neutral-50/50 border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: sliceColor }} />
                    <div className="p-1.5 rounded-lg bg-neutral-50 border border-neutral-100">
                      <DynamicIcon name={item.category.icon} className="w-3.5 h-3.5 text-neutral-800" />
                    </div>
                    <span className="text-xs font-bold text-neutral-800 truncate">
                      {item.category.nama_kategori}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 font-mono text-right shrink-0">
                    <span className="text-xs font-bold text-neutral-900">
                      {formatRupiah(item.total, true)}
                    </span>
                    <span className="text-[9px] font-bold text-neutral-500 bg-neutral-100 px-1.5 py-0.5 rounded-md">
                      {item.percentage.toFixed(1).replace('.', ',')}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};
