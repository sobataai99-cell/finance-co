import { loadTrial } from "@/lib/data";
import { Card, PageTitle } from "@/components/ui";
import { rupiah } from "@/lib/format";

export default async function NeracaSaldoPage() {
  const trial = await loadTrial();

  return (
    <div>
      <PageTitle
        title="Neraca Saldo"
        sub="Daftar semua akun beserta total debit dan kreditnya. Kedua total wajib sama — halaman ini adalah alat cek kesehatan pembukuan setiap bulan."
      />

      <Card className="mb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-lg font-bold">
            Total Debit <span className="text-blue-800">{rupiah(trial.totalDebit)}</span> = Total Kredit{" "}
            <span className="text-blue-800">{rupiah(trial.totalCredit)}</span>
          </p>
          <span className={`rounded-full px-3 py-1 text-xs font-bold ${trial.balanced ? "bg-emerald-100 text-emerald-900" : "bg-red-100 text-red-900"}`}>
            {trial.balanced ? "SEIMBANG ✓" : "TIDAK SEIMBANG — PERIKSA JURNAL"}
          </span>
        </div>
      </Card>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-xs text-slate-500 uppercase">
                <th className="py-2 pr-2">Kode</th>
                <th className="py-2 pr-2">Akun</th>
                <th className="py-2 text-right">Total Debit</th>
                <th className="py-2 text-right">Total Kredit</th>
                <th className="py-2 text-right">Saldo</th>
              </tr>
            </thead>
            <tbody>
              {trial.rows.map((r) => (
                <tr key={r.code} className="border-b border-slate-100 last:border-0">
                  <td className="py-2 pr-2 font-bold text-blue-800">{r.code}</td>
                  <td className="py-2 pr-2">{r.name}</td>
                  <td className="py-2 text-right">{r.debitTotal > 0 ? rupiah(r.debitTotal) : "—"}</td>
                  <td className="py-2 text-right">{r.creditTotal > 0 ? rupiah(r.creditTotal) : "—"}</td>
                  <td className="py-2 text-right font-bold">{r.balance !== 0 ? rupiah(r.balance) : "—"}</td>
                </tr>
              ))}
              <tr className="border-t-2 border-slate-300 font-bold">
                <td className="py-2 pr-2" colSpan={2}>
                  Total
                </td>
                <td className="py-2 text-right">{rupiah(trial.totalDebit)}</td>
                <td className="py-2 text-right">{rupiah(trial.totalCredit)}</td>
                <td className="py-2 text-right">—</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
