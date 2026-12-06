"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import * as schema from "@/db/schema";
import {
  assertBalanced,
  buildDepreciationJournal,
  buildPayrollJournal,
  buildPurchaseJournal,
  buildReceiptJournal,
  buildSaleJournal,
  ppnOf,
  type JournalLine,
} from "@/lib/journal";
import { isPeriodOpen } from "@/lib/data";
import { periodOf, todayIso } from "@/lib/format";

export type ActionResult = { ok: boolean; error?: string };

function noDb(): ActionResult {
  return { ok: false, error: "Database belum terhubung — isi DATABASE_URL di .env.local dulu, lalu migrasi + seed." };
}

function num(v: FormDataEntryValue | null, fallback = 0): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function str(v: FormDataEntryValue | null): string {
  return typeof v === "string" ? v.trim() : "";
}

function revalidateFinance() {
  revalidatePath("/");
  revalidatePath("/kas");
  revalidatePath("/penjualan");
  revalidatePath("/pembelian");
  revalidatePath("/akuntansi");
  revalidatePath("/akuntansi/coa");
  revalidatePath("/akuntansi/jurnal");
  revalidatePath("/akuntansi/buku-besar");
  revalidatePath("/akuntansi/neraca-saldo");
  revalidatePath("/akuntansi/laporan");
  revalidatePath("/akuntansi/tutup-buku");
  revalidatePath("/master");
  revalidatePath("/hak-akses");
}

async function settingsMap(): Promise<Record<string, string>> {
  if (!db) return {};
  const rows = await db.select().from(schema.settings);
  const out: Record<string, string> = {};
  for (const r of rows) out[r.key] = r.value;
  return out;
}

async function ppnRate(): Promise<number> {
  const s = await settingsMap();
  const n = Number(s.ppn_rate_pct ?? "11");
  return Number.isFinite(n) ? n : 11;
}

async function pph23Rate(): Promise<number> {
  const s = await settingsMap();
  const n = Number(s.pph23_rate_pct ?? "2");
  return Number.isFinite(n) ? n : 2;
}

async function approvalLimit(): Promise<number> {
  const s = await settingsMap();
  const n = Number(s.approval_limit ?? "10000000");
  return Number.isFinite(n) ? n : 10000000;
}

async function nextJournalNo(): Promise<string> {
  const year = new Date().getFullYear();
  const rows = await db!.select().from(schema.journalEntries);
  const count = rows.filter((r) => r.no.startsWith(`J-${year}`)).length;
  return `J-${year}-${String(count + 1).padStart(3, "0")}`;
}

/**
 * Simpan satu jurnal. ATURAN: jurnal yang tidak seimbang DITOLAK —
 * assertBalanced melempar error sebelum ada baris yang ditulis.
 * Periode yang ditutup juga ditolak.
 */
async function saveJournal(no: string, date: string, description: string, source: string, lines: JournalLine[]): Promise<void> {
  assertBalanced(lines);
  if (!(await isPeriodOpen(periodOf(date)))) {
    throw new Error(`Periode ${periodOf(date)} sudah ditutup — jurnal baru tidak bisa masuk ke periode itu.`);
  }
  await db!.insert(schema.journalEntries).values({ no, date, description, source, posted: true });
  for (const l of lines) {
    await db!.insert(schema.journalLines).values({ journalNo: no, accountCode: l.accountCode, debit: l.debit, credit: l.credit });
  }
  await db!.insert(schema.auditLog).values({ actor: "Finance Manager", action: `Jurnal ${no} diposting`, refNo: no, note: description });
}

/* ------------------------- Penjualan & Piutang ------------------------- */

/** Invoice penjualan → jurnal otomatis: Piutang + Pendapatan + PPN Keluaran. */
export async function createSalesInvoice(formData: FormData): Promise<ActionResult> {
  if (!db) return noDb();
  const customerId = num(formData.get("customerId"));
  const date = str(formData.get("date")) || todayIso();
  const dueDate = str(formData.get("dueDate")) || date;
  const item = str(formData.get("item"));
  const dpp = num(formData.get("dpp"));
  if (!customerId || !item || dpp <= 0) return { ok: false, error: "Pelanggan, barang/jasa, dan nilai (DPP) wajib diisi." };
  try {
    const rate = await ppnRate();
    const ppn = ppnOf(dpp, rate);
    const total = dpp + ppn;
    const lines = buildSaleJournal(dpp, rate);
    const no = `INV-${new Date().getFullYear()}-${String((await db.select().from(schema.salesInvoices)).length + 1).padStart(3, "0")}`;
    const jNo = await nextJournalNo();
    await saveJournal(jNo, date, `Penjualan ${no} — ${item} (DPP ${dpp.toLocaleString("id-ID")} + PPN ${rate}%)`, no, lines);
    await db.insert(schema.salesInvoices).values({ no, customerId, date, dueDate, item, dpp, ppn, total, paid: 0, status: "belum", journalNo: jNo });
    revalidateFinance();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Gagal menyimpan invoice penjualan" };
  }
}

