/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Calendar, Settings, CalendarRange, Info, Check } from 'lucide-react';
import { getBillingCycleRange } from '../utils';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  startDay: number;
  onSave: (day: number) => void;
  id?: string;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  startDay,
  onSave,
  id
}) => {
  const [tempDay, setTempDay] = useState<number>(startDay);

  // Sync state whenever open/startDay changes
  useEffect(() => {
    if (isOpen) {
      setTempDay(startDay);
    }
  }, [isOpen, startDay]);

  // Generate range for the preview
  const cycleRange = getBillingCycleRange(tempDay);
  const formatDatePreview = (date: Date) => {
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(tempDay);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div id={id || "settings-modal-wrapper"} className="fixed inset-0 z-50 flex items-end justify-center">
          {/* Backdrop */}
          <motion.div
            id="settings-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.45 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-neutral-900 z-50 transition-opacity"
          />

          {/* Sliding Sheet */}
          <motion.div
            id="settings-modal-sheet"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 220 }}
            className="fixed inset-x-0 bottom-0 max-h-[90vh] bg-white rounded-t-3xl shadow-2xl z-50 flex flex-col overflow-hidden pb-safe"
          >
            {/* Header */}
            <div className="flex flex-col items-center pt-3 pb-2 border-b border-neutral-100 shrink-0">
              <div className="w-12 h-1.5 bg-neutral-250 rounded-full mb-3" />
              <div className="flex justify-between items-center w-full px-6">
                <div className="flex items-center gap-2">
                  <Settings size={16} className="text-neutral-800" />
                  <h3 className="text-sm font-extrabold uppercase tracking-wider text-neutral-900">Siklus Bulanan</h3>
                </div>
                <button
                  id="btn-close-settings-modal"
                  type="button"
                  onClick={onClose}
                  className="p-1.5 rounded-full bg-neutral-100 text-neutral-800 hover:bg-neutral-200 active:scale-90 transition-all cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Content Form */}
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              
              {/* Introduction Card */}
              <div className="bg-neutral-50 border border-neutral-200 rounded-2xl p-4 flex gap-3 text-neutral-700">
                <Info size={16} className="text-neutral-900 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-xs font-bold uppercase tracking-wider text-neutral-900 leading-none">Tentang Siklus Bulan</p>
                  <p className="text-[11px] text-neutral-500 leading-relaxed font-medium">
                    Secara bawaan, filter "Bulan Ini" akan dihitung dari tanggal 1 sampai akhir bulan. 
                    Jika Anda menerima gaji pada tanggal tertentu (misal tanggal 25), Anda dapat menyetel 
                    siklus agar berjalan dari tanggal 25 sampai tanggal 24 bulan berikutnya.
                  </p>
                </div>
              </div>

              {/* Day Selection Slider or Grid */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 pl-0.5 block">
                  Tanggal Mulai Siklus (1 - 31)
                </label>
                
                <div className="flex items-center gap-4 bg-neutral-52 p-3.5 rounded-2xl border border-neutral-150">
                  <CalendarRange size={24} className="text-neutral-800 shrink-0" />
                  <div className="flex-1 space-y-1">
                    <div className="flex justify-between text-xs font-mono font-bold text-neutral-800">
                      <span>Mulai Tanggal:</span>
                      <span className="text-sm px-2.5 py-0.5 bg-neutral-900 text-white rounded-md">
                        {tempDay === 1 ? '1 (Bawaan Kalender)' : `Tanggal ${tempDay}`}
                      </span>
                    </div>
                    <input
                      id="range-input-start-day"
                      type="range"
                      min="1"
                      max="31"
                      value={tempDay}
                      onChange={(e) => setTempDay(Number(e.target.value))}
                      className="w-full accent-neutral-900 cursor-pointer h-1.5 bg-neutral-200 rounded-lg appearance-none mt-2"
                    />
                  </div>
                </div>
              </div>

              {/* Dynamic Live Preview Area */}
              <div className="space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 pl-0.5 block">
                  Estimasi Rentang Periode Aktif
                </span>
                
                <div className="bg-neutral-900 text-white p-4 rounded-2xl border border-neutral-800 space-y-3 shadow-xs">
                  <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
                    <span className="text-[9px] font-extrabold uppercase tracking-widest text-neutral-400">Periode Bulan Ini</span>
                    <span className="text-[9px] font-mono text-neutral-400">Aktif Saat ini</span>
                  </div>
                  
                  <div className="space-y-1">
                    <p className="text-[10px] uppercase font-bold text-neutral-400">Mulai Dari (Siklus Baru)</p>
                    <p className="text-xs font-bold font-mono">{formatDatePreview(cycleRange.start)}</p>
                  </div>
                  
                  <div className="space-y-1">
                    <p className="text-[10px] uppercase font-bold text-neutral-450">Sampai Dengan (Akhir Siklus)</p>
                    <p className="text-xs font-bold font-mono">{formatDatePreview(cycleRange.end)}</p>
                  </div>
                </div>
              </div>

              {/* Quick Select Buttons */}
              <div className="space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-450 pl-0.5 block">Pilihan Cepat</span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    id="btn-quick-select-1"
                    type="button"
                    onClick={() => setTempDay(1)}
                    className={`py-2 px-3 border text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer ${
                      tempDay === 1 
                        ? 'bg-neutral-900 border-neutral-900 text-white shadow-3xs' 
                        : 'bg-white border-neutral-200 text-neutral-600 hover:bg-neutral-50'
                    }`}
                  >
                    Mulai Tgl 1
                  </button>
                  <button
                    id="btn-quick-select-25"
                    type="button"
                    onClick={() => setTempDay(25)}
                    className={`py-2 px-3 border text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer ${
                      tempDay === 25 
                        ? 'bg-neutral-900 border-neutral-900 text-white shadow-3xs' 
                        : 'bg-white border-neutral-200 text-neutral-600 hover:bg-neutral-50'
                    }`}
                  >
                    Gajian Tgl 25
                  </button>
                </div>
              </div>

              {/* Submit & Save button */}
              <button
                id="btn-save-settings-modal"
                type="submit"
                className="w-full py-3.5 bg-neutral-900 hover:bg-neutral-850 font-bold text-white text-xs tracking-wider rounded-xl uppercase active:scale-99 transition-all cursor-pointer shadow-md flex items-center justify-center gap-1.5"
              >
                <Check size={14} className="stroke-[2.5]" />
                <span>Simpan Pengaturan</span>
              </button>

            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
