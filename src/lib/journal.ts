/**
 * FinanceCo — logika akuntansi murni (tanpa database).
 *
 * ATURAN YANG TIDAK BOLEH DILANGGAR:
 * 1. Satu transaksi = satu jurnal otomatis.
 * 2. Setiap jurnal wajib seimbang: total debit = total kredit.
 *    Kalau tidak seimbang, jurnal DITOLAK (tidak disimpan).
 * 3. PPN dan PPh 23 diambil dari data master tarif, bukan hardcode
 *    di dalam fungsi (parameter tarif selalu diteruskan).
 * Uang disimpan sebagai integer rupiah.
 */

export type JournalLine = { accountCode: string; debit: number; credit: number };
export type Journal = {
  no: string;
  date: string; // YYYY-MM-DD
  description: string;
  source: string; // mis. "INV-2026-001" / "Manual" / "Saldo Awal"
  lines: JournalLine[];
  posted: boolean;
};

export type CoaAccount = {
  code: string;
  name: string;
  group: "aset" | "hutang" | "modal" | "pendapatan" | "beban";
  normal: "debit" | "kredit";
};

export function sumDebit(lines: JournalLine[]): number {
  return lines.reduce((s, l) => s + l.debit, 0);
}

export function sumCredit(lines: JournalLine[]): number {
  return lines.reduce((s, l) => s + l.credit, 0);
}

export function isBalanced(lines: JournalLine[]): boolean {
  return lines.length > 0 && sumDebit(lines) === sumCredit(lines);
}

/** Lempar error kalau jurnal tidak seimbang — pemanggil wajib menangkapnya. */
export function assertBalanced(lines: JournalLine[]): void {
  if (lines.length === 0) throw new Error("Jurnal kosong: minimal satu baris debit dan satu baris kredit.");
  if (sumDebit(lines) !== sumCredit(lines)) {
    throw new Error(
      `Jurnal tidak seimbang: total debit ${sumDebit(lines).toLocaleString("id-ID")} != total kredit ${sumCredit(lines).toLocaleString("id-ID")}. Jurnal ditolak.`,
    );
  }
  for (const l of lines) {
    if (l.debit < 0 || l.credit < 0) throw new Error("Nilai debit/kredit tidak boleh negatif.");
    if (l.debit > 0 && l.credit > 0) throw new Error(`Akun ${l.accountCode}: satu baris tidak boleh debit dan kredit sekaligus.`);
  }
}

/** Pembulatan PPN ke rupiah terdekat. */
export function ppnOf(dpp: number, ppnRatePct: number): number {
  return Math.round((dpp * ppnRatePct) / 100);
}

/** 1. Jual barang/jasa — Piutang + Pendapatan + PPN Keluaran. */
export function buildSaleJournal(dpp: number, ppnRatePct: number): JournalLine[] {
  const ppn = ppnOf(dpp, ppnRatePct);
  return [
    { accountCode: "1103", debit: dpp + ppn, credit: 0 }, // Piutang Usaha
    { accountCode: "4101", debit: 0, credit: dpp }, // Penjualan Produk
    { accountCode: "2102", debit: 0, credit: ppn }, // Hutang PPN Keluaran
  ];
}

/** 2. Pelanggan melunasi invoice lewat bank. */
export function buildReceiptJournal(total: number): JournalLine[] {
  return [
    { accountCode: "1102", debit: total, credit: 0 }, // Bank
    { accountCode: "1103", debit: 0, credit: total }, // Piutang Usaha
  ];
}

/** 3. Beli bahan/barang secara kredit — Persediaan + PPN Masukan + Hutang. */
export function buildPurchaseJournal(dpp: number, ppnRatePct: number): JournalLine[] {
  const ppn = ppnOf(dpp, ppnRatePct);
  return [
    { accountCode: "1104", debit: dpp, credit: 0 }, // Persediaan
    { accountCode: "1105", debit: ppn, credit: 0 }, // PPN Masukan
    { accountCode: "2101", debit: 0, credit: dpp + ppn }, // Hutang Usaha
  ];
}

/** 4. Bayar jasa dipotong PPh 23 — Biaya + Hutang PPh 23 + Bank (bersih). */
export function buildServiceJournal(amount: number, pph23RatePct: number): JournalLine[] {
  const pph23 = Math.round((amount * pph23RatePct) / 100);
  return [
    { accountCode: "6106", debit: amount, credit: 0 }, // Biaya Jasa Konsultan
    { accountCode: "2104", debit: 0, credit: pph23 }, // Hutang PPh 23
    { accountCode: "1102", debit: 0, credit: amount - pph23 }, // Bank
  ];
}

/** 5. Bayar gaji — Biaya Gaji (bruto) + Hutang PPh 21 + Bank (bersih). */
export function buildPayrollJournal(gross: number, pph21: number): JournalLine[] {
  return [
    { accountCode: "6101", debit: gross, credit: 0 }, // Biaya Gaji
    { accountCode: "2103", debit: 0, credit: pph21 }, // Hutang PPh 21
    { accountCode: "1102", debit: 0, credit: gross - pph21 }, // Bank
  ];
}

