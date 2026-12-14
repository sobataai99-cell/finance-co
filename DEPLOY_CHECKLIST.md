# Deploy Checklist — FinanceCo Tahap 1

Status 2026-12-06 ~12:00 WIB: Neon + seed + GitHub SUDAH. Vercel TERTAHAN (lihat bawah).
Keputusan domain FINAL 2026-12-06 pukul 11:33 WIB: **finance-ku.vercel.app**, proyek Vercel **finance-ku**, repo GitHub **finance-co**.
Belum live — langkah Vercel butuh browser (main agent).

- [x] Kode Tahap 1 selesai (Next.js + Drizzle + seed contoh)
- [x] `npm run db:verify` lulus (6 jurnal blueprint seimbang, Neraca Saldo seimbang)
- [x] `npm run build` bersih (diulang 2026-12-06 setelah logo diganti ke -ikon; diulang lagi saat deploy: 14 route, bersih)
- [x] Logo FinanceKu -ikon terpasang di sidebar navy + favicon (src/app/icon.png = financeku-ikon.png, md5 sama); footer "by Rancang Alur" sudah sesuai aturan (tombol "Ciutkan menu" di atas brand, "by" mepet di atas logo, logo di kotak putih w-[140px], tagline di bawah)
- [x] Keputusan domain Amir: `finance-ku` (JANGAN `financeku.vercel.app` — sudah dipakai orang lain; dicek ulang 2026-12-06: financeku.vercel.app HTTP 200 milik FinanceApp, finance-ku.vercel.app HTTP 404 = kosong)
- [x] Proyek Neon `financeco-db` dibuat 2026-12-06 11:37 WIB (ID nameless-dream-75271697, Singapore aws-ap-southeast-1, Postgres 18, database neondb); DATABASE_URL pooled ada di .env.local (gitignore, jangan tampilkan/push)
- [x] Migrasi diterapkan 2026-12-06: `drizzle-kit migrate` GAGAL (exit 1, tanpa tabel) → diterapkan manual lewat HTTP driver (`scripts/apply-migration.ts`, 26 pernyataan) → 17 tabel terverifikasi langsung di Neon + baris jurnal drizzle tercatat (hash 0d1123f2…)
- [x] Seed ke Neon 2026-12-06 dan cek jumlah baris — semua sesuai harapan: 1 perusahaan PT Contoh Usaha (DATA CONTOH) PKP aktif, 29 akun COA, 5 pengguna, 2 pelanggan, 2 supplier, 2 rekening bank, 7 jurnal (19 baris), 1 invoice penjualan, 2 invoice pembelian, 5 mutasi kas, 3 periode (2026-10 ditutup, 2026-11/12 terbuka), tarif PPN 11% + PPh 23 2%, setting batas persetujuan Rp10.000.000; Neraca Saldo di database debit Rp113.450.000 = kredit Rp113.450.000
- [x] Repo GitHub publik `finance-co` dibuat 2026-12-06 11:36 WIB (kosong, branch main)
- [x] Snapshot push kode ke GitHub 2026-12-06 (disetujui Amir): 41 file teks UTF-8, commit `5efdbc87e7b8c872742f739290a7a5e598435ecd` (+ commit Initial `f65a0bf0` dari provider); sync record tersimpan di `~/workspace/projects/financeco.muse-github-snapshot-sync.json`. Riwayat Git lokal tidak dibawa; update berikutnya lewat snapshot push lagi. Catatan: file `DEPLOY_CHECKLIST.md` ini diubah lagi setelah push — akan ikut pada snapshot push berikutnya.
- [ ] BUAT PROYEK VERCEL — TERTAHAN: `create_git_project` via konektor Vercel 2x gagal dengan 400 bad_request: "To link a GitHub repository, you need to install the GitHub integration first." (requestId iad1 … cr9g2 / d45jm). Integrasi GitHub Vercel tampaknya belum memberi akses ke repo baru `finance-co` (repo lain yang sudah terhubung: erpku, lamarin-inpack, operationku-ikn). JANGAN ulangi panggilan yang sama tanpa perubahan.
  - Aksi browser yang dibutuhkan (main agent): di dashboard Vercel tim sobataai99-4227, buat proyek `finance-ku` (region sin1) terhubung ke repo GitHub `sobataai99-cell/finance-co` branch main — bila perlu dulu beri akses repo `finance-co` ke GitHub App Vercel (GitHub Settings → Applications → Vercel → Repository access) atau pasang/atur integrasi GitHub di Team Settings Vercel. Bila diminta kode sekali pakai (Vercel/GitHub), minta ke Amir lewat chat.
  - Setelah proyek ada: pasang env dengan `node scripts/set-vercel-env.mjs` (membaca DATABASE_URL dari .env.local, tidak pernah mencetak nilainya) — atau isi manual di dashboard: `DATABASE_URL` = nilai pooled dari .env.local, target production + preview, type sensitive.
  - Lalu deploy (otomatis dari push GitHub bila terhubung; bila tidak, deploy manual dari dashboard) dan verifikasi live.
