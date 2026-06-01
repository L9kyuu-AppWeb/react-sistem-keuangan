/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Calendar, Edit2, ArrowRight, Wallet, HelpCircle, Check, AlertTriangle, ArrowRightLeft } from 'lucide-react';
import { Dompet, Kategori, Transaksi } from '../types';
import { formatRupiah, generateGroupId } from '../utils';
import { Keypad } from './Keypad';
import { DynamicIcon } from './DynamicIcon';

interface TransactionFormProps {
  isOpen: boolean;
  onClose: () => void;
  wallets: Dompet[];
  categories: Kategori[];
  onSave: (transactionData: Partial<Transaksi>) => void;
  initialType?: 'masuk' | 'keluar' | 'transfer';
}

export const TransactionForm: React.FC<TransactionFormProps> = ({
  isOpen,
  onClose,
  wallets,
  categories,
  onSave,
  initialType = 'keluar'
}) => {
  const [type, setType] = useState<'masuk' | 'keluar' | 'transfer'>(initialType);
  const [amountStr, setAmountStr] = useState('0');
  const [selectedWalletId, setSelectedWalletId] = useState<number>(wallets[0]?.id_dompet || 0);
  const [selectedTargetWalletId, setSelectedTargetWalletId] = useState<number>(wallets[1]?.id_dompet || 0);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number>(0);
  const [note, setNote] = useState('');
  const [date, setDate] = useState(new Date().toISOString().substring(0, 10));
  const [validationError, setValidationError] = useState<string | null>(null);

  // Sync types
  useEffect(() => {
    setType(initialType);
  }, [initialType, isOpen]);

  // Handle auto-selecting first category when switching type or when form opens
  useEffect(() => {
    const availableCats = categories.filter(c => c.jenis === (type === 'transfer' ? 'keluar' : type));
    if (availableCats.length > 0 && (selectedCategoryId === 0 || !availableCats.some(c => c.id_kategori === selectedCategoryId))) {
      setSelectedCategoryId(availableCats[0].id_kategori);
    }
  }, [type, categories, selectedCategoryId, isOpen]);

  // Form Reset
  const resetForm = () => {
    setAmountStr('0');
    setSelectedWalletId(wallets[0]?.id_dompet || 0);
    setSelectedTargetWalletId(wallets[1]?.id_dompet || wallets[0]?.id_dompet || 0);
    setNote('');
    setDate(new Date().toISOString().substring(0, 10));
    setValidationError(null);
  };

  useEffect(() => {
    if (isOpen) {
      resetForm();
    }
  }, [isOpen]);

  // Handle keypad clicks
  const handleKeyPress = (key: string) => {
    setValidationError(null);
    if (key === 'C') {
      setAmountStr('0');
    } else if (key === 'backspace') {
      if (amountStr.length <= 1) {
        setAmountStr('0');
      } else {
        setAmountStr(amountStr.slice(0, -1));
      }
    } else {
      // Append number
      if (amountStr === '0') {
        if (key === '00') return;
        setAmountStr(key);
      } else {
        // Prevent extremely large numbers to avoid representation issues
        if (amountStr.length < 11) {
          setAmountStr(amountStr + key);
        }
      }
    }
  };

  // Safe checks for Balance
  const activeWallet = wallets.find(w => w.id_dompet === selectedWalletId);
  const targetWallet = wallets.find(w => w.id_dompet === selectedTargetWalletId);
  const numericAmount = parseInt(amountStr, 10) || 0;

  useEffect(() => {
    if (type !== 'masuk' && activeWallet && numericAmount > activeWallet.saldo_saat_ini) {
      setValidationError(`⚠️ Saldo ${activeWallet.nama_dompet} tidak mencukupi! (Saldo: ${formatRupiah(activeWallet.saldo_saat_ini)}, Transaksi: ${formatRupiah(numericAmount)})`);
    } else {
      setValidationError(null);
    }
  }, [numericAmount, selectedWalletId, type, wallets]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseInt(amountStr, 10) || 0;

    if (amount <= 0) {
      setValidationError('⚠️ Nominal transaksi harus lebih besar dari Rp 0');
      return;
    }

    if (type !== 'masuk' && activeWallet && amount > activeWallet.saldo_saat_ini) {
      setValidationError(`❌ Transaksi ditolak. Saldo ${activeWallet.nama_dompet} tidak mencukupi!`);
      return;
    }

    if (type === 'transfer' && selectedWalletId === selectedTargetWalletId) {
      setValidationError('⚠️ Dompet asal dan dompet tujuan tidak boleh sama!');
      return;
    }

    const transactionTime = new Date();
    // parse date
    const [year, month, day] = date.split('-').map(Number);
    transactionTime.setFullYear(year);
    transactionTime.setMonth(month - 1);
    transactionTime.setDate(day);

    onSave({
      id_dompet: selectedWalletId,
      id_dompet_tujuan: type === 'transfer' ? selectedTargetWalletId : undefined,
      id_kategori: type !== 'transfer' ? selectedCategoryId : undefined,
      jenis_transaksi: type,
      jumlah: amount,
      catatan: note.trim() || undefined,
      tanggal: transactionTime.toISOString(),
    });

    onClose();
  };

  const filteredCategories = categories.filter(c => c.jenis === (type === 'transfer' ? 'keluar' : type));

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            id="transaction-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-neutral-900/45 z-50 transition-opacity"
          />

          {/* Sliding Bottom Sheet */}
          <motion.div
            id="transaction-bottom-sheet"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className="fixed inset-x-0 bottom-0 max-h-[92vh] bg-white rounded-t-3xl shadow-2xl z-50 flex flex-col overflow-hidden pb-safe"
          >
            {/* Header / Drag indicator handle */}
            <div className="flex flex-col items-center pt-3 pb-2 border-b border-neutral-100 shrink-0">
              <div className="w-12 h-1.5 bg-neutral-250 rounded-full mb-3" />
              <div className="flex justify-between items-center w-full px-6">
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-neutral-900">Catat Transaksi</h3>
                <button
                  id="btn-close-transaction-form"
                  onClick={onClose}
                  className="p-1.5 rounded-full bg-neutral-100 text-neutral-800 hover:bg-neutral-200 active:scale-90 transition-all cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Content area - scrollable */}
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-4 space-y-5 scrollbar-thin">
              {/* TRANSACTION TYPE SELECTOR STATEMENTS */}
              <div id="trx-type-tabs" className="grid grid-cols-3 gap-1 bg-neutral-100 p-1 rounded-xl">
                <button
                  id="btn-tab-pemasukan"
                  type="button"
                  onClick={() => {
                    setType('masuk');
                    setValidationError(null);
                  }}
                  className={`py-2 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
                    type === 'masuk'
                      ? 'bg-neutral-900 text-white shadow-xs'
                      : 'text-neutral-500 hover:bg-neutral-200/50'
                  }`}
                >
                  Pemasukan
                </button>
                <button
                  id="btn-tab-pengeluaran"
                  type="button"
                  onClick={() => {
                    setType('keluar');
                    setValidationError(null);
                  }}
                  className={`py-2 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
                    type === 'keluar'
                      ? 'bg-neutral-900 text-white shadow-xs'
                      : 'text-neutral-500 hover:bg-neutral-200/50'
                  }`}
                >
                  Pengeluaran
                </button>
                <button
                  id="btn-tab-pindah-saldo"
                  type="button"
                  onClick={() => {
                    setType('transfer');
                    setValidationError(null);
                  }}
                  className={`py-2 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
                    type === 'transfer'
                      ? 'bg-neutral-900 text-white shadow-xs'
                      : 'text-neutral-500 hover:bg-neutral-200/50'
                  }`}
                >
                  Pindah Saldo
                </button>
              </div>

              {/* OVERVIEW PREVIEW FOR TRANSFER FLOW */}
              {type === 'transfer' && activeWallet && targetWallet && (
                <div id="transfer-visual-flow" className="flex items-center justify-center gap-3 p-3 bg-neutral-50 border border-neutral-100 rounded-2xl">
                  <div className="flex flex-col items-center text-center p-2 bg-white rounded-xl border border-neutral-100 flex-1 min-w-0">
                    <span className="text-[9px] uppercase tracking-wider text-neutral-400 font-bold mb-1">Dari</span>
                    <span className="font-semibold text-xs text-neutral-900 truncate w-full">{activeWallet.nama_dompet}</span>
                    <span className="text-[10px] text-neutral-500 font-mono mt-0.5">{formatRupiah(activeWallet.saldo_saat_ini, true)}</span>
                  </div>
                  <div className="p-2 bg-neutral-900 text-white rounded-full">
                    <ArrowRight size={14} />
                  </div>
                  <div className="flex flex-col items-center text-center p-2 bg-white rounded-xl border border-neutral-100 flex-1 min-w-0">
                    <span className="text-[9px] uppercase tracking-wider text-neutral-400 font-bold mb-1">Tujuan</span>
                    <span className="font-semibold text-xs text-neutral-900 truncate w-full">{targetWallet.nama_dompet}</span>
                    <span className="text-[10px] text-neutral-500 font-mono mt-0.5">{formatRupiah(targetWallet.saldo_saat_ini, true)}</span>
                  </div>
                </div>
              )}

              {/* INPUT DISPLAY NOMINAL */}
              <div id="trx-amount-input-display" className="text-center py-2 border-b border-neutral-150">
                <span className="text-[10px] uppercase tracking-wider font-extrabold text-neutral-400 block mb-1">Nominal Transaksi</span>
                <span className={`text-4xl font-extrabold font-mono tracking-tight transition-colors ${
                  type === 'masuk' ? 'text-emerald-500' : type === 'keluar' ? 'text-rose-500' : 'text-neutral-800'
                }`}>
                  {formatRupiah(numericAmount)}
                </span>
              </div>

              {/* VALIDATION WARNING ERROR BANNER */}
              {validationError && (
                <div id="trx-validation-error-banner" className={`p-4 rounded-xl flex items-start gap-2.5 border text-xs leading-relaxed ${
                  validationError.startsWith('❌') ? 'bg-red-50 border-red-200 text-red-700' : 'bg-amber-50 border-amber-200 text-amber-800'
                }`}>
                  <AlertTriangle size={16} className="shrink-0 mt-0.5" />
                  <span>{validationError}</span>
                </div>
              )}

              {/* CUSTOM KEYPAD DRAWER UNIT */}
              <div id="trx-keypad-wrapper" className="my-1 shrink-0">
                <Keypad onKeyPress={handleKeyPress} />
              </div>

              {/* SELECT WALLET INPUT */}
              <div id="trx-wallet-select-container">
                <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 flex items-center gap-1 mb-2">
                  <Wallet size={12} />
                  <span>{type === 'transfer' ? 'Pilih Dompet Asal' : 'Pilih Dompet'}</span>
                </label>
                <div id="trx-wallet-option-grid" className="grid grid-cols-2 gap-2">
                  {wallets.map((w) => {
                    const isSelected = selectedWalletId === w.id_dompet;
                    return (
                      <button
                        key={`select-wallet-${w.id_dompet}`}
                        id={`btn-select-wallet-${w.id_dompet}`}
                        type="button"
                        onClick={() => {
                          setSelectedWalletId(w.id_dompet);
                          if (type === 'transfer' && w.id_dompet === selectedTargetWalletId) {
                            // Automatically swap or select another target to avoid self transfers
                            const other = wallets.find(ol => ol.id_dompet !== w.id_dompet);
                            if (other) setSelectedTargetWalletId(other.id_dompet);
                          }
                        }}
                        className={`p-3.5 rounded-xl border text-left flex flex-col justify-between transition-all relative cursor-pointer ${
                          isSelected
                            ? 'border-neutral-900 bg-neutral-900 text-white'
                            : 'border-neutral-200 bg-white hover:border-neutral-300'
                        }`}
                      >
                        <div className="flex justify-between items-start w-full mb-1">
                          <span className={`text-xs font-bold truncate ${isSelected ? 'text-white' : 'text-neutral-800'}`}>
                            {w.nama_dompet}
                          </span>
                          {isSelected && (
                            <div className="w-4 h-4 bg-white rounded-full flex items-center justify-center text-neutral-900 shrink-0 scale-90">
                              <Check size={10} className="stroke-[3]" />
                            </div>
                          )}
                        </div>
                        <span className={`text-[9px] font-mono font-semibold mt-0.5 ${isSelected ? 'text-neutral-300' : 'text-neutral-400'}`}>
                          Saldo: {formatRupiah(w.saldo_saat_ini, true)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* SELECT TARGET WALLET (ONLY FOR TRANSFERS) */}
              {type === 'transfer' && (
                <div id="trx-target-wallet-select-container">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 flex items-center gap-1 mb-2">
                    <ArrowRightLeft size={12} />
                    <span>Pilih Dompet Tujuan</span>
                  </label>
                  <div id="trx-target-wallet-option-grid" className="grid grid-cols-2 gap-2">
                    {wallets.map((w) => {
                      const isSelected = selectedTargetWalletId === w.id_dompet;
                      const isDisabled = selectedWalletId === w.id_dompet;
                      return (
                        <button
                          key={`select-target-wallet-${w.id_dompet}`}
                          id={`btn-select-target-wallet-${w.id_dompet}`}
                          type="button"
                          disabled={isDisabled}
                          onClick={() => setSelectedTargetWalletId(w.id_dompet)}
                          className={`p-3.5 rounded-xl border text-left flex flex-col justify-between transition-all relative cursor-pointer ${
                            isDisabled ? 'opacity-30 cursor-not-allowed bg-neutral-50 border-neutral-100' :
                            isSelected
                              ? 'border-neutral-900 bg-neutral-900 text-white'
                              : 'border-neutral-200 bg-white hover:border-neutral-300'
                          }`}
                        >
                          <div className="flex justify-between items-start w-full mb-1">
                            <span className={`text-xs font-bold truncate ${isSelected ? 'text-white' : 'text-neutral-800'}`}>
                              {w.nama_dompet}
                            </span>
                            {isSelected && (
                              <div className="w-4 h-4 bg-white rounded-full flex items-center justify-center text-neutral-900 shrink-0 scale-90">
                                <Check size={10} className="stroke-[3]" />
                              </div>
                            )}
                          </div>
                          <span className={`text-[9px] font-mono font-semibold mt-0.5 ${isSelected ? 'text-neutral-300' : 'text-neutral-400'}`}>
                            Saldo: {formatRupiah(w.saldo_saat_ini, true)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* SELECT CATEGORY (FOR IN/OUT ONLY) */}
              {type !== 'transfer' && (
                <div id="trx-category-select-container">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 block mb-2">
                    Pilih Kategori
                  </label>
                  <div id="trx-category-option-grid" className="grid grid-cols-4 gap-2">
                    {filteredCategories.map((c) => {
                      const isSelected = selectedCategoryId === c.id_kategori;
                      return (
                        <button
                          key={`select-cat-${c.id_kategori}`}
                          id={`btn-select-cat-${c.id_kategori}`}
                          type="button"
                          onClick={() => setSelectedCategoryId(c.id_kategori)}
                          className={`flex flex-col items-center justify-center p-2 rounded-xl border transition-all text-center gap-1.5 active:scale-95 select-none cursor-pointer ${
                            isSelected
                              ? 'border-neutral-900 bg-neutral-900 text-white ring-1 ring-neutral-900 shadow-xs'
                              : 'border-neutral-100 bg-neutral-50 hover:bg-neutral-100'
                          }`}
                        >
                          <div className={`p-2 rounded-full border ${isSelected ? 'bg-neutral-800 text-white' : c.warna} shadow-3xs`}>
                            <DynamicIcon name={c.icon} className="w-4 h-4 font-bold" />
                          </div>
                          <span className={`text-[9px] font-bold leading-tight line-clamp-1 w-full px-0.5 ${isSelected ? 'text-white' : 'text-neutral-700'}`}>
                            {c.nama_kategori}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* NOTES / CATATAN */}
              <div id="trx-notes-container">
                <label htmlFor="input-trx-catatan-label" className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 flex items-center gap-1 mb-2">
                  <Edit2 size={12} />
                  <span>Catatan (Opsional)</span>
                </label>
                <input
                  id="input-trx-catatan-field"
                  type="text"
                  placeholder="Contoh: Makan siang nasi goreng, Token listrik"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="w-full text-xs py-2.5 px-3 border border-neutral-200 rounded-xl focus:outline-hidden focus:border-neutral-950 focus:ring-1 focus:ring-neutral-250 transition-all text-neutral-800 bg-neutral-50/50 font-semibold"
                />
              </div>

              {/* DATE / TANGGAL PICKER WITH QUICK TOGGLES */}
              <div id="trx-date-container">
                <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 flex items-center gap-1 mb-2">
                  <Calendar size={12} />
                  <span>Tanggal Transaksi</span>
                </label>
                <div className="flex gap-2 mb-2">
                  <button
                    id="btn-date-quick-today"
                    type="button"
                    onClick={() => setDate(new Date().toISOString().substring(0, 10))}
                    className={`py-1.5 px-3 text-[10px] font-bold uppercase tracking-wider rounded-lg border transition-all cursor-pointer ${
                      date === new Date().toISOString().substring(0, 10)
                        ? 'bg-neutral-900 border-neutral-900 text-white shadow-xs'
                        : 'bg-neutral-55 border-neutral-200 text-neutral-500 hover:bg-neutral-100'
                    }`}
                  >
                    Hari ini
                  </button>
                  <button
                    id="btn-date-quick-yesterday"
                    type="button"
                    onClick={() => {
                      const yest = new Date();
                      yest.setDate(yest.getDate() - 1);
                      setDate(yest.toISOString().substring(0, 10));
                    }}
                    className={`py-1.5 px-3 text-[10px] font-bold uppercase tracking-wider rounded-lg border transition-all cursor-pointer ${
                      date === new Date(Date.now() - 86400000).toISOString().substring(0, 10)
                        ? 'bg-neutral-900 border-neutral-900 text-white shadow-xs'
                        : 'bg-neutral-55 border-neutral-200 text-neutral-500 hover:bg-neutral-100'
                    }`}
                  >
                    Kemarin
                  </button>
                </div>
                <input
                  id="input-trx-date-field"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full text-xs py-2.5 px-3 border border-neutral-200 rounded-xl focus:outline-hidden focus:border-neutral-950 focus:ring-1 focus:ring-neutral-250 transition-all text-neutral-800 bg-neutral-50/50 font-mono font-semibold"
                />
              </div>

              {/* SAVE BUTTON */}
              <div className="pt-2">
                <button
                  id="btn-submit-transaction-form"
                  type="submit"
                  disabled={numericAmount <= 0 || (type !== 'masuk' && activeWallet && numericAmount > activeWallet.saldo_saat_ini)}
                  className={`w-full py-3.5 rounded-xl font-bold text-xs tracking-wider uppercase transition-all active:scale-98 ${
                    numericAmount <= 0 || (type !== 'masuk' && activeWallet && numericAmount > activeWallet.saldo_saat_ini)
                      ? 'bg-neutral-200 text-neutral-400 cursor-not-allowed'
                      : 'bg-neutral-900 hover:bg-neutral-850 text-white shadow-2xs cursor-pointer'
                  }`}
                >
                  Simpan Transaksi
                </button>
              </div>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