/** Pelunasan piutang → jurnal otomatis: Bank + Piutang (berkurang). */
export async function recordSalesPayment(formData: FormData): Promise<ActionResult> {
  if (!db) return noDb();
  const invoiceId = num(formData.get("invoiceId"));
  const bankAccountId = num(formData.get("bankAccountId"));
  const date = str(formData.get("date")) || todayIso();
  const amount = num(formData.get("amount"));
  if (!invoiceId || !bankAccountId || amount <= 0) return { ok: false, error: "Invoice, rekening, dan jumlah bayar wajib diisi." };
  try {
    const rows = await db.select().from(schema.salesInvoices).where(eq(schema.salesInvoices.id, invoiceId)).limit(1);
    if (rows.length === 0) return { ok: false, error: "Invoice tidak ditemukan." };
    const inv = rows[0];
    if (amount > inv.total - inv.paid) return { ok: false, error: `Jumlah melebihi sisa piutang (${(inv.total - inv.paid).toLocaleString("id-ID")}).` };
    const jNo = await nextJournalNo();
    await saveJournal(jNo, date, `Pelunasan ${inv.no} sebesar ${amount.toLocaleString("id-ID")}`, inv.no, buildReceiptJournal(amount));
    await db.insert(schema.salesPayments).values({ invoiceId, bankAccountId, date, amount, note: str(formData.get("note")), journalNo: jNo });
    const paid = inv.paid + amount;
    await db
      .update(schema.salesInvoices)
      .set({ paid, status: paid >= inv.total ? "lunas" : "sebagian" })
      .where(eq(schema.salesInvoices.id, invoiceId));
    revalidateFinance();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Gagal mencatat pelunasan" };
  }
}

/* ------------------------- Pembelian & Hutang ------------------------- */

/**
 * Tagihan vendor → jurnal otomatis:
 * - barang: Persediaan + PPN Masukan + Hutang Usaha.
 * - jasa: Biaya Jasa + Hutang PPh 23 + Hutang Usaha (bersih setelah potongan).
 */
export async function createPurchaseInvoice(formData: FormData): Promise<ActionResult> {
  if (!db) return noDb();
  const supplierId = num(formData.get("supplierId"));
  const date = str(formData.get("date")) || todayIso();
  const dueDate = str(formData.get("dueDate")) || date;
  const item = str(formData.get("item"));
  const kind = str(formData.get("kind")) || "barang";
  const dpp = num(formData.get("dpp"));
  if (!supplierId || !item || dpp <= 0) return { ok: false, error: "Supplier, barang/jasa, dan nilai (DPP) wajib diisi." };
  try {
    const rate = await ppnRate();
    const rate23 = await pph23Rate();
    let lines: JournalLine[];
    let ppn = 0;
    let pph23 = 0;
    let total = dpp;
    if (kind === "jasa") {
      pph23 = Math.round((dpp * rate23) / 100);
      total = dpp;
      lines = [
        { accountCode: "6106", debit: dpp, credit: 0 },
        { accountCode: "2104", debit: 0, credit: pph23 },
        { accountCode: "2101", debit: 0, credit: dpp - pph23 },
      ];
    } else {
      ppn = ppnOf(dpp, rate);
      total = dpp + ppn;
      lines = buildPurchaseJournal(dpp, rate);
    }
    const no = `PB-${new Date().getFullYear()}-${String((await db.select().from(schema.purchaseInvoices)).length + 1).padStart(3, "0")}`;
    const jNo = await nextJournalNo();
    await saveJournal(jNo, date, `Tagihan ${no} — ${item}`, no, lines);
    await db.insert(schema.purchaseInvoices).values({ no, supplierId, date, dueDate, item, kind, dpp, ppn, pph23, total, paid: 0, status: "belum", journalNo: jNo });
    revalidateFinance();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Gagal menyimpan tagihan vendor" };
  }
}

