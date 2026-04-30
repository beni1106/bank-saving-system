"use client";

import { ArrowDownLeft, ArrowUpRight, Clock } from "lucide-react";
import { Transaction, formatRupiah } from "@/lib/services/customerService";

interface TransactionItemProps {
  transaction: Transaction;
  showAccount?: boolean;
}

const formatRelativeDate = (dateString: string): string => {
  if (!dateString) return "-";
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return "-";

  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Hari ini";
  if (diffDays === 1) return "Kemarin";
  if (diffDays < 7) return `${diffDays} hari lalu`;

  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year:
      date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
  });
};

export default function TransactionItem({
  transaction: tx,
  showAccount = false,
}: TransactionItemProps) {
  const isDeposit = tx.type === "deposit";
  const amount = Math.abs(tx.amount);

  // Normalisasi: backend punya "date" (input user) dan "transaction_date" (timestamp)
  // Pakai "date" dulu, fallback ke "transaction_date"
  const displayDate = formatRelativeDate(tx.date || tx.transaction_date);

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 16,
        padding: "16px 0",
        borderBottom: "1px solid #f1f5f9",
      }}
    >
      {/* Icon */}
      <div
        style={{
          width: 44,
          height: 44,
          borderRadius: 12,
          background: isDeposit
            ? "linear-gradient(135deg, #10b981, #059669)"
            : "linear-gradient(135deg, #ef4444, #dc2626)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
          flexShrink: 0,
        }}
      >
        {isDeposit ? (
          <ArrowDownLeft size={20} color="#fff" />
        ) : (
          <ArrowUpRight size={20} color="#fff" />
        )}
      </div>

      {/* Info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}
        >
          <p
            style={{
              margin: 0,
              fontSize: 14,
              fontWeight: 600,
              color: "#1e293b",
              letterSpacing: -0.2,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {isDeposit ? "Setoran" : "Penarikan"}
            {showAccount ? ` • Rekening #${tx.account_id}` : ""}
          </p>
          <div
            style={{
              padding: "2px 8px",
              borderRadius: 8,
              background: isDeposit
                ? "rgba(16, 185, 129, 0.1)"
                : "rgba(239, 68, 68, 0.1)",
              border: `1px solid ${
                isDeposit
                  ? "rgba(16, 185, 129, 0.2)"
                  : "rgba(239, 68, 68, 0.2)"
              }`,
              flexShrink: 0,
            }}
          >
            <span
              style={{
                fontSize: 10,
                fontWeight: 600,
                color: isDeposit ? "#059669" : "#dc2626",
                textTransform: "uppercase",
                letterSpacing: 0.5,
              }}
            >
              {tx.type}
            </span>
          </div>
        </div>

        <div
          style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 2 }}
        >
          <Clock size={12} color="#94a3b8" />
          <span style={{ fontSize: 12, color: "#64748b", fontWeight: 500 }}>
            {displayDate}
          </span>
        </div>
      </div>

      {/* Amount + saldo akhir */}
      <div style={{ textAlign: "right", flexShrink: 0 }}>
        <p
          style={{
            margin: 0,
            fontSize: 16,
            fontWeight: 700,
            color: isDeposit ? "#10b981" : "#ef4444",
            letterSpacing: -0.3,
          }}
        >
          {isDeposit ? "+" : "-"}
          {formatRupiah(amount)}
        </p>
        {tx.ending_balance !== undefined && (
          <p style={{ margin: "2px 0 0", fontSize: 12, color: "#64748b", fontWeight: 500 }}>
            Saldo: {formatRupiah(tx.ending_balance)}
          </p>
        )}
      </div>
    </div>
  );
}