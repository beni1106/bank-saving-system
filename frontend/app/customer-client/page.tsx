"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CreditCard,
  ArrowDownCircle,
  ArrowUpCircle,
  ChevronRight,
  Wallet,
  Activity,
  TrendingUp,
} from "lucide-react";
import { formatRupiah, formatDate } from "@/lib/format";
import {
  customerService,
  Account,
  Transaction,
} from "@/lib/services/customerService";

export default function CustomerDashboardPage() {
  const [customer, setCustomer] = useState<{ id: number; name: string } | null>(
    null
  );
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (!stored) return;
    try {
      const c = JSON.parse(stored);
      setCustomer(c);
      fetchData(c.id);
    } catch {
      setLoading(false);
    }
  }, []);

  const fetchData = async (customerId: number) => {
    try {
      const accs = await customerService.getAccounts(customerId);
      setAccounts(accs);

      if (accs.length > 0) {
        const txs = await customerService.getTransactionsByCustomer(customerId);
        setTransactions(txs.slice(0, 5));
      }
    } catch {
      // gagal diam-diam, state tetap kosong
    } finally {
      setLoading(false);
    }
  };

  const totalBalance = accounts.reduce((s, a) => s + a.balance, 0);
  const totalDeposit = transactions
    .filter((t) => t.type === "deposit")
    .reduce((s, t) => s + t.amount, 0);
  const totalWithdraw = transactions
    .filter((t) => t.type === "withdraw")
    .reduce((s, t) => s + t.amount, 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-3">
          <div
            className="w-10 h-10 rounded-full border-4 border-t-transparent animate-spin"
            style={{
              borderColor: "var(--secondary)",
              borderTopColor: "transparent",
            }}
          />
          <p className="text-muted-foreground text-sm">Memuat data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Hero Banner */}
      <div className="relative rounded-3xl overflow-hidden p-6 md:p-8 text-white bg-gradient-to-br from-[--primary] via-[#1E3A5F] to-[#2E86DE]">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_80%_20%,white,transparent_40%)]" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-white/70 text-sm mb-1">Selamat datang ,</p>
            <h2 className="text-2xl md:text-3xl font-bold font-[var(--font-poppins)]">
              {customer?.name ?? "Nasabah"}
            </h2>
            <p className="text-white/50 text-xs mt-1">
              ID Nasabah • {customer?.id}
            </p>
          </div>
          <div className="text-right">
            <p className="text-white/60 text-xs mb-1">Total Saldo</p>
            <p className="text-3xl md:text-4xl font-bold tabular-nums tracking-tight">
              {formatRupiah(totalBalance)}
            </p>
            <p className="text-white/50 text-xs mt-1">
              {accounts.length} rekening aktif
            </p>
          </div>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          {
            label: "Total Rekening",
            value: accounts.length,
            sub: "aktif",
            Icon: CreditCard,
            color: "var(--secondary)",
            isNum: false,
          },
          {
            label: "Total Setor",
            value: totalDeposit,
            sub: "dari 5 transaksi terakhir",
            Icon: ArrowDownCircle,
            color: "var(--accent)",
            isNum: true,
          },
          {
            label: "Total Tarik",
            value: totalWithdraw,
            sub: "dari 5 transaksi terakhir",
            Icon: ArrowUpCircle,
            color: "var(--destructive)",
            isNum: true,
          },
        ].map((s) => (
          <div key={s.label} className="card-surface flex items-center gap-4 p-5">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center"
              style={{ background: `${s.color}15` }}
            >
              <s.Icon size={22} color={s.color} />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">{s.label}</p>
              <p className="text-xl font-bold tabular-nums">
                {s.isNum ? formatRupiah(s.value as number) : s.value}
              </p>
              <p className="text-[11px] text-muted-foreground">{s.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Rekening + Transaksi */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Rekening */}
        <div className="card-surface">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-sm flex items-center gap-2">
              <Wallet size={18} className="text-[--primary]" />
              Rekening Saya
            </h3>
            <Link
              href="/customer-client/account"
              className="text-xs font-medium text-[--secondary] hover:underline"
            >
              Lihat semua
            </Link>
          </div>
          {accounts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <CreditCard size={32} className="text-border" />
              <p className="mt-2 text-sm text-muted-foreground">
                Belum ada rekening
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {accounts.slice(0, 3).map((acc) => (
                <Link
                  key={acc.id}
                  href={`/customer-client/account/${acc.id}`}
                  className="flex items-center gap-4 p-4 rounded-2xl bg-[--muted] hover:bg-[--background] transition-colors"
                >
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[--primary] to-[--secondary] flex items-center justify-center text-white font-bold text-sm">
                    {(acc.deposito_name ?? "D").charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate">
                      {acc.packet}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {acc.deposito_name} • {acc.yearly_return}% p.a.
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold tabular-nums">
                      {formatRupiah(acc.balance)}
                    </p>
                    <ChevronRight
                      size={14}
                      className="ml-auto mt-0.5 text-muted-foreground"
                    />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Transaksi Terbaru */}
        <div className="card-surface">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-sm flex items-center gap-2">
              <Activity size={18} className="text-[--primary]" />
              Transaksi Terbaru
            </h3>
            <Link
              href="/customer-client/transaction"
              className="text-xs font-medium text-[--secondary] hover:underline"
            >
              Lihat semua
            </Link>
          </div>
          {transactions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <Activity size={32} className="text-border" />
              <p className="mt-2 text-sm text-muted-foreground">
                Belum ada transaksi
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {transactions.map((tx) => (
                <div key={tx.id} className="flex items-center gap-3">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                      tx.type === "deposit"
                        ? "bg-[--accent]/10 text-[--accent]"
                        : "bg-[--destructive]/10 text-[--destructive]"
                    }`}
                  >
                    {tx.type === "deposit" ? (
                      <ArrowDownCircle size={16} />
                    ) : (
                      <ArrowUpCircle size={16} />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold">
                      {tx.type === "deposit" ? "Setor" : "Tarik"}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {/* Pakai date (input user) atau transaction_date (timestamp server) */}
                      {formatDate(tx.date || tx.transaction_date)}
                    </p>
                  </div>
                  <p
                    className={`text-sm font-bold tabular-nums ${
                      tx.type === "deposit"
                        ? "text-[--accent]"
                        : "text-[--destructive]"
                    }`}
                  >
                    {tx.type === "deposit" ? "+" : "-"}
                    {formatRupiah(tx.amount)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Estimasi Bunga Bulanan */}
      {accounts.length > 0 && (
        <div className="card-surface">
          <h3 className="font-semibold text-sm flex items-center gap-2 mb-4">
            <TrendingUp size={18} className="text-[--accent]" />
            Estimasi Bunga Bulanan
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {accounts.map((acc) => {
              const monthly =
                (acc.yearly_return / 12 / 100) * acc.balance;
              return (
                <div
                  key={acc.id}
                  className="flex justify-between items-center p-3 rounded-xl bg-[--muted]"
                >
                  <div>
                    <p className="text-xs font-semibold">{acc.packet}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {acc.yearly_return}% / tahun
                    </p>
                  </div>
                  <p className="text-sm font-bold tabular-nums text-[--accent]">
                    +{formatRupiah(monthly)}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}