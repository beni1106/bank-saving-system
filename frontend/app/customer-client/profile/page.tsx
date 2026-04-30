"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { User, LogOut, CreditCard } from "lucide-react";
import axios from "axios";
import { formatRupiah} from "@/lib/format";

const api = axios.create({ baseURL: "http://localhost:5000" });

export default function ProfilePage() {
  const router = useRouter();
  const [customer, setCustomer] = useState<{ id: number; name: string } | null>(null);
  const [totalBalance, setTotalBalance] = useState(0);
  const [accountCount, setAccountCount] = useState(0);

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (!stored) {
      router.replace("/login/customer");
      return;
    }
    try {
      const c = JSON.parse(stored);
      setCustomer(c);
      api
        .get(`/accounts?customer_id=${c.id}`)
        .then((res) => {
          const accounts = res.data?.data ?? res.data ?? [];
          if (Array.isArray(accounts)) {
            setAccountCount(accounts.length);
            const total = accounts.reduce((sum: number, a: any) => sum + (a.balance ?? 0), 0);
            setTotalBalance(total);
          }
        })
        .catch(() => {});
    } catch {
      router.replace("/login/customer");
    }
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem("user");
    router.replace("/login/customer");
  };

  if (!customer) return null;

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div className="card-surface text-center py-8">
       
        <h1 className="text-2xl font-bold font-[var(--font-poppins)]">{customer.name}</h1>
        <p className="text-muted-foreground text-sm mt-1">ID Nasabah: {customer.id}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="card-surface p-4 flex items-center gap-3">
          <CreditCard size={20} className="text-[--secondary]" />
          <div>
            <p className="text-xs text-muted-foreground">Rekening Aktif</p>
            <p className="text-xl font-bold">{accountCount}</p>
          </div>
        </div>
        <div className="card-surface p-4 flex items-center gap-3">
          <User size={20} className="text-[--primary]" />
          <div>
            <p className="text-xs text-muted-foreground">Total Saldo</p>
            <p className="text-xl font-bold tabular-nums">{formatRupiah(totalBalance)}</p>
          </div>
        </div>
      </div>

<button
  onClick={handleLogout}
  className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-semibold transition-all bg-red-500 hover:bg-red-600 active:scale-95 text-white shadow-lg shadow-red-500/30"
>
  <LogOut size={18} />
  Keluar
</button>
    </div>
  );
}