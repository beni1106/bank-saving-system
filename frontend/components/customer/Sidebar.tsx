"use client";

import { useRouter, usePathname } from "next/navigation";
import { LayoutDashboard, CreditCard, ArrowLeftRight, User } from "lucide-react";

export default function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();

  const menus = [
    { label: "Dashboard", path: "/customer-client", icon: LayoutDashboard },
    { label: "Rekening", path: "/customer-client/account", icon: CreditCard },
    { label: "Transaksi", path: "/customer-client/transaction", icon: ArrowLeftRight },
    { label: "Profil", path: "/customer-client/profile", icon: User },
  ];

  // ✅ fix logout
  const handleLogout = () => {
    localStorage.removeItem("user");
    router.replace("/login/customer");
  };

  return (
    <div className="w-60 bg-sidebar border-r border-sidebar-border flex flex-col">
      <div className="p-5 border-b border-sidebar-border">
        <h1 className="font-heading text-lg text-sidebar-primary">VaultBank</h1>
        <p className="text-xs text-muted-foreground">Customer Portal</p>
      </div>

      <div className="flex-1 p-3 space-y-1">
        {menus.map((m) => {
          const Icon = m.icon;
          const active = pathname === m.path;
          return (
            <button
              key={m.path}
              onClick={() => router.push(m.path)}
              className={`flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm transition ${
                active
                  ? "bg-sidebar-accent text-sidebar-primary font-semibold"
                  : "text-muted-foreground hover:bg-muted"
              }`}
            >
              <Icon size={16} />
              {m.label}
            </button>
          );
        })}
      </div>

      <div className="p-4 border-t border-sidebar-border">
        <button
          onClick={handleLogout}
          className="text-sm text-destructive hover:underline"
        >
          Logout
        </button>
      </div>
    </div>
  );
}