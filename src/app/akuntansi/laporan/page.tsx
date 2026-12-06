import Link from "next/link";
import { loadBalance, loadIncome } from "@/lib/data";
import { Card, PageTitle, SectionTitle } from "@/components/ui";
import { rupiah } from "@/lib/format";

export default async function LaporanPage() {
  const [income, balance] = await Promise.all([loadIncome(), loadBalance()]);

  return (
    <div>
      <PageTitle title="Laporan Keuangan" sub="Dibaca dari jurnal yang sudah diposting — tidak ada angka yang diketik langsung ke laporan. Periode contoh: November 2026 (data contoh)." />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <SectionTitle title="Laba Rugi" sub="Pendapatan dikurangi beban." />
          <table className="w-full text-sm">
            <tbody>
              {income.revenueRows.map((r) => (
                <tr key={r.code} className="border-b border-slate-100">
                  <td className="py-2 pr-2">
                    {r.code} — {r.name}
                  </td>
                  <td className="py-2 text-right">{rupiah(r.balance)}</td>
                </tr>
              ))}
              <tr className="font-bold">
                <td className="py-2 pr-2">Total Pendapatan</td>
                <td className="py-2 text-right">{rupiah(income.revenue)}</td>
              </tr>
              {income.expenseRows.map((r) => (
                <tr key={r.code} className="border-b border-slate-100">
                  <td className="py-2 pr-2">
                    {r.code} — {r.name}
                  </td>
                  <td className="py-2 text-right">({rupiah(r.balance)})</td>
                </tr>
              ))}
              <tr className="font-bold">
                <td className="py-2 pr-2">Total Beban</td>
                <td className="py-2 text-right">({rupiah(income.expenses)})</td>
              </tr>
              <tr className="border-t-2 border-slate-300 font-bold">
                <td className="py-2 pr-2">{income.net >= 0 ? "Laba Bersih" : "Rugi Bersih"}</td>
                <td className={`py-2 text-right ${income.net >= 0 ? "text-emerald-700" : "text-red-700"}`}>{rupiah(income.net)}</td>
              </tr>
            </tbody>
          </table>
          <p className="mt-3 text-xs leading-relaxed text-slate-500">
            Data contoh ini rugi Rp20.700.000 karena baru ada satu invoice penjualan melawan satu bulan gaji penuh —
            wajar untuk contoh, dan angkanya konsisten: pendapatan − beban = laba/rugi.
          </p>
        </Card>

        <Card>
          <SectionTitle title="Neraca" sub="Aset harus sama dengan Hutang + Modal." />
          <table className="w-full text-sm">
            <tbody>
              <tr>
                <td colSpan={2} className="pt-1 pb-1 text-xs font-bold tracking-wide text-slate-500 uppercase">
                  Aset
                </td>
              </tr>
              {balance.assetRows.map((r) => (
                <tr key={r.code} className="border-b border-slate-100">
                  <td className="py-2 pr-2">
                    {r.code} — {r.name}
                  </td>
                  <td className="py-2 text-right">{rupiah(r.balance)}</td>
                </tr>
              ))}
              <tr className="font-bold">
                <td className="py-2 pr-2">Total Aset</td>
                <td className="py-2 text-right">{rupiah(balance.totalAssets)}</td>
              </tr>
              <tr>
                <td colSpan={2} className="pt-4 pb-1 text-xs font-bold tracking-wide text-slate-500 uppercase">
                  Hutang
                </td>
              </tr>
              {balance.liabilityRows.map((r) => (
                <tr key={r.code} className="border-b border-slate-100">
                  <td className="py-2 pr-2">
                    {r.code} — {r.name}
                  </td>
                  <td className="py-2 text-right">{rupiah(r.balance)}</td>
                </tr>
              ))}
              <tr className="font-bold">
                <td className="py-2 pr-2">Total Hutang</td>
                <td className="py-2 text-right">{rupiah(balance.totalLiabilities)}</td>
              </tr>
              <tr>
                <td colSpan={2} className="pt-4 pb-1 text-xs font-bold tracking-wide text-slate-500 uppercase">
                  Modal
                </td>
              </tr>
              {balance.equityRows.map((r) => (
                <tr key={r.code} className="border-b border-slate-100">
                  <td className="py-2 pr-2">
                    {r.code} — {r.name}
                  </td>
                  <td className="py-2 text-right">{rupiah(r.balance)}</td>
                </tr>
              ))}
              <tr className="border-b border-slate-100">
                <td className="py-2 pr-2">Laba Tahun Berjalan</td>
                <td className="py-2 text-right">{rupiah(balance.netIncome)}</td>
              </tr>
              <tr className="font-bold">
                <td className="py-2 pr-2">Total Modal</td>
                <td className="py-2 text-right">{rupiah(balance.totalEquity)}</td>
              </tr>
              <tr className="border-t-2 border-slate-300 font-bold">
                <td className="py-2 pr-2">Total Hutang + Modal</td>
                <td className="py-2 text-right">{rupiah(balance.totalLiabilities + balance.totalEquity)}</td>
              </tr>
            </tbody>
          </table>
          <p className="mt-3 text-sm">
            Status:{" "}
            <span className={`font-bold ${balance.balanced ? "text-emerald-700" : "text-red-700"}`}>
              {balance.balanced ? "SEIMBANG ✓ — Aset = Hutang + Modal" : "TIDAK SEIMBANG — periksa jurnal"}
            </span>
          </p>
        </Card>
      </div>

      <Card className="mt-4">
        <p className="text-sm leading-relaxed text-slate-600">
          Laporan Arus Kas dan Perubahan Modal, rasio keuangan, serta laba per pelanggan/proyek/cabang masuk Tahap 3 —
          fondasinya (jurnal yang seimbang) sudah ada di Tahap 1 ini. Export PDF/Excel juga Tahap 3.
        </p>
        <Link href="/akuntansi/neraca-saldo" className="mt-3 inline-block text-sm font-semibold text-blue-800 underline">
          Cek Neraca Saldo →
        </Link>
      </Card>
    </div>
  );
}
