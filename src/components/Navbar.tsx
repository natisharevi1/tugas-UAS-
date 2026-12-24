"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LayoutDashboard, LogOut, Menu, User, X } from "lucide-react";
import type { User as AppUser } from "@/lib/types";

function BrandMark() {
  return (
    <span className="flex items-center gap-2.5">
      <span className="flex h-8 w-8 items-center justify-center border border-ink bg-ink font-display text-base leading-none text-bg">
        e
      </span>
      <span className="flex items-baseline gap-1.5">
        <span className="font-display text-lg lowercase leading-none tracking-tight text-ink">
          emina
        </span>
        <span className="text-[11px] leading-none text-ink-soft" aria-hidden="true">
          ×
        </span>
        <span className="kicker !text-[0.55rem]">SkinMatch</span>
      </span>
    </span>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<AppUser | null | undefined>(undefined);
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then(async (res) => (res.ok ? ((await res.json()) as { user: AppUser }).user : null))
      .catch(() => null)
      .then((fetched) => {
        if (active) setUser(fetched);
      });
    return () => {
      active = false;
    };
  }, [pathname]);

  async function handleLogout() {
    setOpen(false);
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
    return `border-b pb-0.5 text-[11px] font-semibold uppercase tracking-[0.14em] transition ${
      active
        ? "border-ink text-ink"
        : "border-transparent text-ink-soft hover:border-ink/40 hover:text-ink"
    }`;
  }

  const isAdmin = user?.role === "admin";

  const links = isAdmin
    ? [{ href: "/", label: "Katalog" }, { href: "/admin", label: "Dashboard" }]
    : [
        { href: "/", label: "Katalog" },
        { href: "/kuesioner", label: "Kuesioner" },
        { href: "/riwayat", label: "Riwayat" },
      ];

  return (
    <header className="sticky top-0 z-40 border-b border-ink/15 bg-bg/95 backdrop-blur-md">
      <div className="page-wrap flex h-16 items-center justify-between gap-4">
        <Link href="/" aria-label="Emina × SkinMatch, ke halaman katalog">
          <BrandMark />
        </Link>

        <nav className="hidden items-center gap-6 md:flex" aria-label="Navigasi utama">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className={linkClass(link.href)}>
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {user === undefined && <span className="h-8 w-28 rounded-lg bg-pink-soft" aria-hidden="true" />}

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
              <span className="flex items-center gap-1.5 rounded-md border border-ink/15 bg-white px-2.5 py-1.5 text-sm text-ink-soft">
                <User className="h-4 w-4 text-ink-soft" aria-hidden="true" />
                <span className="max-w-[120px] truncate font-medium text-ink">{user.name}</span>
                {isAdmin && (
                  <span className="border border-ink/20 bg-butter-soft px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.08em] text-ink">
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
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                {loggingOut ? "Keluar..." : "Keluar"}
              </button>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="btn btn-outline btn-sm md:hidden"
          aria-expanded={open}
          aria-controls="menu-mobile"
          aria-label={open ? "Tutup menu" : "Buka menu"}
        >
          {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          Menu
        </button>
      </div>

      {open && (
        <div id="menu-mobile" className="border-t border-line bg-white md:hidden">
          <div className="page-wrap flex flex-col gap-1 py-3">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={`${linkClass(link.href)} !border-transparent !pb-2 !text-sm !font-semibold !tracking-[0.06em]`}
              >
                {link.label}
              </Link>
            ))}
            {user && (
              <Link
                href={isAdmin ? "/admin" : "/riwayat"}
                onClick={() => setOpen(false)}
                className="btn btn-ghost btn-sm justify-start"
              >
                <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                {isAdmin ? "Buka Dashboard" : "Profil & Riwayat"}
              </Link>
            )}
            <div className="mt-2 flex flex-col gap-2 border-t border-line pt-3">
              {user === null && (
                <>
                  <Link href="/login" onClick={() => setOpen(false)} className="btn btn-outline">
                    Masuk
                  </Link>
                  <Link href="/register" onClick={() => setOpen(false)} className="btn btn-primary">
                    Daftar
                  </Link>
                </>
              )}
              {user && (
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="btn btn-outline"
                >
                  {loggingOut ? "Keluar..." : "Keluar"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
