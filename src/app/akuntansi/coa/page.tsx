import { loadCoa } from "@/lib/data";
import { addAccountAction } from "@/app/actions";
import { COA_GROUP_LABEL } from "@/lib/seed-data";
import { Card, PageTitle, SectionTitle, SubmitButton, inputCls, labelCls } from "@/components/ui";

export default async function CoaPage() {
  const coa = await loadCoa();
  const groups = ["aset", "hutang", "modal", "pendapatan", "beban"] as const;

  return (
    <div>
      <PageTitle title="Daftar Akun (COA)" sub="Kode 4 digit: digit pertama menunjukkan kelompoknya. Akun pajak dibuat terpisah per jenis supaya saldo tiap pajak selalu bisa dibaca tanpa menghitung ulang." />

      {groups.map((g) => (
        <Card key={g} className="mb-4">
          <SectionTitle title={COA_GROUP_LABEL[g]} sub={`${coa.filter((a) => a.group === g).length} akun`} />
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-xs text-slate-500 uppercase">
                  <th className="py-2 pr-2">Kode</th>
                  <th className="py-2 pr-2">Nama akun</th>
                  <th className="py-2">Saldo normal</th>
                </tr>
              </thead>
              <tbody>
                {coa
                  .filter((a) => a.group === g)
                  .map((a) => (
                    <tr key={a.code} className="border-b border-slate-100 last:border-0">
                      <td className="py-2 pr-2 font-bold text-blue-800">{a.code}</td>
                      <td className="py-2 pr-2">{a.name}</td>
                      <td className="py-2 capitalize">{a.normal === "debit" ? "Debit" : "Kredit"}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </Card>
      ))}

      <Card>
        <SectionTitle title="Tambah akun baru" sub="Kelompok dan saldo normalnya mengikuti aturan kelompoknya. Akun yang sudah pernah dipakai tidak bisa dihapus, hanya bisa dinonaktifkan." />
        <form action={addAccountAction} className="grid gap-3 sm:grid-cols-4">
          <div>
            <label className={labelCls} htmlFor="code">Kode (4 digit)</label>
            <input id="code" name="code" type="text" placeholder="1106" className={inputCls} required />
          </div>
          <div>
            <label className={labelCls} htmlFor="name">Nama akun</label>
            <input id="name" name="name" type="text" placeholder="Mis. Bank Mandiri" className={inputCls} required />
          </div>
          <div>
            <label className={labelCls} htmlFor="group">Kelompok</label>
            <select id="group" name="group" className={inputCls}>
              <option value="aset">Aset (1xxx)</option>
              <option value="hutang">Hutang (2xxx)</option>
              <option value="modal">Modal (3xxx)</option>
              <option value="pendapatan">Pendapatan (4xxx)</option>
              <option value="beban">Beban (5xxx–6xxx)</option>
            </select>
          </div>
          <div>
            <label className={labelCls} htmlFor="normal">Saldo normal</label>
            <select id="normal" name="normal" className={inputCls}>
              <option value="debit">Debit</option>
              <option value="kredit">Kredit</option>
            </select>
          </div>
          <div className="sm:col-span-4">
            <SubmitButton label="Tambah akun" />
          </div>
        </form>
      </Card>
    </div>
  );
}
