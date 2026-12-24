"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { User } from "@/lib/types";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then(async (res) => (res.ok ? ((await res.json()) as { user: User }).user : null))
      .catch(() => null)
      .then((fetched) => {
        if (active) setUser(fetched);
      });
    return () => {
      active = false;
    };
  }, [pathname]);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      setUser(null);
      setLoggingOut(false);
      router.push("/");
      router.refresh();
    }
  }

  function linkClass(href: string): string {
    const active =
      href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");
    return `rounded-full px-3 py-1.5 text-sm font-medium transition ${
      active
        ? "bg-ink text-[#f4dfbc] shadow-[0_8px_18px_-12px_rgba(23,19,15,0.9)]"
        : "text-stone-700 hover:bg-sand/80 hover:text-ink"
    }`;
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#e9dccd]/80 bg-cream/75 shadow-[0_10px_30px_-28px_rgba(33,28,24,0.6)] backdrop-blur-xl">
      <div className="page-wrap flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3">
        <Link href="/" className="group flex items-center gap-2.5">
          <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#2e2620] to-[#15110e] font-display text-lg font-bold text-[#eccd99] shadow-[0_10px_20px_-14px_rgba(23,19,15,0.9)] ring-1 ring-[#c9a266]/40 transition group-hover:ring-[#c9a266]/80">
            S
            <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-gold-soft" aria-hidden="true" />
          </span>
          <span className="leading-tight">
            <span className="block font-display text-lg font-semibold tracking-tight">
              SkinMatch
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-dark">
              L&apos;Oréal prototype
            </span>
          </span>
        </Link>

        <nav className="order-3 flex w-full flex-wrap items-center gap-1 border-t border-[#ece0d2]/70 pt-2 md:order-2 md:w-auto md:border-0 md:pt-0">
          <Link href="/produk" className={linkClass("/produk")}>
            Katalog
          </Link>
          {user && user.role !== "admin" && (
            <Link href="/quiz" className={linkClass("/quiz")}>
              Kuesioner
            </Link>
          )}
          {user && user.role !== "admin" && (
            <Link href="/riwayat" className={linkClass("/riwayat")}>
              Riwayat
            </Link>
          )}
          {user?.role === "admin" && (
            <>
              <Link href="/admin" className={linkClass("/admin")}>
                Dashboard
              </Link>
              <Link href="/admin/produk" className={linkClass("/admin/produk")}>
                Kelola Produk
              </Link>
              <Link href="/admin/kuesioner" className={linkClass("/admin/kuesioner")}>
                Kelola Kuesioner
              </Link>
            </>
          )}
        </nav>

        <div className="order-2 flex items-center gap-2 md:order-3">
          {user === undefined && (
            <span className="h-8 w-24 rounded-full bg-sand" aria-hidden="true" />
          )}
          {user === null && (
            <>
              <Link href="/login" className="btn btn-ghost btn-sm">
                Masuk
              </Link>
              <Link href="/register" className="btn btn-primary btn-sm">
                Daftar
              </Link>
            </>
          )}
          {user && (
            <>
              <span className="hidden text-sm text-stone-600 lg:inline">
                Hai, <span className="font-semibold text-ink">{user.name.split(" ")[0]}</span>
                {user.role === "admin" && (
                  <span className="ml-1.5 rounded-full bg-[#f7eedf] px-2 py-0.5 text-[11px] font-semibold text-gold-dark">
                    Admin
                  </span>
                )}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="btn btn-outline btn-sm"
              >
                {loggingOut ? "Keluar..." : "Keluar"}
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
