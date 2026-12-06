/**
 * Uji logika akuntansi FinanceCo dari data contoh (tanpa database).
 * Jalankan: npm run db:verify
 * Memeriksa 6 contoh jurnal blueprint (+ saldo awal), Neraca Saldo,
 * Laba Rugi, dan Neraca. Keluar kode 1 kalau ada yang tidak seimbang.
 */
import * as seed from "../src/lib/seed-data";
import {
  assertBalanced,
  buildDepreciationJournal,
  buildPayrollJournal,
  buildPurchaseJournal,
  buildReceiptJournal,
  buildSaleJournal,
  buildServiceJournal,
  computeBalanceSheet,
  computeIncomeStatement,
  computeTrialBalance,
  isBalanced,
  sumCredit,
  sumDebit,
} from "../src/lib/journal";

const rupiah = (n: number) => "Rp " + Math.round(n).toLocaleString("id-ID");
let failures = 0;

function check(name: string, ok: boolean, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures++;
}

// 1. Enam contoh jurnal blueprint harus seimbang + sama dengan jurnal seed.
const blueprintJournals = [
  { name: "1. Penjualan Rp10.000.000 + PPN 11%", lines: buildSaleJournal(10000000, 11), seedNo: "J-2026-001" },
  { name: "2. Pelunasan Rp11.100.000 lewat bank", lines: buildReceiptJournal(11100000), seedNo: "J-2026-002" },
  { name: "3. Pembelian Rp5.000.000 + PPN 11%", lines: buildPurchaseJournal(5000000, 11), seedNo: "J-2026-003" },
  { name: "4. Jasa Rp4.000.000 dipotong PPh 23 2%", lines: buildServiceJournal(4000000, 2), seedNo: "J-2026-004" },
  { name: "5. Gaji bruto Rp26.200.000, PPh 21 Rp1.200.000", lines: buildPayrollJournal(26200000, 1200000), seedNo: "J-2026-005" },
  { name: "6. Penyusutan Rp500.000/bulan", lines: buildDepreciationJournal(500000), seedNo: "J-2026-006" },
];
for (const b of blueprintJournals) {
  check(b.name, isBalanced(b.lines), `debit ${rupiah(sumDebit(b.lines))} = kredit ${rupiah(sumCredit(b.lines))}`);
  const s = seed.JOURNALS.find((j) => j.no === b.seedNo);
  check(`   sama dengan jurnal seed ${b.seedNo}`, !!s && JSON.stringify(s.lines) === JSON.stringify(b.lines));
}

// 2. Semua jurnal seed (termasuk saldo awal) seimbang; jurnal tak seimbang harus ditolak.
for (const j of seed.JOURNALS) {
  try {
    assertBalanced(j.lines);
    check(`Jurnal seed ${j.no} seimbang`, true, `debit ${rupiah(sumDebit(j.lines))} = kredit ${rupiah(sumCredit(j.lines))}`);
  } catch (e) {
    check(`Jurnal seed ${j.no} seimbang`, false, e instanceof Error ? e.message : "");
  }
}
let rejected = false;
try {
  assertBalanced([{ accountCode: "1101", debit: 1000, credit: 0 }]);
} catch {
  rejected = true;
}
check("Jurnal tidak seimbang ditolak simpan", rejected);

// 3. Neraca Saldo seimbang.
const trial = computeTrialBalance(seed.COA, seed.JOURNALS);
check("Neraca Saldo seimbang", trial.balanced, `debit ${rupiah(trial.totalDebit)} = kredit ${rupiah(trial.totalCredit)}`);
check("Neraca Saldo total = Rp113.450.000", trial.totalDebit === 113450000 && trial.totalCredit === 113450000);

// 4. Laba Rugi.
const income = computeIncomeStatement(seed.COA, seed.JOURNALS);
check("Laba Rugi: pendapatan Rp10.000.000", income.revenue === 10000000, rupiah(income.revenue));
check("Laba Rugi: beban Rp30.700.000", income.expenses === 30700000, rupiah(income.expenses));
check("Laba Rugi: rugi Rp20.700.000 (data contoh)", income.net === -20700000, rupiah(income.net));

// 5. Neraca seimbang.
const balance = computeBalanceSheet(seed.COA, seed.JOURNALS);
check("Neraca: aset Rp42.230.000", balance.totalAssets === 42230000, rupiah(balance.totalAssets));
check("Neraca: hutang Rp7.930.000 + modal Rp34.300.000", balance.totalLiabilities === 7930000 && balance.totalEquity === 34300000, `${rupiah(balance.totalLiabilities)} + ${rupiah(balance.totalEquity)}`);
check("Neraca seimbang (aset = hutang + modal)", balance.balanced);

console.log(failures === 0 ? "\nSemua uji jurnal LULUS." : `\n${failures} uji GAGAL.`);
process.exit(failures === 0 ? 0 : 1);
