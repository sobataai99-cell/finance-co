import Link from "next/link";
import { Card, PageTitle } from "@/components/ui";

const ITEMS = [
  { href: "/akuntansi/coa", title: "Daftar Akun (COA)", desc: "Daftar “kantong-kantong” pembukuan: Kas, Bank, Piutang, Hutang, Modal, Pendapatan, Biaya." },
  { href: "/akuntansi/jurnal", title: "Jurnal Umum", desc: "Catatan harian semua jurnal — otomatis dari transaksi maupun manual. Yang sudah diposting tidak bisa dihapus, hanya dibalik." },
  { href: "/akuntansi/buku-besar", title: "Buku Besar", desc: "Riwayat satu akun dari waktu ke waktu, lengkap dengan saldo berjalan setelah setiap transaksi." },
  { href: "/akuntansi/neraca-saldo", title: "Neraca Saldo", desc: "Daftar semua akun beserta total debit dan kreditnya. Kedua total wajib sama — alat cek kesehatan pembukuan setiap bulan." },
  { href: "/akuntansi/laporan", title: "Laporan Keuangan", desc: "Laba Rugi dan Neraca — bisa per bulan, per kuartal, per tahun, dan dibandingkan antar periode." },
  { href: "/akuntansi/tutup-buku", title: "Tutup Buku", desc: "Mengunci periode bulanan dan tahunan. Tutup tahun memindahkan laba/rugi ke modal (laba ditahan)." },
];

export default function AkuntansiIndex() {
  return (
    <div>
      <PageTitle title="Akuntansi" sub="Jantungnya FinanceCo. Semua transaksi dari modul lain bermuara ke sini sebagai jurnal, dan semua laporan dibaca dari sini." />
      <div className="grid gap-4 lg:grid-cols-2">
        {ITEMS.map((it) => (
          <Card key={it.href}>
            <h2 className="text-lg font-bold">
              <Link href={it.href} className="text-blue-800 hover:underline">
                {it.title} →
              </Link>
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">{it.desc}</p>
          </Card>
        ))}
      </div>
      <Card className="mt-4">
        <p className="text-sm leading-relaxed text-slate-600">
          <strong>Yang dijaga ketat:</strong> angka di laporan keuangan hanya boleh berasal dari jurnal yang seimbang
          dan sudah diposting. Tidak ada jalan pintas mengubah angka laporan secara langsung.
        </p>
      </Card>
    </div>
  );
}
