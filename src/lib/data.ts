import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import * as schema from "@/db/schema";
import * as seed from "./seed-data";
import {
  accountBalance,
  computeBalanceSheet,
  computeIncomeStatement,
  computeTrialBalance,
  type CoaAccount,
  type Journal,
  type TrialRow,
} from "./journal";
import { todayIso } from "./format";

/* ------------------------- Tipe tampilan ------------------------- */

export type SalesView = seed.SalesInvoiceSeed & { customerId: number };
export type PurchaseView = seed.PurchaseInvoiceSeed & { supplierId: number };
export type BankView = { id: number; name: string; accountCode: string; balance: number };
export type LedgerEntry = { journalNo: string; date: string; description: string; debit: number; credit: number; running: number };
export type DashboardData = {
  cash: number;
  revenue: number;
  expenses: number;
  net: number;
  receivables: number;
  payables: number;
  taxDue: number;
  ppnNet: number;
  overdueSales: SalesView[];
  duePurchases: PurchaseView[];
  journals: Journal[];
  trial: { totalDebit: number; totalCredit: number; balanced: boolean };
};

export function accountName(coa: CoaAccount[], code: string): string {
  return coa.find((a) => a.code === code)?.name ?? code;
}

/* ------------------------- Loader publik ------------------------- */

export async function loadCompany(): Promise<typeof seed.COMPANY> {
  if (db) {
    try {
      const rows = await db.select().from(schema.companies).limit(1);
      if (rows.length > 0) {
        return { id: rows[0].id, name: rows[0].name, npwp: rows[0].npwp, address: rows[0].address, pkp: rows[0].pkp, fiscalYearStart: "2026-01-01", currency: "IDR", isExample: rows[0].isExample };
      }
    } catch {
      // jatuh ke data contoh
    }
  }
  return seed.COMPANY;
}

export async function loadSettings(): Promise<Record<string, string>> {
  if (db) {
    try {
      const rows = await db.select().from(schema.settings);
      const out: Record<string, string> = { ...seed.SETTINGS };
      for (const r of rows) out[r.key] = r.value;
      return out;
    } catch {
      // jatuh ke data contoh
    }
  }
  return { ...seed.SETTINGS };
}

export async function loadCoa(): Promise<CoaAccount[]> {
  if (db) {
    try {
      const rows = await db.select().from(schema.accounts).orderBy(asc(schema.accounts.code));
      if (rows.length > 0) {
        return rows.map((r) => ({ code: r.code, name: r.name, group: r.group as CoaAccount["group"], normal: r.normal as "debit" | "kredit" }));
      }
    } catch {
      // jatuh ke data contoh
    }
  }
  return [...seed.COA];
}

export async function loadJournals(): Promise<Journal[]> {
  if (db) {
    try {
      const [heads, lines] = await Promise.all([
        db.select().from(schema.journalEntries).orderBy(asc(schema.journalEntries.date), asc(schema.journalEntries.no)),
        db.select().from(schema.journalLines).orderBy(asc(schema.journalLines.id)),
      ]);
      if (heads.length > 0) {
        return heads.map((h) => ({
          no: h.no,
          date: h.date,
          description: h.description,
          source: h.source,
          posted: h.posted,
          lines: lines
            .filter((l) => l.journalNo === h.no)
            .map((l) => ({ accountCode: l.accountCode, debit: l.debit, credit: l.credit })),
        }));
      }
    } catch {
      // jatuh ke data contoh
    }
  }
  return seed.JOURNALS.map((j) => ({ ...j, lines: j.lines.map((l) => ({ ...l })) }));
}

export async function loadTrial(): Promise<{ rows: TrialRow[]; totalDebit: number; totalCredit: number; balanced: boolean }> {
  const [coa, journals] = await Promise.all([loadCoa(), loadJournals()]);
  return computeTrialBalance(coa, journals);
}

export async function loadIncome(): Promise<ReturnType<typeof computeIncomeStatement>> {
  const [coa, journals] = await Promise.all([loadCoa(), loadJournals()]);
  return computeIncomeStatement(coa, journals);
}

