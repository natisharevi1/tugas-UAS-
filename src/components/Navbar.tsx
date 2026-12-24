"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LayoutDashboard, LogOut, Menu, User, X } from "lucide-react";
import type { User as AppUser } from "@/lib/types";

function BrandMark() {
  return (
    <span className="flex items-center gap-2">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose text-lg font-bold text-white shadow-[0_8px_18px_-12px_rgba(207,92,129,0.9)]">
        e
      </span>
      <span className="flex items-baseline gap-1.5">
        <span className="font-display text-lg font-bold lowercase tracking-tight text-ink">
          emina
        </span>
        <span className="text-sm text-ink-soft">×</span>
        <span className="font-display text-lg font-semibold tracking-tight text-rose-dark">
          SkinMatch
        </span>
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
    return `rounded-lg px-3 py-2 text-sm font-medium transition ${
      active ? "bg-pink text-rose-ink" : "text-ink-soft hover:bg-pink-soft hover:text-ink"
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
    <header className="sticky top-0 z-40 border-b border-line/80 bg-bg/90 backdrop-blur-md">
      <div className="page-wrap flex h-16 items-center justify-between gap-4">
        <Link href="/" aria-label="Emina × SkinMatch, ke halaman katalog">
          <BrandMark />
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Navigasi utama">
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
              <span className="flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 text-sm text-ink-soft ring-1 ring-line">
                <User className="h-4 w-4 text-rose" aria-hidden="true" />
                <span className="max-w-[120px] truncate font-medium text-ink">{user.name}</span>
                {isAdmin && <span className="chip chip-rose !text-[10px]">Admin</span>}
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
                className={`${linkClass(link.href)} !text-base`}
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
