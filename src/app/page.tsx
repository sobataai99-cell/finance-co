import Link from "next/link";
import { loadCompany, loadDashboard } from "@/lib/data";
import { Card, PageTitle, StatCard } from "@/components/ui";
import { formatDate, rupiah } from "@/lib/format";

export default async function DashboardPage() {
  const [company, d] = await Promise.all([loadCompany(), loadDashboard()]);

  return (
    <div>
      <PageTitle title="Dashboard Keuangan" sub={`${company.name} — semua angka dihitung dari jurnal yang sudah diposting. Data contoh ditandai sebagai contoh.`} />

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard tone="blue" label="Kas & Bank" value={rupiah(d.cash)} sub="Kas + semua rekening bank" />
        <StatCard tone={d.net >= 0 ? "green" : "red"} label="Laba / Rugi berjalan" value={rupiah(d.net)} sub={`Pendapatan ${rupiah(d.revenue)} • Beban ${rupiah(d.expenses)}`} />
        <StatCard tone="orange" label="Piutang pelanggan" value={rupiah(d.receivables)} sub={`${d.overdueSales.length} invoice lewat jatuh tempo`} />
        <StatCard tone="red" label="Hutang supplier" value={rupiah(d.payables)} sub={`${d.duePurchases.length} tagihan jatuh tempo 7 hari ke depan`} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="mb-3 text-lg font-bold">Pajak bulan ini</h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between gap-2 border-b border-slate-100 pb-2">
              <dt className="text-slate-500">PPN kurang bayar (Keluaran − Masukan)</dt>
              <dd className="font-bold">{rupiah(d.ppnNet)}</dd>
            </div>
            <div className="flex justify-between gap-2 border-b border-slate-100 pb-2">
              <dt className="text-slate-500">Total pajak terutang (PPN + PPh 21 + PPh 23)</dt>
              <dd className="font-bold">{rupiah(d.taxDue)}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">Neraca Saldo</dt>
              <dd className="font-bold">{d.trial.balanced ? `Seimbang — ${rupiah(d.trial.totalDebit)}` : "TIDAK SEIMBANG — periksa jurnal"}</dd>
            </div>
          </dl>
          <p className="mt-3 text-xs leading-relaxed text-slate-500">
            Modul Pajak lengkap (SPT, bukti potong, kalender pajak) adalah Tahap 2. Di Tahap 1, angka pajak di atas
            sudah benar karena ditarik dari jurnal — bukan dihitung manual.
          </p>
          <Link href="/akuntansi/laporan" className="mt-3 inline-block text-sm font-semibold text-blue-800 underline">
            Lihat Laporan Keuangan →
          </Link>
        </Card>

        <Card>
          <h2 className="mb-3 text-lg font-bold">Perlu perhatian</h2>
          <ul className="space-y-2 text-sm">
            {d.overdueSales.map((s) => (
              <li key={s.no} className="rounded-xl bg-red-50 px-3 py-2 text-red-900">
                Invoice <strong>{s.no}</strong> ({s.customer}, {rupiah(s.total - s.paid)} belum dibayar) lewat jatuh tempo{" "}
                {formatDate(s.dueDate)}.
              </li>
            ))}
            {d.duePurchases.map((p) => (
              <li key={p.no} className="rounded-xl bg-amber-50 px-3 py-2 text-amber-900">
                Tagihan <strong>{p.no}</strong> ({p.supplier}, {rupiah(p.total - p.pph23 - p.paid)}) jatuh tempo{" "}
                {formatDate(p.dueDate)}.
              </li>
            ))}
            {d.overdueSales.length === 0 && d.duePurchases.length === 0 && (
              <li className="text-slate-500">Tidak ada piutang lewat tempo atau hutang yang segera jatuh tempo.</li>
            )}
          </ul>
          <h2 className="mt-6 mb-3 text-lg font-bold">Jurnal terakhir</h2>
          <ul className="space-y-2 text-sm">
            {d.journals.slice(-4).reverse().map((j) => (
              <li key={j.no} className="flex justify-between gap-2 border-b border-slate-100 pb-2 last:border-0">
                <span>
                  <Link href="/akuntansi/jurnal" className="font-semibold text-blue-800 hover:underline">
                    {j.no}
                  </Link>{" "}
                  — {j.description}
                </span>
                <span className="shrink-0 text-slate-500">{formatDate(j.date)}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
