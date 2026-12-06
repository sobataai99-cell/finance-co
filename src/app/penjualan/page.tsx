import { loadCash, loadCustomers, loadSales, loadSettings } from "@/lib/data";
import { createSalesInvoiceAction, recordSalesPaymentAction } from "@/app/actions";
import { Card, PageTitle, SectionTitle, StatCard, StatusBadge, SubmitButton, inputCls, labelCls } from "@/components/ui";
import { formatDate, rupiah } from "@/lib/format";

export default async function PenjualanPage() {
  const [sales, customers, cash, settings] = await Promise.all([loadSales(), loadCustomers(), loadCash(), loadSettings()]);
  const total = sales.reduce((s, i) => s + i.total, 0);
  const belum = sales.reduce((s, i) => s + (i.total - i.paid), 0);
  const lunas = sales.filter((i) => i.status === "lunas").length;
  const ppnRate = Number(settings.ppn_rate_pct ?? 11);

  return (
    <div>
      <PageTitle title="Penjualan & Piutang" sub={`Invoice penjualan otomatis menjadi jurnal: Piutang + Pendapatan + PPN Keluaran (${ppnRate}%). Status bergerak sendiri: Belum Dibayar, Dibayar Sebagian, Lunas.`} />

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-3">
        <StatCard tone="blue" label="Total invoice" value={rupiah(total)} sub={`${sales.length} invoice`} />
        <StatCard tone="orange" label="Piutang belum dibayar" value={rupiah(belum)} sub="Yang masih harus ditagih" />
        <StatCard tone="green" label="Invoice lunas" value={lunas} sub={`dari ${sales.length} invoice`} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <SectionTitle title="Buat invoice penjualan" sub="PPN dihitung otomatis dari tarif di Data Master — tidak diketik manual." />
          <form action={createSalesInvoiceAction} className="space-y-3">
            <div>
              <label className={labelCls} htmlFor="customerId">Pelanggan</label>
              <select id="customerId" name="customerId" className={inputCls} required>
                {customers.map((c, i) => (
                  <option key={c.name} value={i + 1}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls} htmlFor="item">Barang / jasa</label>
              <input id="item" name="item" type="text" placeholder="Mis. Penjualan Produk" className={inputCls} required />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className={labelCls} htmlFor="date">Tanggal</label>
                <input id="date" name="date" type="date" className={inputCls} />
              </div>
              <div>
                <label className={labelCls} htmlFor="dueDate">Jatuh tempo</label>
                <input id="dueDate" name="dueDate" type="date" className={inputCls} />
              </div>
              <div>
                <label className={labelCls} htmlFor="dpp">Nilai / DPP (Rp)</label>
                <input id="dpp" name="dpp" type="number" min="1" className={inputCls} required />
              </div>
            </div>
            <SubmitButton label="Simpan invoice + buat jurnal" />
          </form>
        </Card>

        <Card>
          <SectionTitle title="Catat pelunasan" sub="Satu pembayaran bisa melunasi sebagian; sisanya tetap menjadi piutang." />
          <form action={recordSalesPaymentAction} className="space-y-3">
            <div>
              <label className={labelCls} htmlFor="invoiceId">Invoice</label>
              <select id="invoiceId" name="invoiceId" className={inputCls} required>
                {sales.map((s, i) => (
                  <option key={s.no} value={i + 1}>
                    {s.no} — {s.customer} (sisa {rupiah(s.total - s.paid)})
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className={labelCls} htmlFor="bankAccountId">Diterima di</label>
                <select id="bankAccountId" name="bankAccountId" className={inputCls} required>
                  {cash.banks.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelCls} htmlFor="payDate">Tanggal</label>
                <input id="payDate" name="date" type="date" className={inputCls} />
              </div>
              <div>
                <label className={labelCls} htmlFor="amount">Jumlah (Rp)</label>
                <input id="amount" name="amount" type="number" min="1" className={inputCls} required />
              </div>
            </div>
            <SubmitButton label="Simpan pelunasan" />
          </form>
          <h3 className="mt-6 mb-2 font-bold">Umur piutang (aging)</h3>
          <p className="text-sm leading-relaxed text-slate-600">
            Piutang dikelompokkan 0–30 hari, 31–60 hari, 61–90 hari, dan di atas 90 hari. Semakin tua kelompoknya,
            semakin merah warnanya — halaman ini menandai invoice yang lewat jatuh tempo dengan lencana merah.
          </p>
        </Card>
      </div>

      <Card className="mt-4">
        <SectionTitle title="Daftar invoice penjualan" />
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-xs text-slate-500 uppercase">
                <th className="py-2 pr-2">Invoice</th>
                <th className="py-2 pr-2">Pelanggan</th>
                <th className="py-2 pr-2">Tanggal</th>
                <th className="py-2 pr-2">Jatuh tempo</th>
                <th className="py-2 text-right">DPP</th>
                <th className="py-2 text-right">PPN</th>
                <th className="py-2 text-right">Total</th>
                <th className="py-2 text-right">Dibayar</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {sales.map((s) => (
                <tr key={s.no} className="border-b border-slate-100 last:border-0">
                  <td className="py-2 pr-2 font-bold text-blue-800">{s.no}</td>
                  <td className="py-2 pr-2">{s.customer}</td>
                  <td className="py-2 pr-2">{formatDate(s.date)}</td>
                  <td className="py-2 pr-2">{formatDate(s.dueDate)}</td>
                  <td className="py-2 text-right">{rupiah(s.dpp)}</td>
                  <td className="py-2 text-right">{rupiah(s.ppn)}</td>
                  <td className="py-2 text-right font-bold">{rupiah(s.total)}</td>
                  <td className="py-2 text-right">{rupiah(s.paid)}</td>
                  <td className="py-2">
                    <StatusBadge status={s.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
