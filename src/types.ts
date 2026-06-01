/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Dompet {
  id_dompet: number;
  nama_dompet: string;
  saldo_awal: number;
  saldo_saat_ini: number;
  warna?: string; // Tailwind color classes for wallet card background
}

export interface Kategori {
  id_kategori: number;
  nama_kategori: string;
  jenis: 'masuk' | 'keluar';
  icon: string; // Lucide icon identifier
  warna: string; // Tailwind badge colors
}

export interface Transaksi {
  id_transaksi: number;
  id_dompet: number; // Dompet yang terpengaruh
  id_kategori?: number; // Kosong jika transfer
  id_dompet_tujuan?: number; // Hanya terisi jika jenis_transaksi = 'transfer'
  jenis_transaksi: 'masuk' | 'keluar' | 'transfer';
  jumlah: number;
  catatan?: string;
  tanggal: string; // ISO datetime string
  transfer_group_id?: string; // UUID/String untuk menghubungkan 2-baris transfer
}