/**
 * Pembayaran hutang → jurnal otomatis: Hutang Usaha + Bank.
 * Di atas batas persetujuan, pembayaran wajib disetujui Owner/Finance
 * Manager dulu — Tahap 1 menolak dengan pesan yang jelas.
 */
export async function recordPurchasePayment(formData: FormData): Promise<ActionResult> {
  if (!db) return noDb();
  const invoiceId = num(formData.get("invoiceId"));
  const bankAccountId = num(formData.get("bankAccountId"));
  const date = str(formData.get("date")) || todayIso();
  const amount = num(formData.get("amount"));
  if (!invoiceId || !bankAccountId || amount <= 0) return { ok: false, error: "Tagihan, rekening, dan jumlah bayar wajib diisi." };
  try {
    const limit = await approvalLimit();
    if (amount > limit) {
      return { ok: false, error: `Pembayaran Rp${amount.toLocaleString("id-ID")} di atas batas persetujuan Rp${limit.toLocaleString("id-ID")} — wajib disetujui Owner atau Finance Manager dulu.` };
    }
    const rows = await db.select().from(schema.purchaseInvoices).where(eq(schema.purchaseInvoices.id, invoiceId)).limit(1);
    if (rows.length === 0) return { ok: false, error: "Tagihan tidak ditemukan." };
    const inv = rows[0];
    const remaining = inv.total - inv.pph23 - inv.paid;
    if (amount > remaining) return { ok: false, error: `Jumlah melebihi sisa hutang (${remaining.toLocaleString("id-ID")}).` };
    const jNo = await nextJournalNo();
    await saveJournal(jNo, date, `Pembayaran ${inv.no} sebesar ${amount.toLocaleString("id-ID")}`, inv.no, [
      { accountCode: "2101", debit: amount, credit: 0 },
      { accountCode: "1102", debit: 0, credit: amount },
    ]);
    await db.insert(schema.purchasePayments).values({ invoiceId, bankAccountId, date, amount, note: str(formData.get("note")), journalNo: jNo });
    const paid = inv.paid + amount;
    await db
      .update(schema.purchaseInvoices)
      .set({ paid, status: paid >= remaining ? "lunas" : "sebagian" })
      .where(eq(schema.purchaseInvoices.id, invoiceId));
    revalidateFinance();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Gagal mencatat pembayaran hutang" };
  }
}

/* ------------------------- Kas & Bank ------------------------- */

/** Mutasi kas/bank → jurnal otomatis dari akun lawan yang dipilih. */
export async function createCashMovement(formData: FormData): Promise<ActionResult> {
  if (!db) return noDb();
  const bankAccountId = num(formData.get("bankAccountId"));
  const date = str(formData.get("date")) || todayIso();
  const type = str(formData.get("type")) || "keluar";
  const amount = num(formData.get("amount"));
  const accountCode = str(formData.get("accountCode"));
  const note = str(formData.get("note"));
  if (!bankAccountId || amount <= 0 || !accountCode) return { ok: false, error: "Rekening, jumlah, dan akun lawan wajib diisi." };
  try {
    const bankRows = await db.select().from(schema.bankAccounts).where(eq(schema.bankAccounts.id, bankAccountId)).limit(1);
    if (bankRows.length === 0) return { ok: false, error: "Rekening tidak ditemukan." };
    const bankCode = bankRows[0].accountCode;
    const lines: JournalLine[] =
      type === "masuk"
        ? [
            { accountCode: bankCode, debit: amount, credit: 0 },
            { accountCode, debit: 0, credit: amount },
          ]
        : [
            { accountCode, debit: amount, credit: 0 },
            { accountCode: bankCode, debit: 0, credit: amount },
          ];
    const jNo = await nextJournalNo();
    await saveJournal(jNo, date, `Mutasi kas ${type === "masuk" ? "masuk" : "keluar"} — ${note || bankRows[0].name}`, jNo, lines);
    await db.insert(schema.cashMovements).values({ bankAccountId, date, type, amount, accountCode, note, journalNo: jNo });
    revalidateFinance();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Gagal mencatat mutasi kas" };
  }
}

/* ------------------------- Jurnal manual & penyesuaian ------------------------- */

