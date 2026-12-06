import Link from "next/link";
import { loadCoa, loadLedger } from "@/lib/data";
import { Card, PageTitle, SectionTitle } from "@/components/ui";
import { formatDate, rupiah } from "@/lib/format";

export default async function BukuBesarPage({ searchParams }: { searchParams: Promise<{ akun?: string }> }) {
  const { akun } = await searchParams;
  const coa = await loadCoa();
  const code = akun ?? "1102";
  const { account, entries, balance } = await loadLedger(code);

  return (
    <div>
      <PageTitle title="Buku Besar" sub="Riwayat satu akun dari waktu ke waktu, lengkap dengan saldo berjalan. Klik akun di daftar untuk melihat riwayatnya." />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <SectionTitle title="Pilih akun" />
          <ul className="max-h-[480px] space-y-1 overflow-y-auto text-sm">
            {coa.map((a) => (
              <li key={a.code}>
                <Link
                  href={`/akuntansi/buku-besar?akun=${a.code}`}
                  className={`block rounded-lg px-3 py-2 font-semibold ${a.code === code ? "bg-blue-800 text-white" : "text-blue-800 hover:bg-blue-100"}`}
                >
                  {a.code} — {a.name}
                </Link>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="lg:col-span-2">
          {account ? (
            <>
              <SectionTitle
                title={`${account.code} — ${account.name}`}
                sub={`Saldo normal: ${account.normal === "debit" ? "Debit" : "Kredit"} • Saldo akhir: ${rupiah(balance)}`}
              />
              {entries.length === 0 ? (
                <p className="text-sm text-slate-500">Belum ada transaksi pada akun ini.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-left text-xs text-slate-500 uppercase">
                        <th className="py-2 pr-2">Tanggal</th>
                        <th className="py-2 pr-2">Jurnal</th>
                        <th className="py-2 pr-2">Keterangan</th>
                        <th className="py-2 text-right">Debit</th>
                        <th className="py-2 text-right">Kredit</th>
                        <th className="py-2 text-right">Saldo</th>
                      </tr>
                    </thead>
                    <tbody>
                      {entries.map((e, i) => (
                        <tr key={i} className="border-b border-slate-100 last:border-0">
                          <td className="py-2 pr-2">{formatDate(e.date)}</td>
                          <td className="py-2 pr-2 font-semibold text-blue-800">{e.journalNo}</td>
                          <td className="py-2 pr-2">{e.description}</td>
                          <td className="py-2 text-right">{e.debit > 0 ? rupiah(e.debit) : "—"}</td>
                          <td className="py-2 text-right">{e.credit > 0 ? rupiah(e.credit) : "—"}</td>
                          <td className="py-2 text-right font-bold">{rupiah(e.running)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          ) : (
            <p className="text-sm text-slate-500">Akun tidak ditemukan.</p>
          )}
        </Card>
      </div>
    </div>
  );
}
