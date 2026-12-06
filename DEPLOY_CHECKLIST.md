# Deploy Checklist — FinanceCo Tahap 1

Status: kode lokal selesai, build bersih, uji jurnal lulus.
Keputusan domain FINAL 2026-12-06 pukul 11:33 WIB: **finance-ku.vercel.app**, proyek Vercel **finance-ku**, repo GitHub **finance-co**.
Belum live — langkah di bawah butuh login browser + persetujuan Amir.

- [x] Kode Tahap 1 selesai (Next.js + Drizzle + seed contoh)
- [x] `npm run db:verify` lulus (6 jurnal blueprint seimbang, Neraca Saldo seimbang)
- [x] `npm run build` bersih (diulang 2026-12-06 setelah logo diganti ke -ikon)
- [x] Logo FinanceKu -ikon terpasang di sidebar navy + favicon (src/app/icon.png = financeku-ikon.png, md5 sama); footer "by Rancang Alur" sudah sesuai aturan (tombol "Ciutkan menu" di atas brand, "by" mepet di atas logo, logo di kotak putih w-[140px], tagline di bawah)
- [x] Keputusan domain Amir: `finance-ku` (JANGAN `financeku.vercel.app` — sudah dipakai orang lain; dicek ulang 2026-12-06: financeku.vercel.app HTTP 200 milik FinanceApp, finance-ku.vercel.app HTTP 404 = kosong)
- [ ] Buat proyek Neon `financeco-db` (Singapore, Postgres 18) lewat browser — catat project ID
- [ ] Terapkan migrasi `drizzle/0000_*.sql` (cek tabel benar-benar ada; kalau migrate keluar 0 tanpa tabel, terapkan manual lewat HTTP driver + baris jurnal)
- [ ] Seed ke Neon (`npm run db:seed`) dan cek jumlah baris
- [ ] Buat repo GitHub publik `finance-co` lewat browser (kosong saat ini)
- [ ] Snapshot push kode ke GitHub (riwayat Git lokal tidak dibawa; update berikutnya lewat snapshot push lagi)
- [ ] Buat proyek Vercel (region sin1), set `DATABASE_URL` sebagai env production + preview
- [ ] Deploy, lalu verifikasi situs live: dashboard angka (kas, laba/rugi, piutang, hutang), semua menu HTTP 200
- [ ] Ganti data contoh perusahaan di Data Master dengan perusahaan nyata pertama

## Siap di-push (disiapkan 2026-12-06, subagent deploy)
- Manifest snapshot (41 file teks UTF-8, 480.134 byte, di bawah batas 16 MiB):
  `~/workspace/goals/financeco-finance-accounting-and-tax-app/hidden_files/financeco-snapshot-paths`
  (NUL-delimited, di luar folder sumber; sync record akan tersimpan di `~/workspace/projects/financeco.muse-github-snapshot-sync.json` setelah push pertama berhasil)
- File BINER yang TIDAK masuk snapshot push — wajib diunggah lewat browser ke repo setelah repo dibuat:
  `public/logo-financeku.png`, `public/logo-financeku-ikon.png`, `public/logo-rancang-alur.png`, `src/app/icon.png`
  (catatan: `public/logo-financeku.png` versi landscape lama sudah tidak dipakai kode lagi — sidebar memakai `-ikon`; tetap diunggah supaya tidak ada referensi putus, atau boleh dihapus dari repo)
- `.env.local` BELUM ada (tidak boleh ke GitHub; `.env*` sudah di .gitignore). DATABASE_URL pooled Neon diisi setelah proyek Neon dibuat.
- Seed yang akan masuk ke Neon (dari `src/lib/seed-data.ts`): 1 perusahaan (PT Contoh Usaha, PKP), 29 akun COA, 5 pengguna, 2 pelanggan, 2 supplier, 2 rekening bank, 7 jurnal (J-2026-000 s.d. J-2026-006), 1 invoice penjualan, 2 invoice pembelian, 5 mutasi kas, 3 periode, tarif PPN 11% + PPh 23 2% sebagai data master.
