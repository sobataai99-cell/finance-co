/**
 * FinanceCo — data contoh Tahap 1.
 *
 * Perusahaan contoh sengaja generik ("PT Contoh Usaha") dan ditandai
 * DATA CONTOH di mana-mana, supaya mudah diganti di Data Master dengan
 * perusahaan nyata. Bukan perusahaan nyata.
 * PKP aktif (PPN 11% sebagai data master yang bisa diubah),
 * batas persetujuan pembayaran Rp10.000.000, satu perusahaan dulu.
 *
 * Jurnal contoh = 6 contoh jurnal di blueprint + 1 jurnal saldo awal,
 * supaya saldo Bank tidak negatif dan Neraca Saldo seimbang.
 * Angka yang terbukti (lihat scripts/verify-journals.ts):
 * - Neraca Saldo: debit Rp113.450.000 = kredit Rp113.450.000
 * - Laba/Rugi Nov 2026: pendapatan Rp10.000.000 - beban Rp30.700.000
 *   = rugi Rp20.700.000 (wajar untuk data contoh: satu invoice jualan
 *   melawan satu bulan gaji penuh)
 * - Neraca: aset Rp42.230.000 = hutang Rp7.930.000 + modal Rp34.300.000
 */
import type { CoaAccount, Journal } from "./journal";

export const COMPANY = {
  id: "CONTOH",
  name: "PT Contoh Usaha (DATA CONTOH)",
  npwp: "00.000.000.0-000.000 (contoh)",
  address: "Jl. Contoh No. 1 (DATA CONTOH)",
  pkp: true,
  fiscalYearStart: "2026-01-01",
  currency: "IDR",
  isExample: true,
};

export const SETTINGS: Record<string, string> = {
  ppn_rate_pct: "11",
  pph23_rate_pct: "2",
  pph21_note: "Tabel PPh 21 bertingkat — dihitung per karyawan di Tahap 2",
  approval_limit: "10000000",
  company_name: COMPANY.name,
  company_npwp: COMPANY.npwp,
  company_pkp: "true",
};

export const COA: CoaAccount[] = [
  { code: "1101", name: "Kas", group: "aset", normal: "debit" },
  { code: "1102", name: "Bank BCA (Contoh)", group: "aset", normal: "debit" },
  { code: "1103", name: "Piutang Usaha", group: "aset", normal: "debit" },
  { code: "1104", name: "Persediaan", group: "aset", normal: "debit" },
  { code: "1105", name: "PPN Masukan", group: "aset", normal: "debit" },
  { code: "1201", name: "Peralatan", group: "aset", normal: "debit" },
  { code: "1202", name: "Akumulasi Penyusutan Peralatan", group: "aset", normal: "kredit" },
  { code: "2101", name: "Hutang Usaha", group: "hutang", normal: "kredit" },
  { code: "2102", name: "Hutang PPN Keluaran", group: "hutang", normal: "kredit" },
  { code: "2103", name: "Hutang PPh 21", group: "hutang", normal: "kredit" },
  { code: "2104", name: "Hutang PPh 23", group: "hutang", normal: "kredit" },
  { code: "2105", name: "Hutang Gaji", group: "hutang", normal: "kredit" },
  { code: "2201", name: "Hutang Bank", group: "hutang", normal: "kredit" },
  { code: "3101", name: "Modal Disetor", group: "modal", normal: "kredit" },
  { code: "3102", name: "Laba Ditahan", group: "modal", normal: "kredit" },
  { code: "3103", name: "Laba Tahun Berjalan", group: "modal", normal: "kredit" },
  { code: "3201", name: "Prive Pemilik", group: "modal", normal: "debit" },
  { code: "4101", name: "Penjualan Produk", group: "pendapatan", normal: "kredit" },
  { code: "4102", name: "Pendapatan Jasa", group: "pendapatan", normal: "kredit" },
  { code: "4201", name: "Retur Penjualan", group: "pendapatan", normal: "debit" },
  { code: "4901", name: "Pendapatan Lain-lain", group: "pendapatan", normal: "kredit" },
  { code: "5101", name: "Harga Pokok Penjualan", group: "beban", normal: "debit" },
  { code: "6101", name: "Biaya Gaji", group: "beban", normal: "debit" },
  { code: "6102", name: "Biaya Listrik dan Air", group: "beban", normal: "debit" },
  { code: "6103", name: "Biaya Sewa", group: "beban", normal: "debit" },
  { code: "6104", name: "Biaya Transportasi", group: "beban", normal: "debit" },
  { code: "6105", name: "Biaya Penyusutan", group: "beban", normal: "debit" },
  { code: "6106", name: "Biaya Jasa Konsultan", group: "beban", normal: "debit" },
  { code: "6901", name: "Biaya Lain-lain", group: "beban", normal: "debit" },
];

