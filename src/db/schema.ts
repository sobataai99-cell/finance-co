import { boolean, integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

/**
 * FinanceCo — skema Postgres (Neon, region Singapore). Tahap 1.
 * Satu perusahaan = satu database. Uang = integer rupiah.
 * Tanggal = teks YYYY-MM-DD. Periode = teks YYYY-MM.
 *
 * Aturan akuntansi yang dijaga skema ini:
 * - Dokumen transaksi (invoice, pembayaran, mutasi) TERPISAH dari jurnal.
 * - Jurnal punya kepala (journal_entries) + baris (journal_lines).
 * - Jurnal yang sudah diposting tidak bisa dihapus, hanya dibalik (reversal).
 * - Periode yang ditutup tidak bisa diisi jurnal baru (dicek di Server Action).
 * Modul Pajak lengkap dan Aset Tetap adalah Tahap 2/3 — di Tahap 1
 * pajak hanya muncul sebagai akun COA + jurnal otomatis PPN/PPh 23/PPh 21.
 */

export const companies = pgTable("companies", {
  id: text("id").primaryKey(), // "CONTOH"
  name: text("name").notNull(),
  npwp: text("npwp").notNull().default(""),
  address: text("address").notNull().default(""),
  pkp: boolean("pkp").notNull().default(true),
  isExample: boolean("is_example").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const appUsers = pgTable("app_users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  role: text("role").notNull(), // Owner | Finance Manager | Staff Akuntansi | Staff Pajak | Auditor
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

/** Daftar Akun (COA). Kode 4 digit: digit pertama = kelompok. */
export const accounts = pgTable("accounts", {
  code: text("code").primaryKey(), // "1101"
  name: text("name").notNull(),
  group: text("group").notNull(), // aset | hutang | modal | pendapatan | beban
  normal: text("normal").notNull(), // debit | kredit
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const customers = pgTable("customers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  npwp: text("npwp").notNull().default(""),
  contact: text("contact").notNull().default(""),
  termDays: integer("term_days").notNull().default(30),
  creditLimit: integer("credit_limit").notNull().default(0),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const suppliers = pgTable("suppliers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  npwp: text("npwp").notNull().default(""),
  contact: text("contact").notNull().default(""),
  termDays: integer("term_days").notNull().default(30),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const bankAccounts = pgTable("bank_accounts", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(), // "Bank BCA (Contoh)"
  accountCode: text("account_code").notNull(), // kode COA: "1102"
  openingBalance: integer("opening_balance").notNull().default(0),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

/** Mutasi kas/bank yang tidak berasal dari invoice (biaya, setoran modal, dll). */
export const cashMovements = pgTable("cash_movements", {
  id: serial("id").primaryKey(),
  bankAccountId: integer("bank_account_id").references(() => bankAccounts.id),
  date: text("date").notNull().default(""),
  type: text("type").notNull(), // masuk | keluar
  amount: integer("amount").notNull(),
  accountCode: text("account_code").notNull(), // akun lawan — supaya jurnal otomatis terbentuk
  note: text("note").notNull().default(""),
  journalNo: text("journal_no").notNull().default(""),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const salesInvoices = pgTable("sales_invoices", {
  id: serial("id").primaryKey(),
  no: text("no").notNull().unique(), // "INV-2026-001"
  customerId: integer("customer_id").references(() => customers.id),
  date: text("date").notNull().default(""),
  dueDate: text("due_date").notNull().default(""),
  item: text("item").notNull().default(""),
  dpp: integer("dpp").notNull(),
  ppn: integer("ppn").notNull().default(0),
  total: integer("total").notNull(),
  paid: integer("paid").notNull().default(0),
  status: text("status").notNull().default("belum"), // belum | sebagian | lunas | lewat
  journalNo: text("journal_no").notNull().default(""),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const salesPayments = pgTable("sales_payments", {
  id: serial("id").primaryKey(),
  invoiceId: integer("invoice_id")
    .notNull()
    .references(() => salesInvoices.id),
  bankAccountId: integer("bank_account_id").references(() => bankAccounts.id),
  date: text("date").notNull().default(""),
  amount: integer("amount").notNull(),
  note: text("note").notNull().default(""),
  journalNo: text("journal_no").notNull().default(""),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const purchaseInvoices = pgTable("purchase_invoices", {
  id: serial("id").primaryKey(),
  no: text("no").notNull().unique(), // "PB-2026-001"
  supplierId: integer("supplier_id").references(() => suppliers.id),
  date: text("date").notNull().default(""),
  dueDate: text("due_date").notNull().default(""),
  item: text("item").notNull().default(""),
  kind: text("kind").notNull().default("barang"), // barang | jasa
  dpp: integer("dpp").notNull(),
  ppn: integer("ppn").notNull().default(0),
  pph23: integer("pph23").notNull().default(0),
  total: integer("total").notNull(),
  paid: integer("paid").notNull().default(0),
  status: text("status").notNull().default("belum"), // belum | sebagian | lunas
  journalNo: text("journal_no").notNull().default(""),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const purchasePayments = pgTable("purchase_payments", {
  id: serial("id").primaryKey(),
  invoiceId: integer("invoice_id")
    .notNull()
    .references(() => purchaseInvoices.id),
  bankAccountId: integer("bank_account_id").references(() => bankAccounts.id),
  date: text("date").notNull().default(""),
  amount: integer("amount").notNull(),
  note: text("note").notNull().default(""),
  journalNo: text("journal_no").notNull().default(""),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

/** Kepala jurnal. Satu transaksi = satu jurnal (journalNo unik per sumber). */
export const journalEntries = pgTable("journal_entries", {
  no: text("no").primaryKey(), // "J-2026-001"
  date: text("date").notNull().default(""),
  description: text("description").notNull(),
  source: text("source").notNull().default(""), // nomor dokumen asal
  posted: boolean("posted").notNull().default(true),
  reversedBy: text("reversed_by").notNull().default(""), // nomor jurnal pembalik, kalau dibalik
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const journalLines = pgTable("journal_lines", {
  id: serial("id").primaryKey(),
  journalNo: text("journal_no")
    .notNull()
    .references(() => journalEntries.no),
  accountCode: text("account_code")
    .notNull()
    .references(() => accounts.code),
  debit: integer("debit").notNull().default(0),
  credit: integer("credit").notNull().default(0),
});

export const periods = pgTable("periods", {
  period: text("period").primaryKey(), // "2026-11"
  status: text("status").notNull().default("terbuka"), // terbuka | ditutup | terkunci
  note: text("note").notNull().default(""),
  closedAt: timestamp("closed_at"),
});

export const taxRates = pgTable("tax_rates", {
  key: text("key").primaryKey(), // "ppn" | "pph23" | "pph_badan"
  label: text("label").notNull(),
  ratePct: integer("rate_pct").notNull().default(0),
  note: text("note").notNull().default(""),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull().default(""),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const auditLog = pgTable("audit_log", {
  id: serial("id").primaryKey(),
  actor: text("actor").notNull().default(""),
  action: text("action").notNull(),
  refNo: text("ref_no").notNull().default(""),
  note: text("note").notNull().default(""),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
