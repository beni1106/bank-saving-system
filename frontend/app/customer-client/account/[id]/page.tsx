"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { ArrowDownCircle, ArrowUpCircle, Wallet, TrendingUp } from "lucide-react";
import { formatRupiah, formatDate } from "@/lib/format";
import { customerService, Account, Transaction } from "@/lib/services/customerService";
import DepositModal from "@/components/customer/DepositModal";
import WithdrawModal from "@/components/customer/WithdrawModal";

export default function AccountDetailPage() {
  const params = useParams();
  const id = Number(params.id);

  const [account, setAccount] = useState<Account | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<"deposit" | "withdraw" | null>(null);

  const fetchData = async () => {
    if (!id) return;
    setLoading(true);
    try {
      // Ambil customer dari localStorage untuk getAccountById yang enrich deposito info
      const stored = localStorage.getItem("user");
      const customerId = stored ? JSON.parse(stored)?.id : undefined;

      const acc = await customerService.getAccountById(id, customerId);
      setAccount(acc);

      if (acc) {
        const txs = await customerService.getTransactionsByAccount(id);
        // Urutkan dari terbaru
        setTransactions(
          [...txs].sort(
            (a, b) =>
              new Date(b.transaction_date || b.date).getTime() -
              new Date(a.transaction_date || a.date).getTime()
          )
        );
      }
    } catch {
      setAccount(null);
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const handleSuccess = () => {
    setModal(null);
    fetchData();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div
          className="w-10 h-10 rounded-full border-4 border-t-transparent animate-spin"
          style={{ borderColor: "var(--secondary)", borderTopColor: "transparent" }}
        />
      </div>
    );
  }

  if (!account) {
    return (
      <div className="card-surface text-center py-12">
        <p className="text-muted-foreground">Rekening tidak ditemukan.</p>
      </div>
    );
  }

  const totalDeposit = transactions
    .filter((t) => t.type === "deposit")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalWithdraw = transactions
    .filter((t) => t.type === "withdraw")
    .reduce((sum, t) => sum + t.amount, 0);

  const monthlyInterest = ((account.yearly_return / 12) / 100) * account.balance;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header Rekening */}
      <div className="card-surface">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wide">
              {account.deposito_name} • {account.yearly_return}% p.a.
            </p>
            <h1 className="text-2xl font-bold font-[var(--font-poppins)] mt-1">
              {account.packet}
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              ID Rekening: {account.id}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Saldo Saat Ini</p>
            <p className="text-3xl font-bold tabular-nums mt-1">
              {formatRupiah(account.balance)}
            </p>
            <div className="flex gap-2 mt-3 justify-end">
              <button
                onClick={() => setModal("deposit")}
                className="btn-primary text-sm px-4 py-2 flex items-center gap-2"
              >
                <ArrowDownCircle size={16} />
                Setor
              </button>
              <button
                onClick={() => setModal("withdraw")}
                className="btn-danger text-sm px-4 py-2 flex items-center gap-2"
              >
                <ArrowUpCircle size={16} />
                Tarik
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Ringkasan 3 kartu */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          {
            label: "Total Setoran",
            value: totalDeposit,
            color: "var(--accent)",
            Icon: ArrowDownCircle,
          },
          {
            label: "Total Penarikan",
            value: totalWithdraw,
            color: "var(--destructive)",
            Icon: ArrowUpCircle,
          },
          {
            label: "Est. Bunga / Bulan",
            value: monthlyInterest,
            color: "var(--accent)",
            Icon: TrendingUp,
            prefix: "+",
          },
        ].map((s) => (
          <div
            key={s.label}
            className="card-surface p-4 flex items-center gap-3"
          >
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center"
              style={{ background: `${s.color}15` }}
            >
              <s.Icon size={18} color={s.color} />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">{s.label}</p>
              <p
                className="text-lg font-bold tabular-nums"
                style={{ color: s.color }}
              >
                {s.prefix ?? ""}
                {formatRupiah(s.value)}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Riwayat Transaksi */}
      <div className="card-surface">
        <h3 className="font-semibold text-sm flex items-center gap-2 mb-4">
          <Wallet size={18} className="text-[--primary]" />
          Riwayat Transaksi ({transactions.length})
        </h3>

        {transactions.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-6">
            Belum ada transaksi pada rekening ini.
          </p>
        ) : (
          <div className="space-y-3">
            {transactions.map((tx) => (
              <div
                key={tx.id}
                className="flex items-center gap-3 p-2 rounded-xl hover:bg-[--muted] transition-colors"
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
                    {tx.type === "deposit" ? "Setor" : "Tarik"} •{" "}
                    {formatDate(tx.date || tx.transaction_date)}
                  </p>
                  {/* Tampilkan perubahan saldo */}
                  <p className="text-[11px] text-muted-foreground">
                    {formatRupiah(tx.starting_balance)} →{" "}
                    {formatRupiah(tx.ending_balance)}
                  </p>
                </div>

                <p
                  className={`font-semibold tabular-nums flex-shrink-0 ${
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

      {/* Modals */}
      {modal === "deposit" && (
        <DepositModal
          account={account}
          onClose={() => setModal(null)}
          onSuccess={handleSuccess}
        />
      )}
      {modal === "withdraw" && (
        <WithdrawModal
          account={account}
          onClose={() => setModal(null)}
          onSuccess={handleSuccess}
        />
      )}
    </div>
  );
}