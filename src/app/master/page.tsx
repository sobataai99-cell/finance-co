import { loadCash, loadCompany, loadCustomers, loadPeriods, loadSettings, loadSuppliers } from "@/lib/data";
import { addBankAccountAction, addCustomerAction, addSupplierAction, saveSettingsAction } from "@/app/actions";
import { Card, PageTitle, SectionTitle, SubmitButton, inputCls, labelCls } from "@/components/ui";
import { rupiah } from "@/lib/format";

export default async function MasterPage() {
  const [company, customers, suppliers, cash, settings, periods] = await Promise.all([
    loadCompany(),
    loadCustomers(),
    loadSuppliers(),
    loadCash(),
    loadSettings(),
    loadPeriods(),
  ]);
  const banks = cash.banks;

  return (
    <div>
      <PageTitle title="Data Master & Pengaturan" sub="Semua data master dari database — bukan hardcode. Ganti perusahaan contoh di sini saat dipakai untuk perusahaan nyata." />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <SectionTitle title="Profil perusahaan" />
          <form action={saveSettingsAction} className="space-y-3">
            <div>
              <label className={labelCls} htmlFor="companyName">Nama perusahaan</label>
              <input id="companyName" name="companyName" type="text" defaultValue={company.name} className={inputCls} required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelCls} htmlFor="companyNpwp">NPWP</label>
                <input id="companyNpwp" name="companyNpwp" type="text" defaultValue={company.npwp} className={inputCls} />
              </div>
              <div>
                <label className={labelCls} htmlFor="companyPkp">Status PKP</label>
                <select id="companyPkp" name="companyPkp" className={inputCls} defaultValue={company.pkp ? "true" : "false"}>
                  <option value="true">PKP — PPN aktif</option>
                  <option value="false">Non-PKP — PPN tidak aktif</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className={labelCls} htmlFor="ppnRate">Tarif PPN (%)</label>
                <input id="ppnRate" name="ppnRate" type="number" min="0" defaultValue={settings.ppn_rate_pct ?? 11} className={inputCls} />
              </div>
              <div>
                <label className={labelCls} htmlFor="pph23Rate">Tarif PPh 23 (%)</label>
                <input id="pph23Rate" name="pph23Rate" type="number" min="0" defaultValue={settings.pph23_rate_pct ?? 2} className={inputCls} />
              </div>
              <div>
                <label className={labelCls} htmlFor="approvalLimit">Batas persetujuan (Rp)</label>
                <input id="approvalLimit" name="approvalLimit" type="number" min="0" defaultValue={settings.approval_limit ?? 10000000} className={inputCls} />
              </div>
            </div>
            <p className="text-xs text-slate-500">
              Tarif pajak disimpan sebagai data master yang bisa diubah, karena tarif adalah aturan negara yang bisa
              berubah — bukan angka yang dikunci di dalam program.
            </p>
            <SubmitButton label="Simpan pengaturan" />
          </form>
        </Card>

        <Card>
          <SectionTitle title="Periode akuntansi" />
          <ul className="space-y-2 text-sm">
            {periods.map((p) => (
              <li key={p.period} className="flex justify-between gap-2 border-b border-slate-100 pb-2 last:border-0">
                <span className="font-bold text-blue-800">{p.period}</span>
                <span>{p.status === "terbuka" ? "Terbuka" : "Ditutup"}</span>
                <span className="text-slate-500">{p.note}</span>
              </li>
            ))}
          </ul>
          <h3 className="mt-6 mb-2 font-bold">Rekening bank</h3>
          <ul className="space-y-2 text-sm">
            {banks.map((b) => (
              <li key={b.id} className="flex justify-between gap-2 border-b border-slate-100 pb-2 last:border-0">
                <span className="font-semibold">{b.name}</span>
                <span className="text-slate-500">Akun {b.accountCode}</span>
                <span className="font-bold">{rupiah(b.balance)}</span>
              </li>
            ))}
          </ul>
          <form action={addBankAccountAction} className="mt-4 grid grid-cols-3 gap-2">
            <input name="name" type="text" placeholder="Nama rekening" className={inputCls} required />
            <input name="accountCode" type="text" placeholder="Kode akun (1102)" className={inputCls} required />
            <button type="submit" className="rounded-xl bg-blue-800 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-900">
              + Rekening
            </button>
          </form>
        </Card>

        <Card>
          <SectionTitle title="Pelanggan" sub="Kontak, NPWP, termin pembayaran bawaan, dan batas kredit." />
          <ul className="space-y-2 text-sm">
            {customers.map((c) => (
              <li key={c.name} className="border-b border-slate-100 pb-2 last:border-0">
                <p className="font-bold">{c.name}</p>
                <p className="text-slate-500">
                  {c.contact} • Termin {c.termDays} hari • Batas kredit {rupiah(c.creditLimit)}
                </p>
              </li>
            ))}
          </ul>
          <form action={addCustomerAction} className="mt-4 space-y-2">
            <input name="name" type="text" placeholder="Nama pelanggan baru" className={inputCls} required />
            <div className="grid grid-cols-2 gap-2">
              <input name="npwp" type="text" placeholder="NPWP" className={inputCls} />
              <input name="contact" type="text" placeholder="Kontak" className={inputCls} />
            </div>
            <button type="submit" className="rounded-xl bg-blue-800 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-900">
              + Pelanggan
            </button>
          </form>
        </Card>

        <Card>
          <SectionTitle title="Supplier" sub="Kontak, NPWP, dan termin pembayaran bawaan." />
          <ul className="space-y-2 text-sm">
            {suppliers.map((s) => (
              <li key={s.name} className="border-b border-slate-100 pb-2 last:border-0">
                <p className="font-bold">{s.name}</p>
                <p className="text-slate-500">
                  {s.contact} • Termin {s.termDays} hari
                </p>
              </li>
            ))}
          </ul>
          <form action={addSupplierAction} className="mt-4 space-y-2">
            <input name="name" type="text" placeholder="Nama supplier baru" className={inputCls} required />
            <div className="grid grid-cols-2 gap-2">
              <input name="npwp" type="text" placeholder="NPWP" className={inputCls} />
              <input name="contact" type="text" placeholder="Kontak" className={inputCls} />
            </div>
            <button type="submit" className="rounded-xl bg-blue-800 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-900">
              + Supplier
            </button>
          </form>
        </Card>
      </div>
    </div>
  );
}
