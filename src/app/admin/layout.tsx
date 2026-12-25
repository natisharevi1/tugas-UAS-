"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Package,
  ShoppingBag,
  SlidersHorizontal,
} from "lucide-react";
import type { User } from "@/lib/types";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/katalog", label: "Katalog", icon: ShoppingBag },
  { href: "/admin/produk", label: "Kelola Produk", icon: Package },
  { href: "/admin/kuesioner", label: "Kelola Kuesioner", icon: ClipboardList },
  { href: "/admin/aturan", label: "Aturan Rekomendasi", icon: SlidersHorizontal },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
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
      setLoggingOut(false);
      router.push("/");
      router.refresh();
    }
  }

  function isActive(href: string): boolean {
    return href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
  }

  return (
    <div className="min-h-screen bg-[#fdf7f9] lg:flex">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-line bg-white lg:flex">
        <div className="border-b border-line px-5 py-5">
          <Link href="/admin" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose text-lg font-bold text-white">
              e
            </span>
            <span className="leading-tight">
              <span className="block font-display text-sm font-bold">Emina Admin</span>
              <span className="block text-[11px] text-ink-soft">SkinMatch panel</span>
            </span>
          </Link>
        </div>

        <nav className="flex-1 space-y-1 p-3" aria-label="Menu admin">
          {NAV.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  active
                    ? "bg-pink text-rose-ink"
                    : "text-ink-soft hover:bg-pink-soft hover:text-ink"
                }`}
                aria-current={active ? "page" : undefined}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-line p-3">
          <Link
            href="/"
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink-soft hover:bg-pink-soft"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Kembali ke situs
          </Link>
          {user && (
            <div className="rounded-lg bg-bg px-3 py-2.5">
              <p className="truncate text-sm font-semibold">{user.name}</p>
              <p className="truncate text-xs text-ink-soft">{user.email}</p>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="btn btn-outline btn-sm mt-2 w-full"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                {loggingOut ? "Keluar..." : "Keluar"}
              </button>
            </div>
          )}
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        {/* Top bar mobile */}
        <div className="sticky top-0 z-30 border-b border-line bg-white lg:hidden">
          <div className="flex items-center justify-between px-4 py-3">
            <Link href="/admin" className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose text-base font-bold text-white">
                e
              </span>
              <span className="font-display text-sm font-bold">Emina Admin</span>
            </Link>
            <div className="flex gap-1.5">
              <Link href="/" className="btn btn-ghost btn-sm">
                Situs
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="btn btn-outline btn-sm"
              >
                Keluar
              </button>
            </div>
          </div>
          <nav className="flex gap-1 overflow-x-auto px-3 pb-2" aria-label="Menu admin mobile">
            {NAV.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium ${
                    active ? "bg-pink text-rose-ink" : "text-ink-soft hover:bg-pink-soft"
                  }`}
                  aria-current={active ? "page" : undefined}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {user !== undefined && user?.role !== "admin" && (
            <h1 className="sr-only">Akses admin SkinMatch</h1>
          )}
          {children}
        </div>
      </div>
    </div>
  );
}
