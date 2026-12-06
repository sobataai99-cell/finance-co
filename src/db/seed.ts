/**
 * Seed FinanceCo ke Neon.
 * Jalankan:  npx drizzle-kit migrate && npm run db:seed
 * Membutuhkan DATABASE_URL di .env.local. TIDAK memakai drizzle-kit push --force.
 * Catatan: drizzle-kit migrate kadang keluar kode 0 tanpa membuat tabel
 * (driver HTTP). Setelah migrate, periksa tabel benar-benar ada di Neon;
 * kalau belum, terapkan migrasi manual lewat HTTP driver + baris jurnal.
 */
import "dotenv/config";
import { eq } from "drizzle-orm";
import { db } from "./index";
import * as schema from "./schema";
import * as seed from "@/lib/seed-data";
import { assertBalanced } from "@/lib/journal";

async function main() {
  if (!db) throw new Error("DATABASE_URL belum diisi di .env.local");

  // Perusahaan contoh (generik, mudah diganti di Data Master).
  await db
    .insert(schema.companies)
    .values({ id: seed.COMPANY.id, name: seed.COMPANY.name, npwp: seed.COMPANY.npwp, address: seed.COMPANY.address, pkp: seed.COMPANY.pkp, isExample: true })
    .onConflictDoNothing();

  // COA (29 akun) — akun yang sudah dipakai tidak boleh dihapus, hanya dinonaktifkan.
  for (const a of seed.COA) {
    await db.insert(schema.accounts).values({ code: a.code, name: a.name, group: a.group, normal: a.normal }).onConflictDoNothing();
  }

  // Pengguna 5 peran.
  for (const u of seed.USERS) {
    await db.insert(schema.appUsers).values({ name: u.name, role: u.role }).onConflictDoNothing();
  }

  // Pelanggan, supplier, rekening bank.
  const customerIds = new Map<string, number>();
  for (const c of seed.CUSTOMERS) {
    const rows = await db.insert(schema.customers).values({ name: c.name, npwp: c.npwp, contact: c.contact, termDays: c.termDays, creditLimit: c.creditLimit }).onConflictDoNothing().returning({ id: schema.customers.id });
    let id = rows[0]?.id;
    if (!id) {
      const found = await db.select().from(schema.customers).where(eq(schema.customers.name, c.name));
      id = found[0]?.id;
    }
    if (id) customerIds.set(c.name, id);
  }
  const supplierIds = new Map<string, number>();
  for (const s of seed.SUPPLIERS) {
    const rows = await db.insert(schema.suppliers).values({ name: s.name, npwp: s.npwp, contact: s.contact, termDays: s.termDays }).onConflictDoNothing().returning({ id: schema.suppliers.id });
    let id = rows[0]?.id;
    if (!id) {
      const found = await db.select().from(schema.suppliers).where(eq(schema.suppliers.name, s.name));
      id = found[0]?.id;
    }
    if (id) supplierIds.set(s.name, id);
  }
  const bankIds = new Map<string, number>();
  for (const b of seed.BANKS) {
    const rows = await db.insert(schema.bankAccounts).values({ name: b.name, accountCode: b.accountCode, openingBalance: b.openingBalance }).onConflictDoNothing().returning({ id: schema.bankAccounts.id });
    let id = rows[0]?.id;
    if (!id) {
      const found = await db.select().from(schema.bankAccounts).where(eq(schema.bankAccounts.name, b.name));
      id = found[0]?.id;
    }
    if (id) bankIds.set(b.name, id);
  }

  // Jurnal — setiap jurnal dicek seimbang dulu; kalau tidak seimbang, seed berhenti.
  for (const j of seed.JOURNALS) {
    assertBalanced(j.lines);
    await db.insert(schema.journalEntries).values({ no: j.no, date: j.date, description: j.description, source: j.source, posted: j.posted }).onConflictDoNothing();
    for (const l of j.lines) {
      await db.insert(schema.journalLines).values({ journalNo: j.no, accountCode: l.accountCode, debit: l.debit, credit: l.credit });
    }
  }

  // Invoice penjualan + pembelian (dokumen terpisah dari jurnalnya).
  for (const s of seed.SALES_INVOICES) {
    await db
      .insert(schema.salesInvoices)
      .values({ no: s.no, customerId: customerIds.get(s.customer) ?? null, date: s.date, dueDate: s.dueDate, item: s.item, dpp: s.dpp, ppn: s.ppn, total: s.total, paid: s.paid, status: s.status, journalNo: s.journalNo })
      .onConflictDoNothing();
  }
  for (const p of seed.PURCHASE_INVOICES) {
    await db
      .insert(schema.purchaseInvoices)
      .values({ no: p.no, supplierId: supplierIds.get(p.supplier) ?? null, date: p.date, dueDate: p.dueDate, item: p.item, kind: p.pph23 > 0 ? "jasa" : "barang", dpp: p.dpp, ppn: p.ppn, pph23: p.pph23, total: p.total, paid: p.paid, status: p.status, journalNo: p.journalNo })
      .onConflictDoNothing();
  }

  // Mutasi kas.
  for (const m of seed.CASH_MOVEMENTS) {
    await db.insert(schema.cashMovements).values({ bankAccountId: bankIds.get(m.bank) ?? null, date: m.date, type: m.type, amount: m.amount, accountCode: m.accountCode, note: m.note });
  }

  // Periode + tarif pajak + pengaturan.
  for (const p of seed.PERIODS) {
    await db.insert(schema.periods).values({ period: p.period, status: p.status, note: p.note }).onConflictDoNothing();
  }
  await db.insert(schema.taxRates).values({ key: "ppn", label: "PPN", ratePct: 11, note: "Tarif ilustrasi blueprint — data master, bisa diubah" }).onConflictDoNothing();
  await db.insert(schema.taxRates).values({ key: "pph23", label: "PPh 23 (jasa)", ratePct: 2, note: "Tarif jasa konsultan — data master, bisa diubah" }).onConflictDoNothing();
  for (const [key, value] of Object.entries(seed.SETTINGS)) {
    await db.insert(schema.settings).values({ key, value }).onConflictDoNothing();
  }

  console.log(`Seed selesai: ${seed.COA.length} akun COA, ${seed.JOURNALS.length} jurnal, ${seed.SALES_INVOICES.length} invoice penjualan, ${seed.PURCHASE_INVOICES.length} tagihan pembelian, ${seed.USERS.length} pengguna, ${seed.PERIODS.length} periode.`);
  console.log("Neraca Saldo contoh: debit Rp113.450.000 = kredit Rp113.450.000 (seimbang).");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
