/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Dompet, Kategori, Transaksi } from './types';

export const INITIAL_WALLETS: Dompet[] = [
  {
    id_dompet: 1,
    nama_dompet: 'Rekening BCA',
    saldo_awal: 12500000,
    saldo_saat_ini: 12500000,
    warna: 'bg-gradient-to-br from-blue-700 via-blue-800 to-indigo-900 text-white border-blue-500/30'
  },
  {
    id_dompet: 2,
    nama_dompet: 'E-Wallet Dana',
    saldo_awal: 1250000,
    saldo_saat_ini: 1250000,
    warna: 'bg-gradient-to-br from-sky-400 to-blue-600 text-white border-sky-400/30'
  },
  {
    id_dompet: 3,
    nama_dompet: 'Kantong Tunai',
    saldo_awal: 450000,
    saldo_saat_ini: 450000,
    warna: 'bg-gradient-to-br from-emerald-600 to-teal-800 text-white border-emerald-500/30'
  }
];

export const INITIAL_CATEGORIES: Kategori[] = [
  // Pemasukan
  { id_kategori: 1, nama_kategori: 'Gaji', jenis: 'masuk', icon: 'Briefcase', warna: 'text-emerald-600 bg-emerald-50 border-emerald-100' },
  { id_kategori: 2, nama_kategori: 'Investasi', jenis: 'masuk', icon: 'TrendingUp', warna: 'text-teal-600 bg-teal-50 border-teal-100' },
  { id_kategori: 3, nama_kategori: 'Sampingan', jenis: 'masuk', icon: 'Laptop', warna: 'text-cyan-600 bg-cyan-50 border-cyan-100' },
  { id_kategori: 4, nama_kategori: 'Lainnya (Masuk)', jenis: 'masuk', icon: 'PlusCircle', warna: 'text-stone-600 bg-stone-50 border-stone-100' },
  
  // Pengeluaran
  { id_kategori: 5, nama_kategori: 'Makanan & Minuman', jenis: 'keluar', icon: 'Utensils', warna: 'text-amber-600 bg-amber-50 border-amber-100' },
  { id_kategori: 6, nama_kategori: 'Transportasi', jenis: 'keluar', icon: 'Car', warna: 'text-blue-600 bg-blue-50 border-blue-100' },
  { id_kategori: 7, nama_kategori: 'Belanja', jenis: 'keluar', icon: 'ShoppingBag', warna: 'text-purple-600 bg-purple-50 border-purple-100' },
  { id_kategori: 8, nama_kategori: 'Tagihan & Utilitas', jenis: 'keluar', icon: 'Receipt', warna: 'text-orange-600 bg-orange-50 border-orange-100' },
  { id_kategori: 9, nama_kategori: 'Hiburan', jenis: 'keluar', icon: 'Sparkles', warna: 'text-pink-600 bg-pink-50 border-pink-100' },
  { id_kategori: 10, nama_kategori: 'Pendidikan', jenis: 'keluar', icon: 'GraduationCap', warna: 'text-indigo-600 bg-indigo-50 border-indigo-100' },
  { id_kategori: 11, nama_kategori: 'Lainnya (Keluar)', jenis: 'keluar', icon: 'MinusCircle', warna: 'text-rose-600 bg-rose-50 border-rose-100' }
];

export const INITIAL_TRANSACTIONS: Transaksi[] = [
  {
    id_transaksi: 1,
    id_dompet: 1,
    id_kategori: 1,
    jenis_transaksi: 'masuk',
    jumlah: 15000000,
    catatan: 'Gaji Bulanan Utama',
    tanggal: '2026-05-25T08:00:00.000Z'
  },
  {
    id_transaksi: 2,
    id_dompet: 1,
    id_kategori: 5,
    jenis_transaksi: 'keluar',
    jumlah: 350000,
    catatan: 'Makan malam keluarga',
    tanggal: '2026-05-26T12:30:00.000Z'
  },
  {
    id_transaksi: 3,
    id_dompet: 2,
    id_kategori: 7,
    jenis_transaksi: 'keluar',
    jumlah: 150000,
    catatan: 'Beli kaos polos',
    tanggal: '2026-05-27T10:15:00.000Z'
  },
  {
    id_transaksi: 4,
    id_dompet: 1,
    id_dompet_tujuan: 2,
    jenis_transaksi: 'transfer',
    jumlah: 500000,
    catatan: 'Top up saldo Dana',
    tanggal: '2026-05-28T09:00:00.000Z',
    transfer_group_id: 'trf-1717200000'
  },
  {
    id_transaksi: 5,
    id_dompet: 3,
    id_kategori: 6,
    jenis_transaksi: 'keluar',
    jumlah: 50000,
    catatan: 'Bensin motor',
    tanggal: '2026-05-29T15:45:00.000Z'
  },
  {
    id_transaksi: 6,
    id_dompet: 1,
    id_kategori: 8,
    jenis_transaksi: 'keluar',
    jumlah: 450000,
    catatan: 'Tagihan internet Wifi',
    tanggal: '2026-05-30T07:20:00.000Z'
  },
  {
    id_transaksi: 7,
    id_dompet: 2,
    id_kategori: 9,
    jenis_transaksi: 'keluar',
    jumlah: 85000,
    catatan: 'Tiket nonton bioskop',
    tanggal: '2026-05-31T19:30:00.000Z'
  },
  {
    id_transaksi: 8,
    id_dompet: 1,
    id_kategori: 2,
    jenis_transaksi: 'masuk',
    jumlah: 1200000,
    catatan: 'Dividen Reksa Dana',
    tanggal: '2026-06-01T02:00:00.000Z'
  }
];
