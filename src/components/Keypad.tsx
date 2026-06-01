/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Delete } from 'lucide-react';

interface KeypadProps {
  onKeyPress: (key: string) => void;
  id?: string;
}

export const Keypad: React.FC<KeypadProps> = ({ onKeyPress, id }) => {
  const keys = [
    { value: '1', label: '1' },
    { value: '2', label: '2' },
    { value: '3', label: '3' },
    { value: '4', label: '4' },
    { value: '5', label: '5' },
    { value: '6', label: '6' },
    { value: '7', label: '7' },
    { value: '8', label: '8' },
    { value: '9', label: '9' },
    { value: 'C', label: 'C', style: 'text-rose-600 font-bold bg-rose-50/40 hover:bg-rose-50 border-rose-200/50' },
    { value: '0', label: '0' },
    { value: '00', label: '00' },
  ];

  return (
    <div id={id || 'custom-keypad-container'} className="w-full max-w-sm mx-auto p-3 bg-neutral-52 rounded-2xl border border-neutral-150">
      <div className="grid grid-cols-3 gap-2">
        {keys.map((key, idx) => (
          <button
            key={`key-${key.value}-${idx}`}
            id={`btn-keypad-${key.value}`}
            type="button"
            onClick={() => onKeyPress(key.value)}
            className={`h-12 flex items-center justify-center rounded-xl bg-white text-neutral-800 text-sm font-extrabold font-mono border border-neutral-150 active:scale-95 transition-all select-none cursor-pointer ${key.style || 'hover:bg-neutral-50'}`}
          >
            {key.label}
          </button>
        ))}
        {/* Backspace spans all 3 columns or occupies a dedicated styling */}
        <button
          id="btn-keypad-backspace"
          type="button"
          onClick={() => onKeyPress('backspace')}
          className="col-span-3 h-11 flex items-center justify-center rounded-xl bg-neutral-100 text-neutral-700 hover:bg-neutral-200 active:scale-95 transition-all text-[10px] font-bold uppercase tracking-wider border border-neutral-150 gap-2 select-none cursor-pointer"
        >
          <Delete size={14} />
          <span>Hapus</span>
        </button>
      </div>
    </div>
  );
};
