/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState, useEffect } from 'react';
import { Dompet } from '../types';
import { formatRupiah } from '../utils';

interface WalletCardProps {
  wallet: Dompet;
  onCardClick?: (walletId: number) => void;
  isActive?: boolean;
}

export const WalletCard: React.FC<WalletCardProps> = ({ wallet, onCardClick, isActive }) => {
  const n = wallet.nama_dompet.toLowerCase();
  let bgClass = 'bg-neutral-850';
  if (n.includes('bca') || n.includes('rekening') || n.includes('bank')) {
    bgClass = 'bg-blue-600';
  } else if (n.includes('dana') || n.includes('gopay') || n.includes('ovo') || n.includes('digital') || n.includes('wallet')) {
    bgClass = 'bg-sky-400';
  } else if (n.includes('tunai') || n.includes('cash')) {
    bgClass = 'bg-emerald-600';
  }

  return (
    <div
      onClick={() => onCardClick && onCardClick(wallet.id_dompet)}
      className={`relative h-28 w-48 shrink-0 rounded-2xl p-4 text-white flex flex-col justify-between cursor-pointer transition-all snap-center select-none active:scale-95 shadow-md ${bgClass} ${
        isActive ? 'ring-2 ring-neutral-900 ring-offset-2 scale-102 opacity-100 shadow-lg' : 'opacity-65 scale-98'
      }`}
    >
      <div className="flex justify-between items-start">
        <span className="text-[10px] font-bold tracking-wide uppercase opacity-90 truncate max-w-[110px]">
          {wallet.nama_dompet}
        </span>
        <div className="w-5 h-3 bg-white/20 rounded-xs shrink-0" />
      </div>
      <div>
        <p className="text-white/70 text-[9px] uppercase tracking-wider font-semibold">Saldo</p>
        <p className="text-base font-bold font-mono tracking-tight text-white leading-none mt-0.5">
          {formatRupiah(wallet.saldo_saat_ini)}
        </p>
      </div>
    </div>
  );
};

interface WalletCarouselProps {
  wallets: Dompet[];
  selectedWalletId?: number;
  onSelectWallet: (walletId: number) => void;
}

export const WalletCarousel: React.FC<WalletCarouselProps> = ({
  wallets,
  selectedWalletId,
  onSelectWallet
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  // Sync scroll positioning with selectedWalletId changes from parent
  useEffect(() => {
    if (!containerRef.current || wallets.length === 0) return;
    const idx = wallets.findIndex(w => w.id_dompet === selectedWalletId);
    if (idx !== -1 && idx !== activeIndex) {
      const container = containerRef.current;
      const cardWidth = 192 + 16; // w-48 is 192px + gap-4 is 16px
      container.scrollTo({
        left: idx * cardWidth,
        behavior: 'smooth'
      });
      setActiveIndex(idx);
    }
  }, [selectedWalletId, wallets]);

  const handleScroll = () => {
    if (!containerRef.current) return;
    const container = containerRef.current;
    const scrollPosition = container.scrollLeft;
    const cardWidth = 192 + 16; // 192px (w-48) + 16px (gap-4)
    const index = Math.round(scrollPosition / cardWidth);
    if (index >= 0 && index < wallets.length && index !== activeIndex) {
      setActiveIndex(index);
      onSelectWallet(wallets[index].id_dompet);
    }
  };

  return (
    <div id="wallet-carousel-container" className="w-full">
      {/* Card wrapper */}
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="flex overflow-x-auto gap-4 py-3 px-6 snap-x snap-mandatory scrollbar-none [-ms-overflow-style:none] [scrollbar-width:none]"
        style={{ scrollBehavior: 'smooth' }}
      >
        {wallets.map((wallet) => (
          <WalletCard
            key={`carousel-wallet-${wallet.id_dompet}`}
            wallet={wallet}
            isActive={selectedWalletId === wallet.id_dompet}
            onCardClick={onSelectWallet}
          />
        ))}
      </div>

      {/* Pagination bullets indicator */}
      {wallets.length > 1 && (
        <div className="flex justify-center items-center gap-1.5 mt-2" id="wallet-carousel-dots">
          {wallets.map((wallet, idx) => (
            <button
              key={`dot-wallet-${wallet.id_dompet}`}
              id={`btn-wallet-dot-${wallet.id_dompet}`}
              onClick={() => onSelectWallet(wallet.id_dompet)}
              className={`h-1 rounded-full transition-all duration-300 ${
                activeIndex === idx ? 'w-4 bg-neutral-900' : 'w-1 bg-neutral-300 hover:bg-neutral-400'
              }`}
              aria-label={`Go to wallet ${wallet.nama_dompet}`}
            />
          ))}
        </div>
      )}
    </div>
  );
};