export const COA_GROUP_LABEL: Record<CoaAccount["group"], string> = {
  aset: "Aset — yang dimiliki",
  hutang: "Hutang — yang wajib dibayar",
  modal: "Modal — milik pemilik",
  pendapatan: "Pendapatan — yang dihasilkan",
  beban: "Beban — yang dikeluarkan",
};

/** 6 contoh jurnal blueprint + saldo awal. Semua seimbang (debit = kredit). */
export const JOURNALS: Journal[] = [
  {
    no: "J-2026-000",
    date: "2026-11-01",
    description: "Saldo awal — setoran modal pemilik (Bank Rp50.000.000 + Kas Rp5.000.000)",
    source: "Saldo Awal",
    posted: true,
    lines: [
      { accountCode: "1102", debit: 50000000, credit: 0 },
      { accountCode: "1101", debit: 5000000, credit: 0 },
      { accountCode: "3101", debit: 0, credit: 55000000 },
    ],
  },
  {
    no: "J-2026-001",
    date: "2026-11-05",
    description: "Penjualan ke PT Pelanggan Contoh A — Rp10.000.000 + PPN 11%",
    source: "INV-2026-001",
    posted: true,
    lines: [
      { accountCode: "1103", debit: 11100000, credit: 0 },
      { accountCode: "4101", debit: 0, credit: 10000000 },
      { accountCode: "2102", debit: 0, credit: 1100000 },
    ],
  },
  {
    no: "J-2026-002",
    date: "2026-11-10",
    description: "Pelunasan INV-2026-001 lewat bank",
    source: "INV-2026-001",
    posted: true,
    lines: [
      { accountCode: "1102", debit: 11100000, credit: 0 },
      { accountCode: "1103", debit: 0, credit: 11100000 },
    ],
  },
  {
    no: "J-2026-003",
    date: "2026-11-12",
    description: "Pembelian bahan dari PT Pemasok Bahan Contoh — Rp5.000.000 + PPN 11% (kredit)",
    source: "PB-2026-001",
    posted: true,
    lines: [
      { accountCode: "1104", debit: 5000000, credit: 0 },
      { accountCode: "1105", debit: 550000, credit: 0 },
      { accountCode: "2101", debit: 0, credit: 5550000 },
    ],
  },
  {
    no: "J-2026-004",
    date: "2026-11-15",
    description: "Jasa konsultan Rp4.000.000, dipotong PPh 23 2% (Rp80.000), dibayar Rp3.920.000",
    source: "PB-2026-002",
    posted: true,
    lines: [
      { accountCode: "6106", debit: 4000000, credit: 0 },
      { accountCode: "2104", debit: 0, credit: 80000 },
      { accountCode: "1102", debit: 0, credit: 3920000 },
    ],
  },
  {
    no: "J-2026-005",
    date: "2026-11-30",
    description: "Gaji November 2026 — bruto Rp26.200.000, PPh 21 dipotong Rp1.200.000, dibayar Rp25.000.000",
    source: "Gaji 2026-11",
    posted: true,
    lines: [
      { accountCode: "6101", debit: 26200000, credit: 0 },
      { accountCode: "2103", debit: 0, credit: 1200000 },
      { accountCode: "1102", debit: 0, credit: 25000000 },
    ],
  },
  {
    no: "J-2026-006",
    date: "2026-11-30",
    description: "Penyusutan peralatan November 2026 — Rp500.000",
    source: "Penyesuaian 2026-11",
    posted: true,
    lines: [
      { accountCode: "6105", debit: 500000, credit: 0 },
      { accountCode: "1202", debit: 0, credit: 500000 },
    ],
  },
];

export type CustomerSeed = { name: string; npwp: string; contact: string; termDays: number; creditLimit: number };
export const CUSTOMERS: CustomerSeed[] = [
  { name: "PT Pelanggan Contoh A", npwp: "01.111.111.1-111.000 (contoh)", contact: "Budi — 0812-0000-0001 (contoh)", termDays: 30, creditLimit: 50000000 },
  { name: "Toko Pelanggan Contoh B", npwp: "02.222.222.2-222.000 (contoh)", contact: "Sari — 0812-0000-0002 (contoh)", termDays: 14, creditLimit: 20000000 },
];

export type SupplierSeed = { name: string; npwp: string; contact: string; termDays: number };
export const SUPPLIERS: SupplierSeed[] = [
  { name: "PT Pemasok Bahan Contoh", npwp: "03.333.333.3-333.000 (contoh)", contact: "Agen — 0812-0000-0003 (contoh)", termDays: 30 },
  { name: "CV Jasa Konsultan Contoh", npwp: "04.444.444.4-444.000 (contoh)", contact: "Konsultan — 0812-0000-0004 (contoh)", termDays: 7 },
];

export type BankSeed = { name: string; accountCode: string; openingBalance: number };
export const BANKS: BankSeed[] = [
  { name: "Kas Kecil", accountCode: "1101", openingBalance: 5000000 },
  { name: "Bank BCA (Contoh)", accountCode: "1102", openingBalance: 50000000 },
];