export async function loadBalance(): Promise<ReturnType<typeof computeBalanceSheet>> {
  const [coa, journals] = await Promise.all([loadCoa(), loadJournals()]);
  return computeBalanceSheet(coa, journals);
}

export async function loadLedger(accountCode: string): Promise<{ account: CoaAccount | null; entries: LedgerEntry[]; balance: number }> {
  const [coa, journals] = await Promise.all([loadCoa(), loadJournals()]);
  const account = coa.find((a) => a.code === accountCode) ?? null;
  if (!account) return { account: null, entries: [], balance: 0 };
  let running = 0;
  const entries: LedgerEntry[] = [];
  const sorted = [...journals].sort((a, b) => (a.date + a.no).localeCompare(b.date + b.no));
  for (const j of sorted) {
    if (!j.posted) continue;
    for (const l of j.lines) {
      if (l.accountCode !== accountCode) continue;
      running += account.normal === "debit" ? l.debit - l.credit : l.credit - l.debit;
      entries.push({ journalNo: j.no, date: j.date, description: j.description, debit: l.debit, credit: l.credit, running });
    }
  }
  return { account, entries, balance: running };
}

export async function loadSales(): Promise<SalesView[]> {
  if (db) {
    try {
      const [rows, custs] = await Promise.all([
        db.select().from(schema.salesInvoices).orderBy(asc(schema.salesInvoices.date)),
        db.select().from(schema.customers),
      ]);
      if (rows.length > 0) {
        return rows.map((r) => ({
          no: r.no,
          customer: custs.find((c) => c.id === r.customerId)?.name ?? "",
          customerId: r.customerId ?? 0,
          date: r.date,
          dueDate: r.dueDate,
          item: r.item,
          dpp: r.dpp,
          ppn: r.ppn,
          total: r.total,
          paid: r.paid,
          status: r.status as SalesView["status"],
          journalNo: r.journalNo,
        }));
      }
    } catch {
      // jatuh ke data contoh
    }
  }
  return seed.SALES_INVOICES.map((s, i) => ({ ...s, customerId: i + 1 }));
}

export async function loadPurchases(): Promise<PurchaseView[]> {
  if (db) {
    try {
      const [rows, sups] = await Promise.all([
        db.select().from(schema.purchaseInvoices).orderBy(asc(schema.purchaseInvoices.date)),
        db.select().from(schema.suppliers),
      ]);
      if (rows.length > 0) {
        return rows.map((r) => ({
          no: r.no,
          supplier: sups.find((s) => s.id === r.supplierId)?.name ?? "",
          supplierId: r.supplierId ?? 0,
          date: r.date,
          dueDate: r.dueDate,
          item: r.item,
          dpp: r.dpp,
          ppn: r.ppn,
          pph23: r.pph23,
          total: r.total,
          paid: r.paid,
          status: r.status as PurchaseView["status"],
          journalNo: r.journalNo,
        }));
      }
    } catch {
      // jatuh ke data contoh
    }
  }
  return seed.PURCHASE_INVOICES.map((p, i) => ({ ...p, supplierId: i + 1 }));
}

export async function loadCash(): Promise<{ banks: BankView[]; movements: seed.CashMovementSeed[] }> {
  const [coa, journals] = await Promise.all([loadCoa(), loadJournals()]);
  const bankOf = (code: string) => accountBalance(code, journals, coa.find((a) => a.code === code)?.normal ?? "debit");
  if (db) {
    try {
      const rows = await db.select().from(schema.bankAccounts).orderBy(asc(schema.bankAccounts.id));
      if (rows.length > 0) {
        return {
          banks: rows.map((r) => ({ id: r.id, name: r.name, accountCode: r.accountCode, balance: bankOf(r.accountCode) })),
          movements: seed.CASH_MOVEMENTS,
        };
      }
    } catch {
      // jatuh ke data contoh
    }
  }
  return {
    banks: seed.BANKS.map((b, i) => ({ id: i + 1, name: b.name, accountCode: b.accountCode, balance: bankOf(b.accountCode) })),
    movements: seed.CASH_MOVEMENTS,
  };
}

