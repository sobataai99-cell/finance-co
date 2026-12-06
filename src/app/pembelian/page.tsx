import { loadCash, loadPurchases, loadSettings, loadSuppliers } from "@/lib/data";
import { createPurchaseInvoiceAction, recordPurchasePaymentAction } from "@/app/actions";
import { Card, PageTitle, SectionTitle, StatCard, StatusBadge, SubmitButton, inputCls, labelCls } from "@/components/ui";
import { formatDate, rupiah } from "@/lib/format";

export default async function PembelianPage() {
  const [purchases, suppliers, cash, settings] = await Promise.all([loadPurchases(), loadSuppliers(), loadCash(), loadSettings()]);
  const total = purchases.reduce((s, i) => s + i.total, 0);
  const belum = purchases.reduce((s, i) => s + (i.total - i.pph23 - i.paid), 0);
  const lunas = purchases.filter((i) => i.status === "lunas").length;
  const ppnRate = Number(settings.ppn_rate_pct ?? 11);
  const pph23Rate = Number(settings.pph23_rate_pct ?? 2);
  const approvalLimit = Number(settings.approval_limit ?? 10000000);

  return (
    <div>
      <PageTitle title="Pembelian & Hutang" sub={`Tagihan vendor otomatis menjadi jurnal. Barang: Persediaan + PPN Masukan (${ppnRate}%) + Hutang. Jasa: Biaya + PPh 23 (${pph23Rate}%) dipotong langsung.`} />

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-3">
        <StatCard tone="blue" label="Total tagihan" value={rupiah(total)} sub={`${purchases.length} tagihan`} />
        <StatCard tone="orange" label="Hutang belum dibayar" value={rupiah(belum)} sub="Setelah potongan PPh 23" />
        <StatCard tone="green" label="Tagihan lunas" value={lunas} sub={`dari ${purchases.length} tagihan`} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <SectionTitle title="Catat tagihan vendor" sub="Untuk jasa, sistem langsung menawarkan potongan PPh 23." />
          <form action={createPurchaseInvoiceAction} className="space-y-3">
            <div>
              <label className={labelCls} htmlFor="supplierId">Supplier / vendor</label>
              <select id="supplierId" name="supplierId" className={inputCls} required>
                {suppliers.map((s, i) => (
                  <option key={s.name} value={i + 1}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls} htmlFor="item">Barang / jasa</label>
              <input id="item" name="item" type="text" placeholder="Mis. Pembelian bahan / Jasa konsultan" className={inputCls} required />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className={labelCls} htmlFor="kind">Jenis</label>
                <select id="kind" name="kind" className={inputCls}>
                  <option value="barang">Barang</option>
                  <option value="jasa">Jasa (potong PPh 23)</option>
                </select>
              </div>
              <div>
                <label className={labelCls} htmlFor="date">Tanggal</label>
                <input id="date" name="date" type="date" className={inputCls} />
              </div>
              <div>
                <label className={labelCls} htmlFor="dueDate">Jatuh tempo</label>
                <input id="dueDate" name="dueDate" type="date" className={inputCls} />
              </div>
            </div>
            <div>
              <label className={labelCls} htmlFor="dpp">Nilai / DPP (Rp)</label>
              <input id="dpp" name="dpp" type="number" min="1" className={inputCls} required />
            </div>
            <SubmitButton label="Simpan tagihan + buat jurnal" />
          </form>
        </Card>

        <Card>
          <SectionTitle title="Bayar hutang" sub={`Pembayaran di atas ${rupiah(approvalLimit)} wajib disetujui Owner atau Finance Manager dulu.`} />
          <form action={recordPurchasePaymentAction} className="space-y-3">
            <div>
              <label className={labelCls} htmlFor="invoiceId">Tagihan</label>
              <select id="invoiceId" name="invoiceId" className={inputCls} required>
                {purchases.map((p, i) => (
                  <option key={p.no} value={i + 1}>
                    {p.no} — {p.supplier} (sisa {rupiah(p.total - p.pph23 - p.paid)})
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className={labelCls} htmlFor="bankAccountId">Dibayar dari</label>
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
            <SubmitButton label="Simpan pembayaran" />
          </form>
          <p className="mt-4 text-sm leading-relaxed text-slate-600">
            Tagihan vendor produksi dari OperationKu (bahan hitung HPP) adalah tagihan yang sama dengan yang dibayar di
            sini. Ke depan, kedua aplikasi bisa berbagi data tagihan yang sama supaya tidak dicatat dua kali.
          </p>
        </Card>
      </div>

      <Card className="mt-4">
        <SectionTitle title="Daftar tagihan vendor" />
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-xs text-slate-500 uppercase">
                <th className="py-2 pr-2">Tagihan</th>
                <th className="py-2 pr-2">Supplier</th>
                <th className="py-2 pr-2">Tanggal</th>
                <th className="py-2 pr-2">Jatuh tempo</th>
                <th className="py-2 text-right">DPP</th>
                <th className="py-2 text-right">PPN</th>
                <th className="py-2 text-right">PPh 23</th>
                <th className="py-2 text-right">Total</th>
                <th className="py-2 text-right">Dibayar</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {purchases.map((p) => (
                <tr key={p.no} className="border-b border-slate-100 last:border-0">
                  <td className="py-2 pr-2 font-bold text-blue-800">{p.no}</td>
                  <td className="py-2 pr-2">{p.supplier}</td>
                  <td className="py-2 pr-2">{formatDate(p.date)}</td>
                  <td className="py-2 pr-2">{formatDate(p.dueDate)}</td>
                  <td className="py-2 text-right">{rupiah(p.dpp)}</td>
                  <td className="py-2 text-right">{rupiah(p.ppn)}</td>
                  <td className="py-2 text-right">{rupiah(p.pph23)}</td>
                  <td className="py-2 text-right font-bold">{rupiah(p.total)}</td>
                  <td className="py-2 text-right">{rupiah(p.paid)}</td>
                  <td className="py-2">
                    <StatusBadge status={p.status} />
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