export type SalesInvoiceSeed = {
  no: string;
  customer: string;
  date: string;
  dueDate: string;
  item: string;
  dpp: number;
  ppn: number;
  total: number;
  paid: number;
  status: "belum" | "sebagian" | "lunas" | "lewat";
  journalNo: string;
};
export const SALES_INVOICES: SalesInvoiceSeed[] = [
  { no: "INV-2026-001", customer: "PT Pelanggan Contoh A", date: "2026-11-05", dueDate: "2026-12-05", item: "Penjualan Produk (contoh)", dpp: 10000000, ppn: 1100000, total: 11100000, paid: 11100000, status: "lunas", journalNo: "J-2026-001" },
];

export type PurchaseInvoiceSeed = {
  no: string;
  supplier: string;
  date: string;
  dueDate: string;
  item: string;
  dpp: number;
  ppn: number;
  pph23: number;
  total: number;
  paid: number;
  status: "belum" | "sebagian" | "lunas";
  journalNo: string;
};
export const PURCHASE_INVOICES: PurchaseInvoiceSeed[] = [
  { no: "PB-2026-001", supplier: "PT Pemasok Bahan Contoh", date: "2026-11-12", dueDate: "2026-12-12", item: "Pembelian bahan (contoh)", dpp: 5000000, ppn: 550000, pph23: 0, total: 5550000, paid: 0, status: "belum", journalNo: "J-2026-003" },
  { no: "PB-2026-002", supplier: "CV Jasa Konsultan Contoh", date: "2026-11-15", dueDate: "2026-11-22", item: "Jasa konsultan (contoh)", dpp: 4000000, ppn: 0, pph23: 80000, total: 4000000, paid: 3920000, status: "lunas", journalNo: "J-2026-004" },
];

export type CashMovementSeed = { date: string; bank: string; type: "masuk" | "keluar"; amount: number; accountCode: string; note: string };
export const CASH_MOVEMENTS: CashMovementSeed[] = [
  { date: "2026-11-01", bank: "Bank BCA (Contoh)", type: "masuk", amount: 50000000, accountCode: "3101", note: "Setoran modal awal" },
  { date: "2026-11-01", bank: "Kas Kecil", type: "masuk", amount: 5000000, accountCode: "3101", note: "Setoran modal awal (kas)" },
  { date: "2026-11-10", bank: "Bank BCA (Contoh)", type: "masuk", amount: 11100000, accountCode: "1103", note: "Pelunasan INV-2026-001" },
  { date: "2026-11-15", bank: "Bank BCA (Contoh)", type: "keluar", amount: 3920000, accountCode: "6106", note: "Bayar jasa konsultan (setelah PPh 23)" },
  { date: "2026-11-30", bank: "Bank BCA (Contoh)", type: "keluar", amount: 25000000, accountCode: "6101", note: "Bayar gaji November 2026 (bersih)" },
];

export type UserSeed = { name: string; role: string; can: string; cannot: string };
export const USERS: UserSeed[] = [
  { name: "Budi Contoh (Owner)", role: "Owner", can: "Lihat semua laporan & dashboard, setujui pembayaran besar, buka kunci periode bersama Finance Manager", cannot: "Mengubah jurnal diam-diam — setiap persetujuannya tercatat" },
  { name: "Sari Contoh (Finance Manager)", role: "Finance Manager", can: "Setujui jurnal & pembayaran, kelola COA, tutup buku, kelola anggaran", cannot: "Mengubah jurnal pada periode yang sudah ditutup" },
  { name: "Andi Contoh (Staff Akuntansi)", role: "Staff Akuntansi", can: "Input invoice, mutasi kas, dan jurnal umum; buat jurnal penyesuaian (draf)", cannot: "Menyetujui pembayaran, memposting jurnal penyesuaian sendiri, tutup buku" },
  { name: "Rina Contoh (Staff Pajak)", role: "Staff Pajak", can: "Kelola modul Pajak, buat bukti potong, tandai status setor & lapor", cannot: "Mengubah jurnal di luar akun pajak, melihat data gaji detail di luar kebutuhan PPh 21" },
  { name: "Konsultan Contoh (Auditor)", role: "Auditor", can: "Lihat semua data & laporan, export untuk pemeriksaan", cannot: "Mengubah, menambah, atau menghapus apa pun" },
];

export type PeriodSeed = { period: string; status: "terbuka" | "ditutup" | "terkunci"; note: string };
export const PERIODS: PeriodSeed[] = [
  { period: "2026-10", status: "ditutup", note: "Ditutup — contoh periode yang sudah lewat" },
  { period: "2026-11", status: "terbuka", note: "Periode berjalan (data contoh)" },
  { period: "2026-12", status: "terbuka", note: "Periode berikutnya" },
];
