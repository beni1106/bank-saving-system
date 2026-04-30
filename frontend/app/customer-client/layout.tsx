"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, CreditCard, ArrowLeftRight, User,
  LogOut, ChevronLeft, Menu, Building2, Bell,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/customer-client", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/customer-client/account", label: "Rekening Saya", icon: CreditCard },
  { href: "/customer-client/transaction", label: "Transaksi", icon: ArrowLeftRight },
  { href: "/customer-client/profile", label: "Profil", icon: User },
];

export default function CustomerClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [customer, setCustomer] = useState<{ id: string; name: string } | null>(null);
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    // ✅ FIX: baca key "user" sesuai yang disimpan LoginForm
    const stored = localStorage.getItem("user");

    if (!stored) {
      router.replace("/login/customer");
      return;
    }

    try {
      const parsed = JSON.parse(stored);
      // ✅ pastikan role customer, bukan admin yang nyasar
      if (parsed.role && parsed.role !== "customer") {
        router.replace("/login/customer");
        return;
      }
      setCustomer(parsed);
    } catch {
      localStorage.removeItem("user");
      router.replace("/login/customer");
      return;
    }

    const interval = setInterval(() => setTime(new Date()), 60000);
    return () => clearInterval(interval);
  }, [router]);

  const handleLogout = () => {
    // ✅ FIX: hapus key "user"
    localStorage.removeItem("user");
    router.replace("/login/customer");
  };

  const isActive = (item: (typeof NAV_ITEMS)[0]) => {
    if (item.exact) return pathname === item.href;
    return pathname.startsWith(item.href);
  };

  const greeting = () => {
    const h = time.getHours();
    if (h < 12) return "Selamat Pagi";
    if (h < 17) return "Selamat Siang";
    return "Selamat Malam";
  };

  // Jangan render apapun sebelum customer terload
  if (!customer) return null;

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {mobileOpen && (
        <div
          className="fixed inset-0 z-20 bg-foreground/30 backdrop-blur-sm md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`
          fixed md:relative z-30 flex flex-col h-full
          transition-all duration-300 ease-in-out
          ${collapsed ? "w-[72px]" : "w-[240px]"}
          ${mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
        `}
        style={{ background: "var(--primary)", color: "var(--primary-foreground)" }}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-5 border-b border-white/10">
          <div
            className="flex items-center justify-center rounded-xl shrink-0"
            style={{ width: 40, height: 40, background: "var(--secondary)" }}
          >
            <Building2 size={20} color="white" />
          </div>
          {!collapsed && (
            <div className="overflow-hidden">
              <p className="font-bold text-sm leading-tight">
                Belimbing<span style={{ color: "var(--secondary)" }}> AI</span>
              </p>
              <p className="text-[10px] text-white/50 mt-0.5">Bank Saving System</p>
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="ml-auto hidden md:flex items-center justify-center w-6 h-6 rounded-full bg-white/10 hover:bg-white/20"
          >
            <ChevronLeft
              size={14}
              color="white"
              style={{
                transform: collapsed ? "rotate(180deg)" : "rotate(0deg)",
                transition: "transform 300ms",
              }}
            />
          </button>
        </div>

        {/* Greeting */}
        {!collapsed && (
          <div className="px-4 py-4 border-b border-white/10">
            <p className="text-[11px] text-white/50">{greeting()},</p>
            <p className="text-sm font-semibold text-white truncate">{customer.name}</p>
            <p className="text-[10px] text-white/40 mt-0.5">ID: {customer.id}</p>
          </div>
        )}

        {/* Nav */}
        <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors
                  ${active
                    ? "bg-white text-primary shadow-md"
                    : "text-white/70 hover:bg-white/10 hover:text-white"
                  }`}
              >
                <item.icon size={18} />
                {!collapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="px-2 pb-4 border-t border-white/10 pt-3">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full rounded-xl px-3 py-2.5 text-sm font-medium text-white/60 hover:bg-white/10 hover:text-white transition-colors"
          >
            <LogOut size={18} />
            {!collapsed && <span>Keluar</span>}
          </button>
        </div>
      </aside>

      {/* MAIN */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="flex items-center gap-4 px-6 py-4 border-b border-border">
          <button className="md:hidden" onClick={() => setMobileOpen(true)}>
            <Menu size={20} />
          </button>
          <div className="flex-1">
            <h1 className="text-base font-bold text-foreground">Portal Nasabah</h1>
            <p className="text-xs text-muted-foreground">
              {time.toLocaleDateString("id-ID", {
                weekday: "long", year: "numeric", month: "long", day: "numeric",
              })}
            </p>
          </div>
          <Bell size={18} className="text-muted-foreground" />
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white bg-secondary">
              {customer.name.charAt(0).toUpperCase()}
            </div>
            <div className="hidden sm:block">
              <p className="text-xs font-semibold text-foreground">{customer.name}</p>
              <p className="text-[10px] text-muted-foreground">Nasabah</p>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
}