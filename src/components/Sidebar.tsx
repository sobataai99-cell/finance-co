"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

// Simbol menu (aturan tetap 2026-12-14): ikon gaya Lucide (viewBox 24,
// stroke 2, ujung membulat) yang mewakili makna menu — bukan ubin huruf
// singkatan — supaya saat sidebar diciutkan menu tetap dikenali dari
// simbolnya. lucide-react belum jadi dependensi FinanceCo, jadi SVG inline.
const ICON_PATHS: Record<string, ReactNode> = {
  LayoutDashboard: (<><rect width="7" height="9" x="3" y="3" rx="1" /><rect width="7" height="5" x="14" y="3" rx="1" /><rect width="7" height="9" x="14" y="12" rx="1" /><rect width="7" height="5" x="3" y="16" rx="1" /></>),
  Landmark: (<><line x1="3" x2="21" y1="22" y2="22" /><line x1="6" x2="6" y1="18" y2="11" /><line x1="10" x2="10" y1="18" y2="11" /><line x1="14" x2="14" y1="18" y2="11" /><line x1="18" x2="18" y1="18" y2="11" /><polygon points="12 2 20 7 4 7" /></>),
  ShoppingCart: (<><circle cx="8" cy="21" r="1" /><circle cx="19" cy="21" r="1" /><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" /></>),
  Package: (<><path d="m7.5 4.27 9 5.15" /><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" /><path d="m3.3 7 8.7 5 8.7-5" /><path d="M12 22V12" /></>),
  Calculator: (<><rect width="16" height="20" x="4" y="2" rx="2" /><line x1="8" x2="16" y1="6" y2="6" /><line x1="16" x2="16" y1="14" y2="18" /><path d="M16 10h.01" /><path d="M12 10h.01" /><path d="M8 10h.01" /><path d="M12 14h.01" /><path d="M8 14h.01" /><path d="M12 18h.01" /><path d="M8 18h.01" /></>),
  Settings: (<><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" /><circle cx="12" cy="12" r="3" /></>),
  Gauge: (<><path d="m12 14 4-4" /><path d="M3.34 19a10 10 0 1 1 17.32 0" /></>),
  ListTree: (<><path d="M21 12h-8" /><path d="M21 6H8" /><path d="M21 18h-8" /><path d="M3 6v4c0 1.1.9 2 2 2h3" /><path d="M3 10v6c0 1.1.9 2 2 2h3" /></>),
  BookOpen: (<><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" /><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" /></>),
  BookMarked: (<><path d="M10 2v8l3-3 3 3V2" /><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20" /></>),
  Scale: (<><path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" /><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" /><path d="M7 21h10" /><path d="M12 3v18" /><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2" /></>),
  BarChart3: (<><path d="M3 3v18h18" /><path d="M18 17V9" /><path d="M13 17V5" /><path d="M8 17v-3" /></>),
  Lock: (<><rect width="18" height="11" x="3" y="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></>),
  Database: (<><ellipse cx="12" cy="5" rx="9" ry="3" /><path d="M3 5V19A9 3 0 0 0 21 19V5" /><path d="M3 12A9 3 0 0 0 21 12" /></>),
  ShieldCheck: (<><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" /><path d="m9 12 2 2 4-4" /></>),
  Menu: (<><line x1="4" x2="20" y1="6" y2="6" /><line x1="4" x2="20" y1="12" y2="12" /><line x1="4" x2="20" y1="18" y2="18" /></>),
  X: (<><path d="M18 6 6 18" /><path d="m6 6 12 12" /></>),
  ChevronsLeft: (<><path d="m11 17-5-5 5-5" /><path d="m18 17-5-5 5-5" /></>),
  ChevronsRight: (<><path d="m6 17 5-5-5-5" /><path d="m13 17 5-5-5-5" /></>),
};

function MenuIcon({ name, className = "h-5 w-5" }: { name: string; className?: string }) {
  return (
    <svg
      data-menu-icon={name}
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICON_PATHS[name]}
    </svg>
  );
}

type NavChild = { href: string; label: string; icon: string };
type NavItem = { href: string; label: string; icon: string; children?: NavChild[] };

const NAV: NavItem[] = [
  { href: "/", label: "Dashboard Keuangan", icon: "LayoutDashboard" },
  { href: "/kas", label: "Kas & Bank", icon: "Landmark" },
  { href: "/penjualan", label: "Penjualan & Piutang", icon: "ShoppingCart" },
  { href: "/pembelian", label: "Pembelian & Hutang", icon: "Package" },
  {
    href: "/akuntansi",
    label: "Akuntansi",
    icon: "Calculator",
    children: [
      { href: "/akuntansi", label: "Ringkasan", icon: "Gauge" },
      { href: "/akuntansi/coa", label: "Daftar Akun (COA)", icon: "ListTree" },
      { href: "/akuntansi/jurnal", label: "Jurnal Umum", icon: "BookOpen" },
      { href: "/akuntansi/buku-besar", label: "Buku Besar", icon: "BookMarked" },
      { href: "/akuntansi/neraca-saldo", label: "Neraca Saldo", icon: "Scale" },
      { href: "/akuntansi/laporan", label: "Laporan Keuangan", icon: "BarChart3" },
      { href: "/akuntansi/tutup-buku", label: "Tutup Buku", icon: "Lock" },
    ],
  },
  // Pengaturan = menu + sub-menu (aturan tetap 2026-12-14): bukan label
  // bagian dengan semua item terbuka. Halaman /master tetap bisa diakses
  // sebagai sub-menu pertama.
  {
    href: "/master",
    label: "Pengaturan",
    icon: "Settings",
    children: [
      { href: "/master", label: "Data Master & Pengaturan", icon: "Database" },
      { href: "/hak-akses", label: "Hak Akses", icon: "ShieldCheck" },
    ],
  },
];

function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(href + "/");
}

export default function Sidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  // Menu berpanah: seluruh baris = tombol buka/tutup. Default: menu yang
  // memuat halaman aktif terbuka; klik manual menang sampai pindah halaman.
  const [openOverride, setOpenOverride] = useState<Record<string, boolean>>({});
  const [lastPathname, setLastPathname] = useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setOpenOverride({});
  }

  const nav = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 px-4 pt-5 pb-4">
        <img
          src="/logo-financeku-ikon.png"
          alt="Logo FinanceKu"
          className="h-10 w-10 shrink-0 rounded-xl bg-white object-contain p-1"
        />
        {!collapsed && (
          <div className="min-w-0">
            <p className="truncate text-base font-bold tracking-tight text-white">FinanceCo</p>
            <p className="truncate text-xs text-blue-200">Finance, Accounting &amp; Tax</p>
          </div>
        )}
      </div>
      {!collapsed && (
        <div className="px-4 pb-3">
          <p className="rounded-xl border border-blue-800/60 bg-blue-950/70 px-3 py-2 text-xs font-semibold text-blue-100">
            Masuk sebagai: Finance Manager
          </p>
          <p className="mt-1.5 text-[11px] leading-snug text-blue-200/80">
            Data contoh — ganti perusahaan di Data Master sebelum dipakai nyata.
          </p>
        </div>
      )}
      <nav className="flex-1 overflow-y-auto px-3 pb-4" aria-label="Menu utama">
        {NAV.map((n) => {
          const childActive = n.children?.some(
            (c) => pathname === c.href || (c.href !== n.href && pathname.startsWith(c.href + "/"))
          );
          const active = isActive(pathname, n.href) || !!childActive;
          const linkCls = `mt-1 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
            active ? "bg-blue-800 text-white shadow-[0_2px_8px_rgba(0,0,0,0.35)]" : "text-blue-100 hover:bg-blue-900/60 hover:text-white"
          }`;
          if (!n.children) {
            return (
              <Link
                key={n.href}
                href={n.href}
                onClick={() => setMobileOpen(false)}
                className={`${linkCls} ${collapsed ? "justify-center" : ""}`}
                title={collapsed ? n.label : undefined}
                aria-label={collapsed ? n.label : undefined}
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center">
                  <MenuIcon name={n.icon} />
                </span>
                {!collapsed && <span className="min-w-0 flex-1 truncate">{n.label}</span>}
              </Link>
            );
          }
          const expanded = openOverride[n.href] ?? !!childActive;
          if (collapsed) {
            return (
              <Link
                key={n.href}
                href={n.href}
                onClick={() => setMobileOpen(false)}
                className={`${linkCls} justify-center`}
                title={n.label}
                aria-label={n.label}
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center">
                  <MenuIcon name={n.icon} />
                </span>
              </Link>
            );
          }
          return (
            <div key={n.href}>
              <button
                type="button"
                aria-expanded={expanded}
                aria-label={expanded ? `Tutup sub-menu ${n.label}` : `Buka sub-menu ${n.label}`}
                onClick={() => setOpenOverride((prev) => ({ ...prev, [n.href]: !expanded }))}
                className={`mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition hover:bg-blue-900/60 ${
                  active ? "text-white" : "text-blue-100 hover:text-white"
                }`}
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center">
                  <MenuIcon name={n.icon} />
                </span>
                <span className="min-w-0 flex-1 truncate">{n.label}</span>
                <span className="shrink-0 px-1 text-xs font-bold">{expanded ? "▾" : "▸"}</span>
              </button>
              {expanded && (
                <div className="ml-6 border-l border-blue-800/60 pl-2">
                  {n.children.map((c) => (
                    <Link
                      key={c.href}
                      href={c.href}
                      onClick={() => setMobileOpen(false)}
                      className={`mt-1 flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                        pathname === c.href ? "bg-blue-800 text-white shadow-[0_2px_8px_rgba(0,0,0,0.35)]" : "text-blue-100 hover:bg-blue-900/60 hover:text-white"
                      }`}
                    >
                      <MenuIcon name={c.icon} className="h-4 w-4 shrink-0" />
                      <span className="min-w-0 truncate">{c.label}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>
      <div className="hidden border-t border-blue-900/60 p-3 lg:block">
        <button
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          title={collapsed ? "Lebarkan menu" : "Ciutkan menu"}
          aria-label={collapsed ? "Lebarkan menu" : "Ciutkan menu"}
          className={`flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold text-blue-200 hover:bg-blue-900/60 hover:text-white ${collapsed ? "justify-center" : ""}`}
        >
          <MenuIcon name={collapsed ? "ChevronsRight" : "ChevronsLeft"} className="h-4 w-4 shrink-0" />
          {!collapsed && <span>Ciutkan menu</span>}
        </button>
      </div>
      {!collapsed && (
        <div className="border-t border-blue-900/60 px-4 pt-2 pb-4 text-center">
          <p className="text-[11px] font-semibold leading-tight tracking-wide text-blue-200">by</p>
          <div className="mx-auto mt-1 w-[140px] rounded-xl bg-white p-1.5">
            <img src="/logo-rancang-alur.png" alt="Rancang Alur" className="h-auto w-full" />
          </div>
          <p className="mt-1.5 text-[11px] font-medium leading-tight text-blue-200">Rancang Sistem Sesuai Alurmu</p>
        </div>
      )}
    </div>
  );

  return (
    <>
      <div className="sticky top-0 z-40 flex items-center gap-3 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Buka menu"
          className="rounded-xl border border-slate-200 px-3 py-2 text-slate-700"
        >
          <MenuIcon name="Menu" />
        </button>
        <img src="/logo-financeku-ikon.png" alt="Logo FinanceKu" className="h-8 w-8 shrink-0 rounded-lg bg-white object-contain p-0.5" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-base font-bold tracking-tight text-slate-900">FinanceCo</p>
          <p className="truncate text-xs text-slate-500">Finance, Accounting &amp; Tax</p>
        </div>
        <span className="shrink-0 rounded-full bg-blue-800 px-3 py-1 text-xs font-semibold text-white">Finance</span>
      </div>

      <aside className={`fixed inset-y-0 left-0 z-40 hidden bg-gradient-to-b from-[#0a0f38] to-[#141a52] transition-all lg:block ${collapsed ? "w-20" : "w-64"}`} aria-label="Sidebar">
        {nav}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button type="button" aria-label="Tutup menu" onClick={() => setMobileOpen(false)} className="absolute inset-0 bg-[#0a0f38]/60" />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-gradient-to-b from-[#0a0f38] to-[#141a52] shadow-2xl">
            <div className="flex justify-end p-2">
              <button type="button" onClick={() => setMobileOpen(false)} aria-label="Tutup" className="rounded-lg px-3 py-2 text-blue-200 hover:text-white">
                <MenuIcon name="X" />
              </button>
            </div>
            <div className="h-[calc(100%-3rem)]">{nav}</div>
          </aside>
        </div>
      )}

      <nav className="fixed inset-x-0 bottom-0 z-40 flex border-t border-slate-200 bg-white/95 backdrop-blur lg:hidden" aria-label="Navigasi cepat">
        {[
          { href: "/", label: "Dashboard", icon: "LayoutDashboard" },
          { href: "/kas", label: "Kas & Bank", icon: "Landmark" },
          { href: "/penjualan", label: "Penjualan", icon: "ShoppingCart" },
          { href: "/pembelian", label: "Pembelian", icon: "Package" },
          { href: "/akuntansi", label: "Akuntansi", icon: "Calculator" },
        ].map((n) => (
          <Link
            key={n.href}
            href={n.href}
            className={`flex flex-1 flex-col items-center gap-0.5 px-1 py-2 text-center text-[11px] font-semibold ${isActive(pathname, n.href) ? "text-blue-800" : "text-slate-400"}`}
          >
            <MenuIcon name={n.icon} className="h-5 w-5" />
            {n.label}
          </Link>
        ))}
      </nav>
    </>
  );
}
