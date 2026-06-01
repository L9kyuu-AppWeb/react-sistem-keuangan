/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Dompet } from '../types';
import { formatRupiah } from '../utils';
import { Plus, Check, Landmark, Wallet, Coins, Trash2 } from 'lucide-react';

interface WalletsTabProps {
  wallets: Dompet[];
  onAddWallet: (walletData: Omit<Dompet, 'id_dompet' | 'saldo_saat_ini'>) => void;
  onDeleteWallet: (walletId: number) => void;
  id?: string;
}

const DESIGNER_GRADIENTS = [
  { id: 'blue', name: 'BCA Blue', class: 'bg-blue-600 text-white' },
  { id: 'sky', name: 'Dana Sky', class: 'bg-sky-400 text-white' },
  { id: 'emerald', name: 'Tunai Green', class: 'bg-emerald-600 text-white' },
  { id: 'purple', name: 'Slate Gray', class: 'bg-zinc-600 text-white' },
  { id: 'sunset', name: 'Sunset Orange', class: 'bg-orange-500 text-white' },
  { id: 'carbon', name: 'Obsidian Black', class: 'bg-neutral-900 text-white' }
];

export const WalletsTab: React.FC<WalletsTabProps> = ({
  wallets,
  onAddWallet,
  onDeleteWallet,
  id
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [namaDompet, setNamaDompet] = useState('');
  const [saldoAwalStr, setSaldoAwalStr] = useState('');
  const [selectedGradient, setSelectedGradient] = useState(DESIGNER_GRADIENTS[0].class);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const nameClean = namaDompet.trim();
    if (!nameClean) {
      setErrorMsg('Nama dompet wajib diisi.');
      return;
    }

    if (wallets.some(w => w.nama_dompet.toLowerCase() === nameClean.toLowerCase())) {
      setErrorMsg('Dompet dengan nama yang sama sudah terdaftar.');
      return;
    }

    const initialBal = parseInt(saldoAwalStr, 10) || 0;
    if (initialBal < 0) {
      setErrorMsg('Saldo awal tidak boleh minus.');
      return;
    }

    onAddWallet({
      nama_dompet: nameClean,
      saldo_awal: initialBal,
      warna: selectedGradient
    });

    // Reset Form
    setNamaDompet('');
    setSaldoAwalStr('');
    setSelectedGradient(DESIGNER_GRADIENTS[0].class);
    setShowAddForm(false);
  };

  const getWalletIcon = (name: string) => {
    const n = name.toLowerCase();
    if (n.includes('bca') || n.includes('rekening') || n.includes('bank')) {
      return <Landmark className="w-5 h-5 text-neutral-800" />;
    }
    if (n.includes('dana') || n.includes('gopay') || n.includes('wallet')) {
      return <Wallet className="w-5 h-5 text-neutral-800" />;
    }
    return <Coins className="w-5 h-5 text-neutral-800" />;
  };

  return (
    <div id={id || "wallets-tab-container"} className="space-y-6 pb-24 px-6">
      
      {/* 1. SEAMLESS ACCORDION FORM TO CREATE NEW WALLET */}
      <div id="add-wallet-accordion-container" className="mt-4">
        {!showAddForm ? (
          <button
            id="btn-trigger-add-wallet-form"
            onClick={() => setShowAddForm(true)}
            className="w-full py-3.5 px-4 bg-white border border-neutral-200 border-dashed rounded-2xl flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-wider text-neutral-700 hover:border-neutral-900 hover:text-neutral-900 transition-all cursor-pointer active:scale-99 shadow-2xs"
          >
            <Plus size={16} />
            <span>Tambah Dompet Baru</span>
          </button>
        ) : (
          <form onSubmit={handleSubmit} className="bg-white border border-neutral-150 p-5 rounded-3xl space-y-4 shadow-2xs">
            <div className="flex justify-between items-center border-b border-neutral-100 pb-2.5">
              <span className="text-xs font-extrabold uppercase tracking-widest text-neutral-800">Form Dompet Baru</span>
              <button
                id="btn-cancel-add-wallet"
                type="button"
                onClick={() => {
                  setShowAddForm(false);
                  setErrorMsg(null);
                }}
                className="text-xs text-rose-500 font-bold uppercase tracking-wider cursor-pointer"
              >
                Batal
              </button>
            </div>

            {errorMsg && (
              <div id="add-wallet-error-msg" className="p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl font-semibold leading-relaxed">
                {errorMsg}
              </div>
            )}

            {/* Nama Dompet */}
            <div className="space-y-1.5">
              <label htmlFor="input-wallet-name" className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest pl-0.5">Nama Dompet</label>
              <input
                id="input-wallet-name"
                type="text"
                maxLength={40}
                placeholder="Contoh: Dompet Utama, Kantong Parkir, BCA"
                value={namaDompet}
                onChange={(e) => setNamaDompet(e.target.value)}
                className="w-full text-xs py-2.5 px-3 bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-hidden focus:border-neutral-950 focus:ring-1 focus:ring-neutral-250 placeholder:text-neutral-400 text-neutral-800 font-semibold"
                required
              />
            </div>

            {/* Saldo Awal */}
            <div className="space-y-1.5">
              <label htmlFor="input-wallet-balance" className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest pl-0.5">Saldo Awal (Rp)</label>
              <input
                id="input-wallet-balance"
                type="number"
                placeholder="0"
                min="0"
                value={saldoAwalStr}
                onChange={(e) => setSaldoAwalStr(e.target.value)}
                className="w-full text-xs py-2.5 px-3 bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-hidden focus:border-neutral-950 focus:ring-1 focus:ring-neutral-250 placeholder:text-neutral-400 text-neutral-800 font-mono font-semibold"
                required
              />
            </div>

            {/* Designer Gradients selections */}
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-neutral-450 uppercase tracking-widest pl-0.5">Desain Tema Kartu</label>
              <div className="grid grid-cols-3 gap-2" id="gradient-presets-grid">
                {DESIGNER_GRADIENTS.map((grad) => {
                  const isSelected = selectedGradient === grad.class;
                  return (
                    <button
                      key={`grad-btn-${grad.id}`}
                      id={`btn-select-preset-${grad.id}`}
                      type="button"
                      onClick={() => setSelectedGradient(grad.class)}
                      className={`h-11 rounded-lg ${grad.class} flex items-center justify-center relative cursor-pointer active:scale-95 transition-all text-center p-1 border ${
                        isSelected ? 'ring-2 ring-neutral-900 border-white' : 'border-neutral-100'
                      }`}
                    >
                      <span className="text-[9px] font-bold tracking-tight leading-none truncate max-w-full px-0.5">
                        {grad.name}
                      </span>
                      {isSelected && (
                        <div className="absolute top-1 right-1 w-3.5 h-3.5 bg-neutral-900 rounded-full flex items-center justify-center text-white scale-90 border border-white/20">
                          <Check size={9} className="stroke-[3]" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              id="btn-submit-wallet"
              type="submit"
              className="w-full py-3 bg-neutral-900 hover:bg-neutral-850 font-bold text-white text-xs tracking-wider rounded-xl uppercase active:scale-99 transition-all cursor-pointer"
            >
              Simpan Dompet
            </button>
          </form>
        )}
      </div>

      {/* 2. ALL ACTIVE WALLETS SUMMARY GRID LISTING */}
      <div id="all-wallets-summary-wrapper" className="space-y-3.5">
        <span className="text-[10px] font-extrabold text-neutral-500 uppercase tracking-widest block pl-1">
          Daftar Rekening & Dompet ({wallets.length})
        </span>

        <div className="grid grid-cols-1 gap-3.5" id="all-wallets-rows-grid">
          {wallets.map((w) => (
            <div
              key={`wallet-row-${w.id_dompet}`}
              id={`wallet-row-${w.id_dompet}`}
              className="bg-white border border-neutral-100 rounded-2xl p-4 shadow-2xs flex flex-col gap-3 relative overflow-hidden"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="p-2.5 bg-neutral-50 rounded-xl border border-neutral-100 shrink-0">
                    {getWalletIcon(w.nama_dompet)}
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-neutral-900 truncate">{w.nama_dompet}</h4>
                    <span className="text-[9px] font-bold text-neutral-450 tracking-wider font-mono">
                      Saldo Awal: {formatRupiah(w.saldo_awal)}
                    </span>
                  </div>
                </div>

                {/* Subtitle balance display */}
                <div className="text-right shrink-0 font-mono">
                  <p className="text-sm font-bold text-neutral-900 leading-none">{formatRupiah(w.saldo_saat_ini)}</p>
                  <span className="text-[8px] font-bold text-neutral-400 uppercase mr-1">Rupiah IDR</span>
                </div>
              </div>

              {/* Designer Card Mini Preview & Delete Actions */}
              <div className="flex justify-between items-center bg-neutral-50 p-2 border border-neutral-100 rounded-xl">
                <div className="flex items-center gap-2">
                  <div className={`w-8 h-4 rounded-sm ${w.warna || 'bg-neutral-800'} border border-white/20`} />
                  <span className="text-[10px] font-bold text-neutral-500">Palet Warna Kartu</span>
                </div>

                {/* Delete Wallet Button: Only allow deletion if they have MORE than 1 wallet! */}
                {wallets.length > 1 ? (
                  <button
                    id={`btn-delete-wallet-${w.id_dompet}`}
                    type="button"
                    onClick={() => {
                      if (confirm(`Apakah Anda yakin ingin menghapus dompet "${w.nama_dompet}"? Tindakan ini akan menghapus juga relasi transaksi yang terkait dengannya.`)) {
                        onDeleteWallet(w.id_dompet);
                      }
                    }}
                    className="p-1 px-2 hover:bg-rose-50 text-rose-500 border border-transparent hover:border-rose-100 rounded-lg text-[10px] font-semibold flex items-center gap-1 cursor-pointer active:scale-95 transition-all"
                  >
                    <Trash2 size={11} />
                    <span>Hapus</span>
                  </button>
                ) : (
                  <span className="text-[9px] font-bold uppercase tracking-wider text-neutral-400">Dompet Utama</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
