import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import SidebarLoader, { SidebarSkeleton } from "@/components/SidebarLoader";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

// Aplikasi data: halaman dirender saat diminta (tanggal hari ini dan saldo
// database tidak boleh dibekukan saat build).
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "FinanceCo — Finance, Accounting & Tax",
  description:
    "FinanceCo: aplikasi khusus Finance, Accounting, dan Tax — satu transaksi, satu jurnal otomatis yang seimbang, laporan keuangan, dan pajak yang tertib.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full bg-ivory text-slate-900">
        <Suspense fallback={<SidebarSkeleton />}>
          <SidebarLoader />
        </Suspense>
        <div className="pb-16 lg:pb-0 lg:pl-64">
          <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:py-8">{children}</main>
          <footer className="mx-auto w-full max-w-6xl px-4 pb-8 text-xs leading-relaxed text-slate-400 sm:px-6">
            FinanceCo — Finance, Accounting &amp; Tax. Setiap transaksi cukup dicatat satu kali; jurnal, laporan, dan
            pajak terbentuk otomatis dari transaksi itu. Data contoh awal ditandai sebagai contoh — ganti dengan data
            perusahaan nyata di Data Master. Penyetoran dan pelaporan pajak resmi tetap lewat saluran DJP.
          </footer>
        </div>
      </body>
    </html>
  );
}
