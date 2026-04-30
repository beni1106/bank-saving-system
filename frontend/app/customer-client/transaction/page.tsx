"use client";

import { useEffect, useState, useMemo } from "react";
import { ArrowDownCircle, ArrowUpCircle, Filter } from "lucide-react";
import { formatRupiah, formatDate } from "@/lib/format";
import {
  customerService,
  Account,
  Transaction,
} from "@/lib/services/customerService";

type FilterType = "all" | "deposit" | "withdraw";

interface EnrichedTransaction extends Transaction {
  deposito_name?: string;
  packet?: string;
}

export default function TransactionHistoryPage() {
  const [transactions, setTransactions] = useState<EnrichedTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterType>("all");

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (!stored) return;
    try {
      const user = JSON.parse(stored);
      loadData(user.id);
    } catch {
      setLoading(false);
    }
  }, []);

  const loadData = async (customerId: number) => {
    try {
      const accounts = await customerService.getAccounts(customerId);
      const accountMap = new Map<number, Account>(
        accounts.map((a) => [a.id, a])
      );

      const txs = await customerService.getTransactionsByCustomer(customerId);

      const enriched: EnrichedTransaction[] = txs.map((tx) => {
        const acc = accountMap.get(tx.account_id);
        return {
          ...tx,
          deposito_name: acc?.deposito_name,
          packet: acc?.packet,
        };
      });

      setTransactions(enriched);
    } catch {
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  };

  const filtered = useMemo(
    () =>
      filter === "all"
        ? transactions
        : transactions.filter((t) => t.type === filter),
    [transactions, filter]
  );

  // Group transaksi per tanggal
  const grouped = useMemo(() => {
    const map = new Map<string, EnrichedTransaction[]>();
    for (const tx of filtered) {
      const raw = tx.date || tx.transaction_date || "";
      const key = raw.split("T")[0];
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(tx);
    }
    return Array.from(map.entries()).sort(
      ([a], [b]) => new Date(b).getTime() - new Date(a).getTime()
    );
  }, [filtered]);

  const formatGroupDate = (dateStr: string) => {
    if (!dateStr) return "Tanggal tidak diketahui";
    const date = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);

    if (date.toDateString() === today.toDateString()) return "Hari ini";
    if (date.toDateString() === yesterday.toDateString()) return "Kemarin";
    return date.toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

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

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header + Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-[var(--font-poppins)]">
            Riwayat Transaksi
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {transactions.length} transaksi dari semua rekening
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Filter size={14} className="text-muted-foreground" />
          {(["all", "deposit", "withdraw"] as FilterType[]).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`text-xs px-3 py-1.5 rounded-full font-medium transition-colors ${
                filter === f
                  ? "bg-[--secondary] text-white"
                  : "bg-[--muted] text-muted-foreground hover:bg-[--border]"
              }`}
            >
              {f === "all" ? "Semua" : f === "deposit" ? "Setor" : "Tarik"}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card-surface text-center py-12">
          <p className="text-muted-foreground">Belum ada transaksi.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {grouped.map(([dateKey, txList]) => (
            <div key={dateKey}>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2 px-1">
                {formatGroupDate(dateKey)}
              </p>

              <div className="card-surface divide-y divide-border">
                {txList.map((tx) => (
                  <div
                    key={tx.id}
                    className="flex items-center gap-4 py-3 first:pt-0 last:pb-0"
                  >
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${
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
                      <p className="text-sm font-medium">
                        {tx.type === "deposit" ? "Setor" : "Tarik"}
                        {tx.packet
                          ? ` • ${tx.packet}`
                          : tx.deposito_name
                          ? ` • ${tx.deposito_name}`
                          : ""}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(tx.date || tx.transaction_date)}
                      </p>
                      {tx.starting_balance !== undefined &&
                        tx.ending_balance !== undefined && (
                          <p className="text-[11px] text-muted-foreground mt-0.5">
                            {formatRupiah(tx.starting_balance)} →{" "}
                            {formatRupiah(tx.ending_balance)}
                          </p>
                        )}
                    </div>

                    <p
                      className={`text-sm font-bold tabular-nums flex-shrink-0 ${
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
            </div>
          ))}
        </div>
      )}
    </div>
  );
}