/** Jurnal umum manual (maks. 4 baris di form). Wajib seimbang — kalau tidak, ditolak. */
export async function createManualJournal(formData: FormData): Promise<ActionResult> {
  if (!db) return noDb();
  const date = str(formData.get("date")) || todayIso();
  const description = str(formData.get("description"));
  const lines: JournalLine[] = [];
  for (let i = 1; i <= 4; i++) {
    const code = str(formData.get(`code${i}`));
    const debit = num(formData.get(`debit${i}`));
    const credit = num(formData.get(`credit${i}`));
    if (!code) continue;
    if ((debit > 0 && credit > 0) || (debit === 0 && credit === 0)) {
      return { ok: false, error: `Baris ${i}: isi debit ATAU kredit saja, salah satunya harus lebih dari nol.` };
    }
    lines.push({ accountCode: code, debit, credit });
  }
  if (!description || lines.length < 2) return { ok: false, error: "Keterangan dan minimal 2 baris jurnal wajib diisi." };
  try {
    const jNo = await nextJournalNo();
    await saveJournal(jNo, date, description, "Manual", lines);
    revalidateFinance();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Gagal menyimpan jurnal" };
  }
}

/** Jurnal penyesuaian penyusutan bulanan (contoh blueprint: Rp500.000). */
export async function createDepreciationJournal(formData: FormData): Promise<ActionResult> {
  if (!db) return noDb();
  const date = str(formData.get("date")) || todayIso();
  const amount = num(formData.get("amount"));
  if (amount <= 0) return { ok: false, error: "Jumlah penyusutan wajib diisi." };
  try {
    const jNo = await nextJournalNo();
    await saveJournal(jNo, date, `Penyusutan peralatan ${periodOf(date)} — ${amount.toLocaleString("id-ID")}`, `Penyesuaian ${periodOf(date)}`, buildDepreciationJournal(amount));
    revalidateFinance();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Gagal menyimpan jurnal penyusutan" };
  }
}

/** Jurnal gaji: bruto + PPh 21 → Biaya Gaji + Hutang PPh 21 + Bank. */
export async function createPayrollJournal(formData: FormData): Promise<ActionResult> {
  if (!db) return noDb();
  const date = str(formData.get("date")) || todayIso();
  const gross = num(formData.get("gross"));
  const pph21 = num(formData.get("pph21"));
  if (gross <= 0 || pph21 < 0 || pph21 >= gross) return { ok: false, error: "Gaji bruto dan PPh 21 tidak valid." };
  try {
    const jNo = await nextJournalNo();
    await saveJournal(jNo, date, `Gaji ${periodOf(date)} — bruto ${gross.toLocaleString("id-ID")}, PPh 21 ${pph21.toLocaleString("id-ID")}`, `Gaji ${periodOf(date)}`, buildPayrollJournal(gross, pph21));
    revalidateFinance();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Gagal menyimpan jurnal gaji" };
  }
}

/* ------------------------- Tutup buku ------------------------- */

/** Tutup periode bulanan: kunci supaya jurnal baru tidak bisa masuk. */
export async function closePeriod(formData: FormData): Promise<ActionResult> {
  if (!db) return noDb();
  const period = str(formData.get("period"));
  if (!period) return { ok: false, error: "Periode wajib diisi (YYYY-MM)." };
  try {
    const rows = await db.select().from(schema.periods).where(eq(schema.periods.period, period)).limit(1);
    if (rows.length === 0) {
      await db.insert(schema.periods).values({ period, status: "ditutup", note: "Ditutup dari aplikasi" });
    } else {
      await db.update(schema.periods).set({ status: "ditutup", closedAt: new Date() }).where(eq(schema.periods.period, period));
    }
    await db.insert(schema.auditLog).values({ actor: "Finance Manager", action: `Periode ${period} ditutup`, refNo: period });
    revalidateFinance();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Gagal menutup periode" };
  }
}

/* ------------------------- Data Master ------------------------- */

export async function addCustomer(formData: FormData): Promise<ActionResult> {
  if (!db) return noDb();
  const name = str(formData.get("name"));
  if (!name) return { ok: false, error: "Nama pelanggan wajib diisi." };
  try {
    await db.insert(schema.customers).values({ name, npwp: str(formData.get("npwp")), contact: str(formData.get("contact")), termDays: num(formData.get("termDays"), 30), creditLimit: num(formData.get("creditLimit")) });
    revalidateFinance();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Gagal menambah pelanggan (mungkin nama sudah ada)" };
  }
}

export async function addSupplier(formData: FormData): Promise<ActionResult> {
  if (!db) return noDb();
  const name = str(formData.get("name"));
  if (!name) return { ok: false, error: "Nama supplier wajib diisi." };
  try {
    await db.insert(schema.suppliers).values({ name, npwp: str(formData.get("npwp")), contact: str(formData.get("contact")), termDays: num(formData.get("termDays"), 30) });
    revalidateFinance();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Gagal menambah supplier (mungkin nama sudah ada)" };
  }
}