/** 6. Penyusutan bulanan — Biaya Penyusutan + Akumulasi Penyusutan. */
export function buildDepreciationJournal(amount: number): JournalLine[] {
  return [
    { accountCode: "6105", debit: amount, credit: 0 }, // Biaya Penyusutan
    { accountCode: "1202", debit: 0, credit: amount }, // Akumulasi Penyusutan
  ];
}

/* ------------------------- Laporan dari jurnal ------------------------- */

export type TrialRow = {
  code: string;
  name: string;
  group: CoaAccount["group"];
  normal: "debit" | "kredit";
  debitTotal: number;
  creditTotal: number;
  /** Saldo akhir mengikuti saldo normal akun (positif = searah normal). */
  balance: number;
};

/** Saldo satu akun dari semua jurnal yang sudah diposting. */
export function accountBalance(code: string, journals: Journal[], normal: "debit" | "kredit"): number {
  let d = 0;
  let c = 0;
  for (const j of journals) {
    if (!j.posted) continue;
    for (const l of j.lines) {
      if (l.accountCode !== code) continue;
      d += l.debit;
      c += l.credit;
    }
  }
  return normal === "debit" ? d - c : c - d;
}

export function computeTrialBalance(coa: CoaAccount[], journals: Journal[]): { rows: TrialRow[]; totalDebit: number; totalCredit: number; balanced: boolean } {
  const rows: TrialRow[] = coa.map((a) => {
    let d = 0;
    let c = 0;
    for (const j of journals) {
      if (!j.posted) continue;
      for (const l of j.lines) {
        if (l.accountCode !== a.code) continue;
        d += l.debit;
        c += l.credit;
      }
    }
    return { code: a.code, name: a.name, group: a.group, normal: a.normal, debitTotal: d, creditTotal: c, balance: a.normal === "debit" ? d - c : c - d };
  });
  const totalDebit = rows.reduce((s, r) => s + r.debitTotal, 0);
  const totalCredit = rows.reduce((s, r) => s + r.creditTotal, 0);
  return { rows, totalDebit, totalCredit, balanced: totalDebit === totalCredit };
}

/**
 * Saldo bertanda untuk penjumlahan laporan: akun kontra (mis. Akumulasi
 * Penyusutan di kelompok aset, Retur Penjualan di pendapatan, Prive di
 * modal) harus MENGURANGI kelompoknya, bukan menambah.
 * Aset & beban bertanda debit (debit − kredit); hutang, modal & pendapatan
 * bertanda kredit (kredit − debit).
 */
export function signedBalance(r: TrialRow): number {
  return r.group === "aset" || r.group === "beban" ? r.debitTotal - r.creditTotal : r.creditTotal - r.debitTotal;
}

export function computeIncomeStatement(coa: CoaAccount[], journals: Journal[]): { revenue: number; expenses: number; net: number; revenueRows: TrialRow[]; expenseRows: TrialRow[] } {
  const { rows } = computeTrialBalance(coa, journals);
  const revenueRows = rows.filter((r) => r.group === "pendapatan" && r.balance !== 0);
  const expenseRows = rows.filter((r) => r.group === "beban" && r.balance !== 0);
  const revenue = revenueRows.reduce((s, r) => s + signedBalance(r), 0);
  const expenses = expenseRows.reduce((s, r) => s + signedBalance(r), 0);
  return { revenue, expenses, net: revenue - expenses, revenueRows, expenseRows };
}

export function computeBalanceSheet(coa: CoaAccount[], journals: Journal[]): {
  totalAssets: number;
  totalLiabilities: number;
  totalEquity: number;
  netIncome: number;
  balanced: boolean;
  assetRows: TrialRow[];
  liabilityRows: TrialRow[];
  equityRows: TrialRow[];
} {
  const { rows } = computeTrialBalance(coa, journals);
  const { net } = computeIncomeStatement(coa, journals);
  const assetRows = rows.filter((r) => r.group === "aset" && r.balance !== 0);
  const liabilityRows = rows.filter((r) => r.group === "hutang" && r.balance !== 0);
  const equityRows = rows.filter((r) => r.group === "modal" && r.balance !== 0);
  const totalAssets = assetRows.reduce((s, r) => s + signedBalance(r), 0);
  const totalLiabilities = liabilityRows.reduce((s, r) => s + signedBalance(r), 0);
  // Laba tahun berjalan masuk ke modal (laba ditahan).
  const totalEquity = equityRows.reduce((s, r) => s + signedBalance(r), 0) + net;
  return { totalAssets, totalLiabilities, totalEquity, netIncome: net, balanced: totalAssets === totalLiabilities + totalEquity, assetRows, liabilityRows, equityRows };
}
