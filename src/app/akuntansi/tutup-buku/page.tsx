import { loadPeriods, loadTrial } from "@/lib/data";
import { closePeriodAction } from "@/app/actions";
import { Card, PageTitle, SectionTitle, SubmitButton, inputCls, labelCls } from "@/components/ui";
import { rupiah } from "@/lib/format";

export default async function TutupBukuPage() {
  const [periods, trial] = await Promise.all([loadPeriods(), loadTrial()]);

  return (
    <div>
      <PageTitle title="Tutup Buku" sub="Setelah bulan ditutup, data bulan itu tidak bisa diubah sembarangan. Koreksi harus lewat jurnal penyesuaian di bulan berjalan dan dengan persetujuan Finance Manager." />

      <Card className="mb-4">
        <SectionTitle title="Status periode" />
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-xs text-slate-500 uppercase">
                <th className="py-2 pr-2">Periode</th>
                <th className="py-2 pr-2">Status</th>
                <th className="py-2">Keterangan</th>
              </tr>
            </thead>
            <tbody>
              {periods.map((p) => (
                <tr key={p.period} className="border-b border-slate-100 last:border-0">
                  <td className="py-2 pr-2 font-bold text-blue-800">{p.period}</td>
                  <td className="py-2 pr-2">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${p.status === "terbuka" ? "bg-emerald-100 text-emerald-900" : "bg-slate-200 text-slate-700"}`}>
                      {p.status === "terbuka" ? "Terbuka" : p.status === "ditutup" ? "Ditutup" : "Terkunci"}
                    </span>
                  </td>
                  <td className="py-2 text-slate-600">{p.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <SectionTitle title="Tutup periode bulanan" sub="Tutup tahun memindahkan laba/rugi ke modal (laba ditahan) dan membuka tahun baru dengan saldo awal." />
          <form action={closePeriodAction} className="space-y-3">
            <div>
              <label className={labelCls} htmlFor="period">Periode (YYYY-MM)</label>
              <input id="period" name="period" type="text" placeholder="2026-11" pattern="\d{4}-\d{2}" className={inputCls} required />
            </div>
            <SubmitButton label="Tutup periode" />
          </form>
          <p className="mt-3 text-xs leading-relaxed text-slate-500">
            Sebelum menutup: pastikan Neraca Saldo seimbang dan jurnal penyesuaian (penyusutan, gaji yang belum dibayar)
            sudah dibuat. Periode yang sudah ditutup tidak bisa diisi jurnal baru.
          </p>
        </Card>
        <Card>
          <SectionTitle title="Cek sebelum tutup buku" />
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between gap-2 border-b border-slate-100 pb-2">
              <dt className="text-slate-500">Neraca Saldo</dt>
              <dd className="font-bold">{trial.balanced ? `Seimbang — ${rupiah(trial.totalDebit)}` : "TIDAK SEIMBANG"}</dd>
            </div>
            <div className="flex justify-between gap-2 border-b border-slate-100 pb-2">
              <dt className="text-slate-500">Total debit</dt>
              <dd className="font-bold">{rupiah(trial.totalDebit)}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">Total kredit</dt>
              <dd className="font-bold">{rupiah(trial.totalCredit)}</dd>
            </div>
          </dl>
        </Card>
      </div>
    </div>
  );
}
