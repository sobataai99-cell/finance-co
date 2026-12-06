# FinanceCo — Finance, Accounting & Tax (Tahap 1)

Aplikasi khusus Finance, Accounting, dan Tax — turunan Pilar Finansial ERP 4 Pilar,
diperdalam di akuntansi dan pajak. Dibangun dengan cara Zettbos:
Next.js 16 + TypeScript + Tailwind 4, Drizzle + Neon Postgres, GitHub + Vercel.

Blueprint lengkap (17 halaman, bahasa awam):
`~/workspace/your_files/financeco-blueprint/financeco-blueprint.pdf`

## Tahap 1 (selesai — kode lokal)

- Data master, COA (29 akun, kode 1xxx–6xxx), pengguna dan hak akses 5 peran
- Kas & Bank termasuk rekonsiliasi sederhana
- Penjualan & Piutang dan Pembelian & Hutang
- Jurnal otomatis, Buku Besar, Neraca Saldo, Laba Rugi, Neraca
- Dashboard Keuangan dan tutup buku bulanan

## Aturan akuntansi yang tidak boleh dilanggar

1. Satu transaksi = satu jurnal otomatis.
2. Setiap jurnal wajib seimbang (debit = kredit) — kalau tidak, ditolak simpan.
3. Invoice penjualan → Piutang + Pendapatan + PPN Keluaran (PPN 11% dari data master).
4. Invoice pembelian → Hutang + Biaya/Persediaan + PPN Masukan; jasa dipotong PPh 23 2%.
5. Tutup buku bulanan mengunci periode.

## Perintah

```bash
npm install
npm run db:verify   # uji 6 contoh jurnal blueprint + Neraca Saldo + Laba Rugi + Neraca
npm run build       # build lokal sampai bersih
npm run dev         # jalankan lokal (butuh DATABASE_URL di .env.local untuk data live;
                    # tanpa itu aplikasi memakai data contoh dari src/lib/seed-data.ts)
npm run db:seed     # seed ke Neon (butuh DATABASE_URL di .env.local)
```

## Data contoh

Perusahaan contoh generik: **PT Contoh Usaha (DATA CONTOH)** — PKP aktif,
batas persetujuan pembayaran Rp10.000.000, satu perusahaan dulu.
Semua ini data master yang bisa diubah di Data Master & Pengaturan,
bukan hardcode. Bukan perusahaan nyata.

Angka yang terbukti (`npm run db:verify`):
- Neraca Saldo: debit Rp113.450.000 = kredit Rp113.450.000 (seimbang)
- Laba/Rugi Nov 2026: rugi Rp20.700.000 (satu invoice vs satu bulan gaji — data contoh)
- Neraca: aset Rp42.230.000 = hutang Rp7.930.000 + modal Rp34.300.000

## Tahap 2 (belum dibangun)

PPN lengkap + e-Faktur, PPh 21/23/4 ayat 2 + bukti potong + e-Bupot,
PPh 25, PPh 29, kalender pajak dan rekap pajak.

## Tahap 3 (belum dibangun)

Aset tetap + penyusutan otomatis, anggaran vs realisasi, rasio keuangan,
laba per pelanggan/proyek/cabang, sambungan OperationKu, impor saldo awal Excel.

## Catatan domain

JANGAN pakai `financeku.vercel.app` — sudah dipakai orang lain
(FinanceApp keuangan pribadi). Keputusan Amir 2026-12-06 pukul 11:33 WIB:
**finance-ku.vercel.app**, proyek Vercel **finance-ku**, repo GitHub **finance-co**.
Tidak ada domain yang di-hardcode di kode.