export async function loadCustomers(): Promise<seed.CustomerSeed[]> {
  if (db) {
    try {
      const rows = await db.select().from(schema.customers).orderBy(asc(schema.customers.name));
      if (rows.length > 0) return rows.map((r) => ({ name: r.name, npwp: r.npwp, contact: r.contact, termDays: r.termDays, creditLimit: r.creditLimit }));
    } catch {
      // jatuh ke data contoh
    }
  }
  return seed.CUSTOMERS;
}

export async function loadSuppliers(): Promise<seed.SupplierSeed[]> {
  if (db) {
    try {
      const rows = await db.select().from(schema.suppliers).orderBy(asc(schema.suppliers.name));
      if (rows.length > 0) return rows.map((r) => ({ name: r.name, npwp: r.npwp, contact: r.contact, termDays: r.termDays }));
    } catch {
      // jatuh ke data contoh
    }
  }
  return seed.SUPPLIERS;
}

export async function loadUsers(): Promise<seed.UserSeed[]> {
  if (db) {
    try {
      const rows = await db.select().from(schema.appUsers).orderBy(asc(schema.appUsers.id));
      if (rows.length > 0) {
        const byRole = new Map(seed.USERS.map((u) => [u.role, u]));
        return rows.map((r) => {
          const base = byRole.get(r.role);
          return { name: r.name, role: r.role, can: base?.can ?? "", cannot: base?.cannot ?? "" };
        });
      }
    } catch {
      // jatuh ke data contoh
    }
  }
  return seed.USERS;
}

export async function loadPeriods(): Promise<seed.PeriodSeed[]> {
  if (db) {
    try {
      const rows = await db.select().from(schema.periods).orderBy(asc(schema.periods.period));
      if (rows.length > 0) return rows.map((r) => ({ period: r.period, status: r.status as seed.PeriodSeed["status"], note: r.note }));
    } catch {
      // jatuh ke data contoh
    }
  }
  return seed.PERIODS;
}

export async function loadDashboard(): Promise<DashboardData> {
  const [coa, journals, sales, purchases] = await Promise.all([loadCoa(), loadJournals(), loadSales(), loadPurchases()]);
  const bal = (code: string) => accountBalance(code, journals, coa.find((a) => a.code === code)?.normal ?? "debit");
  const income = computeIncomeStatement(coa, journals);
  const trial = computeTrialBalance(coa, journals);
  const today = todayIso();
  const in7 = new Date(today + "T00:00:00").getTime() + 7 * 86_400_000;
  const ppnOut = bal("2102");
  const ppnIn = bal("1105");
  return {
    cash: bal("1101") + bal("1102"),
    revenue: income.revenue,
    expenses: income.expenses,
    net: income.net,
    receivables: bal("1103"),
    payables: bal("2101"),
    taxDue: ppnOut - ppnIn + bal("2103") + bal("2104"),
    ppnNet: ppnOut - ppnIn,
    overdueSales: sales.filter((s) => s.status !== "lunas" && s.dueDate < today),
    duePurchases: purchases.filter((p) => {
      if (p.status === "lunas") return false;
      const d = new Date(p.dueDate + "T00:00:00").getTime();
      return !Number.isNaN(d) && d <= in7;
    }),
    journals,
    trial: { totalDebit: trial.totalDebit, totalCredit: trial.totalCredit, balanced: trial.balanced },
  };
}

/** Apakah periode masih terbuka (boleh diisi jurnal)? */
export async function isPeriodOpen(period: string): Promise<boolean> {
  const periods = await loadPeriods();
  const p = periods.find((x) => x.period === period);
  return !p || p.status === "terbuka";
}

export async function nextJournalNo(prefix = "J"): Promise<string> {
  const journals = await loadJournals();
  const year = new Date().getFullYear();
  const count = journals.filter((j) => j.no.startsWith(`${prefix}-${year}`)).length;
  return `${prefix}-${year}-${String(count + 1).padStart(3, "0")}`;
}