export async function addBankAccount(formData: FormData): Promise<ActionResult> {
  if (!db) return noDb();
  const name = str(formData.get("name"));
  const accountCode = str(formData.get("accountCode"));
  if (!name || !accountCode) return { ok: false, error: "Nama rekening dan kode akun wajib diisi." };
  try {
    await db.insert(schema.bankAccounts).values({ name, accountCode, openingBalance: num(formData.get("openingBalance")) });
    revalidateFinance();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Gagal menambah rekening (mungkin nama sudah ada)" };
  }
}

export async function addAccount(formData: FormData): Promise<ActionResult> {
  if (!db) return noDb();
  const code = str(formData.get("code"));
  const name = str(formData.get("name"));
  const group = str(formData.get("group"));
  const normal = str(formData.get("normal")) || "debit";
  if (!code || !name || !group) return { ok: false, error: "Kode, nama, dan kelompok akun wajib diisi." };
  if (!/^[1-6]\d{3}$/.test(code)) return { ok: false, error: "Kode akun harus 4 digit dan diawali 1–6 sesuai kelompoknya." };
  try {
    await db.insert(schema.accounts).values({ code, name, group, normal });
    revalidateFinance();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Gagal menambah akun (mungkin kode sudah ada)" };
  }
}

/** Pengaturan: tarif PPN, tarif PPh 23, batas persetujuan, dan profil perusahaan. */
export async function saveSettings(formData: FormData): Promise<ActionResult> {
  if (!db) return noDb();
  const entries: [string, string][] = [
    ["ppn_rate_pct", String(num(formData.get("ppnRate"), 11))],
    ["pph23_rate_pct", String(num(formData.get("pph23Rate"), 2))],
    ["approval_limit", String(num(formData.get("approvalLimit"), 10000000))],
    ["company_name", str(formData.get("companyName"))],
    ["company_npwp", str(formData.get("companyNpwp"))],
    ["company_pkp", str(formData.get("companyPkp")) === "true" ? "true" : "false"],
  ];
  try {
    for (const [key, value] of entries) {
      if (!value) continue;
      const rows = await db.select().from(schema.settings).where(eq(schema.settings.key, key)).limit(1);
      if (rows.length > 0) {
        await db.update(schema.settings).set({ value, updatedAt: new Date() }).where(eq(schema.settings.key, key));
      } else {
        await db.insert(schema.settings).values({ key, value });
      }
    }
    const companyName = str(formData.get("companyName"));
    if (companyName) {
      await db
        .update(schema.companies)
        .set({ name: companyName, npwp: str(formData.get("companyNpwp")), pkp: str(formData.get("companyPkp")) === "true" })
        .where(eq(schema.companies.id, "CONTOH"));
    }
    revalidateFinance();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Gagal menyimpan pengaturan" };
  }
}

/* ------------------------- Pembungkus void untuk <form action> ------------------------- */
// Next 16: prop action pada <form> harus mengembalikan void/Promise<void>.
// Hasil {ok,error} tetap dicatat di server; form memakai pembungkus ini.
export async function createSalesInvoiceAction(formData: FormData): Promise<void> { await createSalesInvoice(formData); }
export async function recordSalesPaymentAction(formData: FormData): Promise<void> { await recordSalesPayment(formData); }
export async function createPurchaseInvoiceAction(formData: FormData): Promise<void> { await createPurchaseInvoice(formData); }
export async function recordPurchasePaymentAction(formData: FormData): Promise<void> { await recordPurchasePayment(formData); }
export async function createCashMovementAction(formData: FormData): Promise<void> { await createCashMovement(formData); }
export async function createManualJournalAction(formData: FormData): Promise<void> { await createManualJournal(formData); }
export async function createDepreciationJournalAction(formData: FormData): Promise<void> { await createDepreciationJournal(formData); }
export async function createPayrollJournalAction(formData: FormData): Promise<void> { await createPayrollJournal(formData); }
export async function closePeriodAction(formData: FormData): Promise<void> { await closePeriod(formData); }
export async function addCustomerAction(formData: FormData): Promise<void> { await addCustomer(formData); }
export async function addSupplierAction(formData: FormData): Promise<void> { await addSupplier(formData); }
export async function addBankAccountAction(formData: FormData): Promise<void> { await addBankAccount(formData); }
export async function addAccountAction(formData: FormData): Promise<void> { await addAccount(formData); }
export async function saveSettingsAction(formData: FormData): Promise<void> { await saveSettings(formData); }
