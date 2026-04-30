"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CreditCard, ChevronRight, TrendingUp } from "lucide-react";
import { formatRupiah } from "@/lib/format";
import { customerService, Account } from "@/lib/services/customerService";

export default function AccountListPage() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (!stored) return;
    try {
      const user = JSON.parse(stored);
      customerService
        .getAccounts(user.id)
        .then(setAccounts)
        .catch(() => setAccounts([]))
        .finally(() => setLoading(false));
    } catch {
      setLoading(false);
    }
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div
          className="w-10 h-10 rounded-full border-4 border-t-transparent animate-spin"
          style={{
            borderColor: "var(--secondary)",
            borderTopColor: "transparent",
          }}
        />
      </div>
    );
  }

  const totalBalance = accounts.reduce((s, a) => s + a.balance, 0);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold font-[var(--font-poppins)]">
            Rekening Saya
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {accounts.length} rekening aktif
          </p>
        </div>
        {accounts.length > 0 && (
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Total Saldo</p>
            <p className="text-xl font-bold tabular-nums">
              {formatRupiah(totalBalance)}
            </p>
          </div>
        )}
      </div>

      {accounts.length === 0 ? (
        <div className="card-surface text-center py-12">
          <CreditCard size={40} className="mx-auto text-border" />
          <p className="mt-4 text-muted-foreground">Belum memiliki rekening</p>
          <p className="text-xs text-muted-foreground mt-1">
            Hubungi bank untuk membuka rekening baru
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {accounts.map((acc) => {
            const monthlyInterest =
              (acc.yearly_return / 12 / 100) * acc.balance;
            return (
              <Link
                key={acc.id}
                href={`/customer-client/account/${acc.id}`}
                className="card-surface flex items-center gap-4 p-5 hover:bg-[--muted] transition-colors group"
              >
                {/* Avatar huruf pertama deposito */}
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[--primary] to-[--secondary] flex items-center justify-center text-white font-bold text-lg shrink-0">
                  {(acc.deposito_name ?? "D").charAt(0).toUpperCase()}
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-semibold truncate">
                    {acc.packet}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {acc.deposito_name} • {acc.yearly_return}% p.a.
                  </p>
                  {/* Estimasi bunga bulanan */}
                  <p className="text-xs text-[--accent] flex items-center gap-1 mt-1">
                    <TrendingUp size={11} />
                    +{formatRupiah(monthlyInterest)} / bulan
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <p className="text-xl font-bold tabular-nums">
                    {formatRupiah(acc.balance)}
                  </p>
                  <ChevronRight
                    size={16}
                    className="ml-auto mt-1 text-muted-foreground group-hover:text-[--secondary] transition-colors"
                  />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}