- [ ] Deploy, lalu verifikasi situs live: dashboard angka (kas, laba/rugi, piutang, hutang), semua menu HTTP 200, logo + footer Rancang Alur tampil
- [ ] Ganti data contoh perusahaan di Data Master dengan perusahaan nyata pertama
- [ ] Unggah 4 file BINER logo/icon lewat browser ke repo (tidak masuk snapshot push): `public/logo-financeku.png`, `public/logo-financeku-ikon.png`, `public/logo-rancang-alur.png`, `src/app/icon.png`

## Siap di-push (disiapkan 2026-12-06, subagent deploy)
- Manifest snapshot (41 file teks UTF-8, 480.134 byte, di bawah batas 16 MiB):
  `~/workspace/goals/financeco-finance-accounting-and-tax-app/hidden_files/financeco-snapshot-paths`
  (NUL-delimited, di luar folder sumber; sync record akan tersimpan di `~/workspace/projects/financeco.muse-github-snapshot-sync.json` setelah push pertama berhasil)
- File BINER yang TIDAK masuk snapshot push — wajib diunggah lewat browser ke repo setelah repo dibuat:
  `public/logo-financeku.png`, `public/logo-financeku-ikon.png`, `public/logo-rancang-alur.png`, `src/app/icon.png`
  (catatan: `public/logo-financeku.png` versi landscape lama sudah tidak dipakai kode lagi — sidebar memakai `-ikon`; tetap diunggah supaya tidak ada referensi putus, atau boleh dihapus dari repo)
- `.env.local` BELUM ada (tidak boleh ke GitHub; `.env*` sudah di .gitignore). DATABASE_URL pooled Neon diisi setelah proyek Neon dibuat.
- Seed yang akan masuk ke Neon (dari `src/lib/seed-data.ts`): 1 perusahaan (PT Contoh Usaha, PKP), 29 akun COA, 5 pengguna, 2 pelanggan, 2 supplier, 2 rekening bank, 7 jurnal (J-2026-000 s.d. J-2026-006), 1 invoice penjualan, 2 invoice pembelian, 5 mutasi kas, 3 periode, tarif PPN 11% + PPh 23 2% sebagai data master.

## Sidebar: Pengaturan berpanah + simbol menu (2026-12-14)
- [x] Aturan tetap Pengaturan = menu + sub-menu diterapkan: sebelumnya tidak ada label bagian Pengaturan — "Data Master & Pengaturan" (/master) dan "Hak Akses" (/hak-akses) adalah menu terpisah; kini keduanya sub-menu di bawah menu berpanah "Pengaturan" (▸ tertutup / ▾ terbuka, seluruh baris tombol toggle, klik manual bisa menutup menu aktif, pindah halaman me-reset toggle). Sub-menu pertama tetap "Data Master & Pengaturan" supaya halaman /master jelas namanya.
- [x] Aturan tetap simbol menu diterapkan: ikon SVG inline gaya Lucide (lucide-react belum jadi dependensi) menggantikan simbol unicode lama (▦ ▤ ↗ ↙ ∑ ⚙ ⚿); tidak ada ubin huruf singkatan. Dashboard Keuangan=LayoutDashboard, Kas & Bank=Landmark, Penjualan & Piutang=ShoppingCart, Pembelian & Hutang=Package, Akuntansi=Calculator, Pengaturan=Settings; sub-menu Akuntansi: Ringkasan=Gauge, COA=ListTree, Jurnal Umum=BookOpen, Buku Besar=BookMarked, Neraca Saldo=Scale, Laporan Keuangan=BarChart3, Tutup Buku=Lock; sub-menu Pengaturan: Data Master=Database, Hak Akses=ShieldCheck. Keadaan ciut: simbol tampil + title/aria-label nama menu. Navigasi bawah HP juga diberi simbol yang sama.
- [x] Catatan keadaan aplikasi: FinanceCo belum punya login/visibilitas menu per role (sidebar sama untuk semua, teks "Masuk sebagai: Finance Manager" statis) — tidak diubah dalam pekerjaan ini.
- [x] Verifikasi lokal 2026-12-14: tsc bersih, `npm run build` bersih, uji HTTP sidebar lulus (Pengaturan tertutup di halaman non-pengaturan, terbuka default di /master & /hak-akses, Akuntansi terbuka default di sub-halamannya, simbol tampil, glif lama hilang, semua route menu 200).
- [ ] Snapshot push perubahan ini (src/components/Sidebar.tsx + DEPLOY_CHECKLIST.md) lalu verifikasi live https://finance-ku-eight.vercel.app setelah Vercel auto-deploy READY.
