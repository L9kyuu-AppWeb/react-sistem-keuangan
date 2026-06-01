/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Dompet, Kategori, Transaksi } from './types';
import { INITIAL_WALLETS, INITIAL_CATEGORIES, INITIAL_TRANSACTIONS } from './data';
import { HomeTab } from './components/HomeTab';
import { AnalysisTab } from './components/AnalysisTab';
import { HistoryTab } from './components/HistoryTab';
import { WalletsTab } from './components/WalletsTab';
import { BottomNav } from './components/BottomNav';
import { TransactionForm } from './components/TransactionForm';
import { SettingsModal } from './components/SettingsModal';
import { Sparkles, Trash2, RefreshCw, AlertCircle, TrendingUp, HelpCircle, CalendarDays, Settings } from 'lucide-react';
import { formatRupiah } from './utils';

export default function App() {
  // Navigation Tabs Configuration
  const [activeTab, setActiveTab] = useState<'home' | 'analysis' | 'history' | 'wallets'>('home');

  // Persistence States
  const [wallets, setWallets] = useState<Dompet[]>([]);
  const [categories, setCategories] = useState<Kategori[]>(INITIAL_CATEGORIES);
  const [transactions, setTransactions] = useState<Transaksi[]>([]);

  // Selected Wallet for Home Carousel
  const [selectedWalletId, setSelectedWalletId] = useState<number>(1);

  // Bottom Sheet Form Trigger States
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [addInitialType, setAddInitialType] = useState<'masuk' | 'keluar' | 'transfer'>('keluar');

  // Billing cycle configuration settings (Default starts on day 1 of the month)
  const [billingCycleStartDay, setBillingCycleStartDay] = useState<number>(() => {
    const saved = localStorage.getItem('multi_wallet_billing_cycle_start_day');
    return saved ? Number(saved) : 1;
  });

  // Modal toggle states
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Toast/Feedback indicator states
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const handleSaveBillingCycle = (day: number) => {
    setBillingCycleStartDay(day);
    localStorage.setItem('multi_wallet_billing_cycle_start_day', day.toString());
    triggerToast(`📅 Siklus bulanan berhasil diubah ke tanggal ${day}.`);
  };

  // Trigger brief alert toasts
  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // 1. Initial State Hydration on Module Mount
  useEffect(() => {
    const savedWallets = localStorage.getItem('multi_wallet_wallets');
    const savedTransactions = localStorage.getItem('multi_wallet_transactions');

    if (savedWallets && savedTransactions) {
      try {
        const parsedWallets = JSON.parse(savedWallets);
        const parsedTrxs = JSON.parse(savedTransactions);
        setWallets(parsedWallets);
        setTransactions(parsedTrxs);
        if (parsedWallets.length > 0) {
          setSelectedWalletId(parsedWallets[0].id_dompet);
        }
      } catch (err) {
        // Fallback to defaults on corrupt parse
        setWallets(INITIAL_WALLETS);
        setTransactions(INITIAL_TRANSACTIONS);
      }
    } else {
      // First boot default seeds
      setWallets(INITIAL_WALLETS);
      setTransactions(INITIAL_TRANSACTIONS);
      localStorage.setItem('multi_wallet_wallets', JSON.stringify(INITIAL_WALLETS));
      localStorage.setItem('multi_wallet_transactions', JSON.stringify(INITIAL_TRANSACTIONS));
    }
  }, []);

  // Save states helper
  const commitStates = (updatedWallets: Dompet[], updatedTrxs: Transaksi[]) => {
    setWallets(updatedWallets);
    setTransactions(updatedTrxs);
    localStorage.setItem('multi_wallet_wallets', JSON.stringify(updatedWallets));
    localStorage.setItem('multi_wallet_transactions', JSON.stringify(updatedTrxs));
  };

  // RESET ENGINE: Clear local storage and seed defaults
  const handleResetToDefaults = () => {
    if (confirm('Apakah Anda ingin memulihkan data demo awal? Semua modifikasi saldo saat ini Anda akan dihapus.')) {
      setWallets(INITIAL_WALLETS);
      setTransactions(INITIAL_TRANSACTIONS);
      setSelectedWalletId(INITIAL_WALLETS[0].id_dompet);
      localStorage.setItem('multi_wallet_wallets', JSON.stringify(INITIAL_WALLETS));
      localStorage.setItem('multi_wallet_transactions', JSON.stringify(INITIAL_TRANSACTIONS));
      triggerToast('🔄 Data demo dipulihkan ke posisi semula.');
    }
  };

  // 2. TRANSACTIONS SAVE HANDLER (UPDATING BALANCES ACCORDING TO DOUBLE-CHECK LEDGER LAWS)
  const handleSaveTransaction = (trxData: Partial<Transaksi>) => {
    const amount = trxData.jumlah || 0;
    const type = trxData.jenis_transaksi || 'keluar';
    const sourceId = trxData.id_dompet || 0;
    const targetId = trxData.id_dompet_tujuan || 0;

    const nextWallets = wallets.map(w => {
      let nextBalance = w.saldo_saat_ini;
      
      if (type === 'masuk') {
        if (w.id_dompet === sourceId) {
          nextBalance += amount;
        }
      } else if (type === 'keluar') {
        if (w.id_dompet === sourceId) {
          nextBalance -= amount;
        }
      } else if (type === 'transfer') {
        if (w.id_dompet === sourceId) {
          nextBalance -= amount;
        }
        if (w.id_dompet === targetId) {
          nextBalance += amount;
        }
      }
      return {
        ...w,
        saldo_saat_ini: nextBalance
      };
    });

    // Create record
    const nextTrxId = (transactions.length > 0 ? Math.max(...transactions.map(t => t.id_transaksi)) : 0) + 1;
    const freshTrx: Transaksi = {
      id_transaksi: nextTrxId,
      id_dompet: sourceId,
      id_dompet_tujuan: type === 'transfer' ? targetId : undefined,
      id_kategori: trxData.id_kategori,
      jenis_transaksi: type,
      jumlah: amount,
      catatan: trxData.catatan,
      tanggal: trxData.tanggal || new Date().toISOString()
    };

    const nextTrxs = [freshTrx, ...transactions];
    commitStates(nextWallets, nextTrxs);
    
    // Set view to focus that wallet
    setSelectedWalletId(sourceId);

    // Toast alert message
    if (type === 'masuk') {
      triggerToast(`✅ Berhasil mencatat pemasukan sebesar ${formatRupiah(amount, true)}`);
    } else if (type === 'keluar') {
      triggerToast(`✅ Berhasil mencatat pengeluaran sebesar ${formatRupiah(amount, true)}`);
    } else {
      triggerToast(`⇄ Berhasil memindahkan saldo sebesar ${formatRupiah(amount, true)}`);
    }
  };

  // 3. TRANSACTION DELETION (REVERSING CORRESPONDING BALANCES IN MULTI WALLETS)
  const handleDeleteTransaction = (trxId: number) => {
    const targetTrx = transactions.find(t => t.id_transaksi === trxId);
    if (!targetTrx) return;

    const sourceId = targetTrx.id_dompet;
    const targetId = targetTrx.id_dompet_tujuan;
    const amount = targetTrx.jumlah;
    const type = targetTrx.jenis_transaksi;

    // Run Reverse Balance calculations
    const reversedWallets = wallets.map(w => {
      let nextBalance = w.saldo_saat_ini;
      
      if (type === 'masuk') {
        if (w.id_dompet === sourceId) {
          nextBalance -= amount; // Subtract it back
        }
      } else if (type === 'keluar') {
        if (w.id_dompet === sourceId) {
          nextBalance += amount; // Add it back
        }
      } else if (type === 'transfer') {
        if (w.id_dompet === sourceId) {
          nextBalance += amount; // Return to source
        }
        if (targetId && w.id_dompet === targetId) {
          nextBalance -= amount; // Deduct from target
        }
      }
      return {
        ...w,
        saldo_saat_ini: nextBalance
      };
    });

    const nextTrxs = transactions.filter(t => t.id_transaksi !== trxId);
    commitStates(reversedWallets, nextTrxs);
    triggerToast('🗑️ Transaksi berhasil dihapus & saldo dikoreksi kembali.');
  };

  // 4. WALLET INSERT HANDLER
  const handleAddWallet = (walletData: Omit<Dompet, 'id_dompet' | 'saldo_saat_ini'>) => {
    const nextWalletId = (wallets.length > 0 ? Math.max(...wallets.map(w => w.id_dompet)) : 0) + 1;
    const newWallet: Dompet = {
      id_dompet: nextWalletId,
      nama_dompet: walletData.nama_dompet,
      saldo_awal: walletData.saldo_awal,
      saldo_saat_ini: walletData.saldo_awal,
      warna: walletData.warna
    };

    const nextWallets = [...wallets, newWallet];
    commitStates(nextWallets, transactions);
    setSelectedWalletId(nextWalletId);
    triggerToast(`💳 Dompet "${newWallet.nama_dompet}" berhasil dibuat.`);
  };

  // 5. WALLET DELETION HANDLER
  const handleDeleteWallet = (walletId: number) => {
    // Delete all transaction records tied to this wallet to prevent phantom items
    const nextTrxs = transactions.filter(t => t.id_dompet !== walletId && t.id_dompet_tujuan !== walletId);
    const nextWallets = wallets.filter(w => w.id_dompet !== walletId);

    // Make sure we select another valid wallet
    if (selectedWalletId === walletId && nextWallets.length > 0) {
      setSelectedWalletId(nextWallets[0].id_dompet);
    }
    
    commitStates(nextWallets, nextTrxs);
    triggerToast('🗑️ Dompet & mutasi terkait berhasil dihapus.');
  };

  // Open transaction sheets shortcuts
  const openAddTransaction = (type: 'masuk' | 'keluar' | 'transfer' = 'keluar') => {
    setAddInitialType(type);
    setIsAddOpen(true);
  };

  // Render sub page depending on navigated tabs
  const renderTabContent = () => {
    switch (activeTab) {
      case 'home':
        return (
          <HomeTab
            wallets={wallets}
            transactions={transactions}
            categories={categories}
            selectedWalletId={selectedWalletId}
            onSelectWallet={setSelectedWalletId}
            onNavigateToHistory={() => setActiveTab('history')}
            onNavigateToWallets={() => setActiveTab('wallets')}
            onOpenAddTransaction={openAddTransaction}
            billingCycleStartDay={billingCycleStartDay}
          />
        );
      case 'analysis':
        return (
          <AnalysisTab
            wallets={wallets}
            transactions={transactions}
            categories={categories}
            billingCycleStartDay={billingCycleStartDay}
          />
        );
      case 'history':
        return (
          <HistoryTab
            wallets={wallets}
            transactions={transactions}
            categories={categories}
            onDeleteTransaction={handleDeleteTransaction}
            billingCycleStartDay={billingCycleStartDay}
          />
        );
      case 'wallets':
        return (
          <WalletsTab
            wallets={wallets}
            onAddWallet={handleAddWallet}
            onDeleteWallet={handleDeleteWallet}
          />
        );
      default:
        return null;
    }
  };

  // Tab translations label
  const getTabTitle = () => {
    switch (activeTab) {
      case 'home': return 'Ringkasan Keuangan';
      case 'analysis': return 'Analisis Keuangan';
      case 'history': return 'Riwayat Mutasi';
      case 'wallets': return 'Kelola Dompet';
    }
  };

  return (
    <div id="app-root-simulator-wrapper" className="min-h-screen bg-neutral-100 flex items-center justify-center font-sans tracking-tight antialiased p-0 md:p-8 select-none">
      <div className="w-full max-w-5xl flex flex-col lg:flex-row items-center justify-center gap-12 px-4 md:px-0">
        
        {/* Device wrapper mockup - simulates phone in desktop browser, full screen on mobile */}
        <div
          id="app-device-frame"
          className="w-full h-screen md:h-[730px] md:w-[375px] bg-white rounded-none md:rounded-[48px] shadow-2xl md:border-[8px] md:border-neutral-900 relative overflow-hidden flex flex-col shrink-0"
        >
          
          {/* Simulated status bar */}
          <div className="hidden md:flex h-8 w-full items-center justify-between px-8 mt-2 shrink-0 select-none">
            <span className="text-xs font-bold text-neutral-900">09:41</span>
            <div className="flex gap-1.5">
              <div className="w-4 h-4 rounded-full bg-neutral-200"></div>
              <div className="w-4 h-4 rounded-full bg-neutral-200"></div>
            </div>
          </div>
          
          {/* APP BAR HEADER HEADER CHIP MOCKUP FOR DEKSTOP DEVICE WRAPPINGS */}
          <header
            id="app-header-bar"
            className="bg-white shrink-0 sticky top-0 z-30 px-6 pt-3 pb-3 border-b border-neutral-150 flex items-center justify-between"
          >
            <div>
              <span className="text-[9px] uppercase tracking-wider font-extrabold text-neutral-900 block leading-none">Walletify Pro</span>
              <h2 className="text-base font-bold text-neutral-900 mt-1">{getTabTitle()}</h2>
            </div>

            <div className="flex items-center gap-2">
              {/* Settings button trigger */}
              <button
                id="btn-open-settings-modal-trigger"
                onClick={() => setIsSettingsOpen(true)}
                title="Siklus Bulanan"
                className="p-1 px-2 rounded-lg border border-neutral-200 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50 transition-all font-semibold text-[10px] flex items-center gap-1 active:scale-90 cursor-pointer animate-fadeIn"
              >
                <CalendarDays size={10} className="stroke-[2.5]" />
                <span>Siklus: Tgl {billingCycleStartDay}</span>
              </button>

              {/* Soft Reset helper trigger */}
              <button
                id="btn-global-reset-state"
                onClick={handleResetToDefaults}
                title="Reset as demo data"
                className="p-1 px-2.5 rounded-lg border border-neutral-200 text-neutral-450 hover:text-neutral-900 hover:bg-neutral-50 transition-all font-semibold text-[10px] flex items-center gap-1 active:scale-90 cursor-pointer"
              >
                <RefreshCw size={10} className="stroke-[2.5]" />
                <span>Reset Demo</span>
              </button>
            </div>
          </header>

          {/* FEEDBACK FLOATING ALERT NOTIFICATION TOAST */}
          {toastMessage && (
            <div
              id="toast-global-notification"
              className="absolute top-18 left-4 right-4 bg-neutral-900/95 backdrop-blur-md text-white py-3 px-4 rounded-xl text-xs font-semibold shadow-lg shadow-black/20 text-center z-50 flex items-center justify-center gap-1.5 animate-fadeIn"
            >
              <Sparkles size={13} className="text-amber-400 shrink-0" />
              <span className="truncate">{toastMessage}</span>
            </div>
          )}

          {/* MAIN BODY CONTENTS AREA WITH ABSOLUTE BOUNDING */}
          <main
            id="app-scrollable-viewport"
            className="flex-1 overflow-y-auto bg-neutral-50/30 scrollbar-none pb-2"
          >
            {renderTabContent()}
          </main>

          {/* BOTTOM NAV BAR */}
          <BottomNav
            activeTab={activeTab}
            onChangeTab={setActiveTab}
            onOpenAddTransaction={() => openAddTransaction('keluar')}
          />

          {/* SECURE MONTH CYCLE SETTINGS DIALOG */}
          <SettingsModal
            isOpen={isSettingsOpen}
            onClose={() => setIsSettingsOpen(false)}
            startDay={billingCycleStartDay}
            onSave={handleSaveBillingCycle}
          />

          {/* TRANSACTION ENTRY FORM DIALOG (BOTTOM SHEET SLIDING IN/OUT BASED) */}
          <TransactionForm
            isOpen={isAddOpen}
            onClose={() => setIsAddOpen(false)}
            wallets={wallets}
            categories={categories}
            onSave={handleSaveTransaction}
            initialType={addInitialType}
          />

          {/* Simulated Home Indicator bar */}
          <div className="hidden md:block absolute bottom-1 left-1/2 -translate-x-1/2 w-32 h-1 bg-neutral-200 rounded-full"></div>

        </div>

        {/* Promo / Info Sidebar on Desktop */}
        <div id="desktop-promo-banner" className="hidden lg:block max-w-sm">
          <div className="mb-6">
            <span className="bg-neutral-900 text-white px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest">Walletify Pro</span>
            <h2 className="text-4xl font-light text-neutral-800 mt-4 leading-tight">Manajemen Keuangan<br /><span className="font-bold">Satu Genggaman.</span></h2>
          </div>
          <div className="space-y-6 text-neutral-600">
            <div className="flex gap-4">
              <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center shadow-xs shrink-0 border border-neutral-200">📱</div>
              <p className="text-sm"><strong>Mobile-First Design:</strong> Antarmuka dioptimalkan untuk navigasi satu jempol dengan Bottom Navigation Bar.</p>
            </div>
            <div className="flex gap-4">
              <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center shadow-xs shrink-0 border border-neutral-200">🏦</div>
              <p className="text-sm"><strong>Multi-Wallet Architecture:</strong> Kelola saldo di berbagai pos (BCA, Dana, Tunai) dengan akurasi real-time.</p>
            </div>
            <div className="flex gap-4">
              <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center shadow-xs shrink-0 border border-neutral-200">🛡️</div>
              <p className="text-sm"><strong>Transfer Simultan:</strong> Logika database 2-baris menjamin konsistensi saat pemindahan saldo antar dompet.</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
