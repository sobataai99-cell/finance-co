import { loadCash, loadCoa, loadSettings } from "@/lib/data";
import { createCashMovementAction } from "@/app/actions";
import { Card, PageTitle, SectionTitle, StatCard, SubmitButton, btnGhost, inputCls, labelCls } from "@/components/ui";
import { formatDate, rupiah } from "@/lib/format";

export default async function KasPage() {
  const [cash, coa, settings] = await Promise.all([loadCash(), loadCoa(), loadSettings()]);
  const total = cash.banks.reduce((s, b) => s + b.balance, 0);
  const masuk = cash.movements.filter((m) => m.type === "masuk").reduce((s, m) => s + m.amount, 0);
  const keluar = cash.movements.filter((m) => m.type === "keluar").reduce((s, m) => s + m.amount, 0);

  return (
    <div>
      <PageTitle title="Kas & Bank" sub="Setiap uang masuk-keluar wajib tercatat di sini atau lewat invoice — dan setiap mutasi otomatis menjadi jurnal." />

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-3">
        <StatCard tone="blue" label="Total kas & bank" value={rupiah(total)} sub={`${cash.banks.length} rekening`} />
        <StatCard tone="green" label="Uang masuk (contoh)" value={rupiah(masuk)} sub="Dari mutasi yang tercatat" />
        <StatCard tone="red" label="Uang keluar (contoh)" value={rupiah(keluar)} sub="Dari mutasi yang tercatat" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <SectionTitle title="Rekening" sub="Saldo dihitung dari jurnal, bukan diketik manual." />
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-xs text-slate-500 uppercase">
                <th className="py-2 pr-2">Rekening</th>
                <th className="py-2 pr-2">Akun</th>
                <th className="py-2 text-right">Saldo</th>
              </tr>
            </thead>
            <tbody>
              {cash.banks.map((b) => (
                <tr key={b.id} className="border-b border-slate-100 last:border-0">
                  <td className="py-2 pr-2 font-semibold">{b.name}</td>
                  <td className="py-2 pr-2 text-slate-500">{b.accountCode}</td>
                  <td className="py-2 text-right font-bold">{rupiah(b.balance)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <h3 className="mt-6 mb-2 font-bold">Rekonsiliasi sederhana</h3>
          <p className="text-sm leading-relaxed text-slate-600">
            Cocokkan saldo di atas dengan rekening koran. Kalau ada selisih, catat penyebabnya sebagai mutasi (misalnya
            biaya admin bank) supaya jurnalnya terbentuk dan selisihnya hilang — jangan ubah saldo secara langsung.
          </p>
          <p className="mt-2 text-xs text-slate-500">
            Batas persetujuan pembayaran saat ini: {rupiah(Number(settings.approval_limit ?? 10000000))} — pembayaran di
            atas batas itu wajib disetujui Owner atau Finance Manager.
          </p>
        </Card>

        <Card>
          <SectionTitle title="Catat mutasi kas / bank" sub="Pilih akun lawan — jurnal terbentuk otomatis dan wajib seimbang." />
          <form action={createCashMovementAction} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelCls} htmlFor="bankAccountId">Rekening</label>
                <select id="bankAccountId" name="bankAccountId" className={inputCls} required>
                  {cash.banks.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelCls} htmlFor="type">Jenis</label>
                <select id="type" name="type" className={inputCls}>
                  <option value="masuk">Masuk</option>
                  <option value="keluar">Keluar</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelCls} htmlFor="date">Tanggal</label>
                <input id="date" name="date" type="date" className={inputCls} />
              </div>
              <div>
                <label className={labelCls} htmlFor="amount">Jumlah (Rp)</label>
                <input id="amount" name="amount" type="number" min="1" className={inputCls} required />
              </div>
            </div>
            <div>
              <label className={labelCls} htmlFor="accountCode">Akun lawan</label>
              <select id="accountCode" name="accountCode" className={inputCls} required>
                {coa.map((a) => (
                  <option key={a.code} value={a.code}>
                    {a.code} — {a.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls} htmlFor="note">Keterangan</label>
              <input id="note" name="note" type="text" placeholder="Mis. biaya listrik, setoran modal" className={inputCls} />
            </div>
            <SubmitButton label="Simpan mutasi" />
          </form>
        </Card>
      </div>

      <Card className="mt-4">
        <SectionTitle title="Riwayat mutasi" sub="Data contoh — mutasi dari pelunasan invoice dan pembayaran juga tercatat sebagai jurnal." />
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-xs text-slate-500 uppercase">
                <th className="py-2 pr-2">Tanggal</th>
                <th className="py-2 pr-2">Rekening</th>
                <th className="py-2 pr-2">Jenis</th>
                <th className="py-2 pr-2">Akun lawan</th>
                <th className="py-2 pr-2">Keterangan</th>
                <th className="py-2 text-right">Jumlah</th>
              </tr>
            </thead>
            <tbody>
              {cash.movements.map((m, i) => (
                <tr key={i} className="border-b border-slate-100 last:border-0">
                  <td className="py-2 pr-2">{formatDate(m.date)}</td>
                  <td className="py-2 pr-2 font-semibold">{m.bank}</td>
                  <td className="py-2 pr-2">{m.type === "masuk" ? "Masuk" : "Keluar"}</td>
                  <td className="py-2 pr-2 text-slate-500">{m.accountCode}</td>
                  <td className="py-2 pr-2">{m.note}</td>
                  <td className={`py-2 text-right font-bold ${m.type === "masuk" ? "text-emerald-700" : "text-red-700"}`}>
                    {m.type === "masuk" ? "+" : "−"}{rupiah(m.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <a href="/akuntansi/jurnal" className={btnGhost + " mt-4 inline-block"}>
          Lihat jurnalnya →
        </a>
      </Card>
    </div>
  );
}
