import { loadUsers } from "@/lib/data";
import { Card, PageTitle, SectionTitle } from "@/components/ui";

export default async function HakAksesPage() {
  const users = await loadUsers();

  return (
    <div>
      <PageTitle title="Hak Akses" sub="Uang adalah area paling sensitif — FinanceCo memisahkan siapa yang mencatat, siapa yang menyetujui, dan siapa yang membayar. Satu orang tidak boleh menguasai ketiganya." />

      <Card className="mb-4">
        <SectionTitle title="Lima peran" />
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-xs text-slate-500 uppercase">
                <th className="py-2 pr-2">Pengguna</th>
                <th className="py-2 pr-2">Peran</th>
                <th className="py-2 pr-2">Boleh</th>
                <th className="py-2">Tidak boleh</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.name} className="border-b border-slate-100 align-top last:border-0">
                  <td className="py-2 pr-2 font-bold">{u.name}</td>
                  <td className="py-2 pr-2">
                    <span className="rounded-full bg-blue-800 px-2.5 py-1 text-xs font-bold text-white">{u.role}</span>
                  </td>
                  <td className="py-2 pr-2 leading-relaxed text-slate-700">{u.can}</td>
                  <td className="py-2 leading-relaxed text-slate-700">{u.cannot}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card>
        <SectionTitle title="Aturan yang dijaga" />
        <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-700">
          <li>
            <strong>Batas persetujuan pembayaran</strong> diatur per perusahaan (contoh: di atas Rp10.000.000 wajib
            persetujuan Owner). Pembayaran di atas batas itu ditolak aplikasi sampai disetujui.
          </li>
          <li>
            <strong>Jejak audit:</strong> setiap pembuatan, perubahan, dan persetujuan tercatat dengan nama pengguna dan
            waktunya. Tidak ada perubahan tanpa nama.
          </li>
          <li>
            <strong>Login memakai akun per orang,</strong> bukan satu akun bersama, supaya jejak auditnya bermakna.
          </li>
          <li>
            <strong>Periode yang sudah ditutup</strong> tidak bisa diisi jurnal baru oleh siapa pun, termasuk Owner.
          </li>
        </ul>
      </Card>
    </div>
  );
}
