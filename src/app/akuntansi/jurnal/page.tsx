import { loadCoa, loadJournals } from "@/lib/data";
import { createDepreciationJournalAction, createManualJournalAction, createPayrollJournalAction } from "@/app/actions";
import { Card, PageTitle, SectionTitle, SubmitButton, inputCls, labelCls } from "@/components/ui";
import { formatDate, rupiah } from "@/lib/format";

export default async function JurnalPage() {
  const [journals, coa] = await Promise.all([loadJournals(), loadCoa()]);
  const nameOf = (code: string) => coa.find((a) => a.code === code)?.name ?? code;

  return (
    <div>
      <PageTitle title="Jurnal Umum" sub="Setiap jurnal wajib seimbang: total debit = total kredit. Kalau tidak seimbang, sistem menolak menyimpan. Jurnal yang sudah diposting tidak bisa dihapus, hanya bisa dibalik." />

      <Card className="mb-4">
        <SectionTitle title="Semua jurnal" sub={`${journals.length} jurnal (termasuk saldo awal dan 6 contoh jurnal blueprint).`} />
        <div className="space-y-4">
          {journals.map((j) => (
            <div key={j.no} className="rounded-xl border border-slate-200 p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-bold text-blue-800">
                  {j.no} <span className="font-normal text-slate-500">• {formatDate(j.date)} • sumber: {j.source}</span>
                </p>
                <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-900">Diposting</span>
              </div>
              <p className="mt-1 text-sm text-slate-600">{j.description}</p>
              <table className="mt-3 w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-left text-xs text-slate-500 uppercase">
                    <th className="py-1 pr-2">Akun</th>
                    <th className="py-1 text-right">Debit</th>
                    <th className="py-1 text-right">Kredit</th>
                  </tr>
                </thead>
                <tbody>
                  {j.lines.map((l, i) => (
                    <tr key={i} className="border-b border-slate-100 last:border-0">
                      <td className="py-1 pr-2">
                        {l.accountCode} — {nameOf(l.accountCode)}
                      </td>
                      <td className="py-1 text-right">{l.debit > 0 ? rupiah(l.debit) : "—"}</td>
                      <td className="py-1 text-right">{l.credit > 0 ? rupiah(l.credit) : "—"}</td>
                    </tr>
                  ))}
                  <tr className="font-bold">
                    <td className="py-1 pr-2">Total</td>
                    <td className="py-1 text-right">{rupiah(j.lines.reduce((s, l) => s + l.debit, 0))}</td>
                    <td className="py-1 text-right">{rupiah(j.lines.reduce((s, l) => s + l.credit, 0))}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <SectionTitle title="Jurnal umum manual" sub="Untuk koreksi dan hal yang tidak ada notanya. Isi debit ATAU kredit per baris." />
          <form action={createManualJournalAction} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelCls} htmlFor="date">Tanggal</label>
                <input id="date" name="date" type="date" className={inputCls} />
              </div>
              <div>
                <label className={labelCls} htmlFor="description">Keterangan</label>
                <input id="description" name="description" type="text" placeholder="Mis. Koreksi pencatatan" className={inputCls} required />
              </div>
            </div>
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="grid grid-cols-3 gap-3">
                <select name={`code${i}`} className={inputCls} defaultValue={i <= 2 ? coa[i - 1]?.code : ""}>
                  <option value="">— Pilih akun —</option>
                  {coa.map((a) => (
                    <option key={a.code} value={a.code}>
                      {a.code} — {a.name}
                    </option>
                  ))}
                </select>
                <input name={`debit${i}`} type="number" min="0" placeholder="Debit" className={inputCls} />
                <input name={`credit${i}`} type="number" min="0" placeholder="Kredit" className={inputCls} />
              </div>
            ))}
            <SubmitButton label="Simpan jurnal (wajib seimbang)" />
          </form>
        </Card>

        <div className="space-y-4">
          <Card>
            <SectionTitle title="Jurnal penyesuaian: penyusutan" sub="Contoh blueprint: peralatan disusutkan Rp500.000 per bulan, dijurnal otomatis tiap akhir bulan." />
            <form action={createDepreciationJournalAction} className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelCls} htmlFor="depDate">Tanggal</label>
                <input id="depDate" name="date" type="date" className={inputCls} />
              </div>
              <div>
                <label className={labelCls} htmlFor="depAmount">Jumlah (Rp)</label>
                <input id="depAmount" name="amount" type="number" min="1" defaultValue={500000} className={inputCls} required />
              </div>
              <div className="col-span-2">
                <SubmitButton label="Simpan jurnal penyusutan" />
              </div>
            </form>
          </Card>
          <Card>
            <SectionTitle title="Jurnal gaji" sub="Biaya Gaji (bruto) + Hutang PPh 21 + Bank (bersih). Data gaji detail hanya untuk PPh 21." />
            <form action={createPayrollJournalAction} className="space-y-3">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className={labelCls} htmlFor="payDate">Tanggal</label>
                  <input id="payDate" name="date" type="date" className={inputCls} />
                </div>
                <div>
                  <label className={labelCls} htmlFor="gross">Gaji bruto (Rp)</label>
                  <input id="gross" name="gross" type="number" min="1" className={inputCls} required />
                </div>
                <div>
                  <label className={labelCls} htmlFor="pph21">PPh 21 (Rp)</label>
                  <input id="pph21" name="pph21" type="number" min="0" className={inputCls} required />
                </div>
              </div>
              <SubmitButton label="Simpan jurnal gaji" />
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
