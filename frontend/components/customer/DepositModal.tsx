"use client";

import { useState } from "react";
import { X, Loader2 } from "lucide-react";
import { formatRupiah } from "@/lib/format";
import { customerService } from "@/lib/services/customerService";

interface DepositModalProps {
  account: {
    id: number;
    packet: string;
    balance: number;
    deposito_name?: string;
    yearly_return?: number;
  };
  onClose: () => void;
  onSuccess: () => void;
}

export default function DepositModal({
  account,
  onClose,
  onSuccess,
}: DepositModalProps) {
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Format angka dengan titik ribuan untuk display
  const displayAmount = amount
    ? Number(amount).toLocaleString("id-ID")
    : "";

  const handleAmountChange = (val: string) => {
    // Hanya ambil digit
    const clean = val.replace(/\D/g, "");
    setAmount(clean);
    setError("");
  };

  const handleSubmit = async () => {
    const numeric = parseFloat(amount);
    if (isNaN(numeric) || numeric <= 0) {
      setError("Nominal harus lebih dari 0");
      return;
    }
    setLoading(true);
    try {
      await customerService.deposit(
        account.id,
        numeric,
        new Date().toISOString().split("T")[0]
      );
      onSuccess();
    } catch (err: any) {
      const msg = err?.response?.data?.message ?? "Gagal melakukan setoran";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/30 backdrop-blur-sm">
      <div className="glass-card w-full max-w-md p-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-4">
          <div>
            <h2 className="text-lg font-bold text-white">
              Setor ke {account.packet}
            </h2>
            {account.deposito_name && (
              <p className="text-xs text-white/50 mt-0.5">
                {account.deposito_name}
                {account.yearly_return
                  ? ` • ${account.yearly_return}% p.a.`
                  : ""}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="text-white/70 hover:text-white transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Saldo saat ini */}
        <div className="bg-white/5 rounded-xl p-3 mb-4">
          <p className="text-xs text-white/60">Saldo saat ini</p>
          <p className="text-2xl font-bold text-white mt-0.5">
            {formatRupiah(account.balance)}
          </p>
        </div>

        {/* Input Nominal */}
        <div className="relative mb-3">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50 text-sm">
            Rp
          </span>
          <input
            type="text"
            inputMode="numeric"
            value={displayAmount}
            onChange={(e) => handleAmountChange(e.target.value)}
            placeholder="0"
            className="w-full pl-9 pr-3 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder:text-white/30 outline-none focus:border-white/40 transition-colors text-lg font-semibold"
          />
        </div>

        {error && <p className="text-red-400 text-xs mb-3">{error}</p>}

        {/* Preview saldo setelah setor */}
        {amount && !isNaN(Number(amount)) && Number(amount) > 0 && (
          <div className="bg-white/5 border border-white/10 rounded-xl p-3 mb-4 text-sm">
            <div className="flex justify-between text-white/70">
              <span>Saldo setelah setor</span>
              <span className="text-green-400 font-semibold">
                {formatRupiah(account.balance + Number(amount))}
              </span>
            </div>
          </div>
        )}

        <button
          onClick={handleSubmit}
          disabled={loading || !amount || Number(amount) <= 0}
          className="btn-primary w-full py-3 flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Memproses...
            </>
          ) : (
            "Konfirmasi Setor"
          )}
        </button>
      </div>
    </div>
  );
}