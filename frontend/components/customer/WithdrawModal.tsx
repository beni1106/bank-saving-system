"use client";

import { useState, useEffect } from "react";
import { X, TrendingUp, Loader2 } from "lucide-react";
import { formatRupiah } from "@/lib/format";
import { customerService } from "@/lib/services/customerService";

interface WithdrawModalProps {
  account: {
    id: number;
    packet: string;
    balance: number;
    yearly_return: number;
    deposito_name?: string;
  };
  onClose: () => void;
  onSuccess: () => void;
}

export default function WithdrawModal({
  account,
  onClose,
  onSuccess,
}: WithdrawModalProps) {
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [startDate, setStartDate] = useState<string | null>(null);
  const [fetchingDate, setFetchingDate] = useState(true);
  const [preview, setPreview] = useState<{
    interest: number;
    endingBalance: number;
    months: number;
  } | null>(null);

  // Fetch tanggal deposit pertama saat modal dibuka
  useEffect(() => {
    setFetchingDate(true);
    customerService
      .getFirstDepositDate(account.id)
      .then((date) => setStartDate(date))
      .catch(() => setStartDate(new Date().toISOString().split("T")[0]))
      .finally(() => setFetchingDate(false));
  }, [account.id]);

  const calculatePreview = (withdrawAmount: number) => {
    if (!startDate) return;

    const start = new Date(startDate);
    const end = new Date();
    let months =
      (end.getFullYear() - start.getFullYear()) * 12 +
      (end.getMonth() - start.getMonth());
    if (months <= 0) months = 1;

    const monthlyReturn = account.yearly_return / 12 / 100;
    const interest = account.balance * months * monthlyReturn;
    const endingBalance = account.balance - withdrawAmount + interest;

    setPreview({ interest, endingBalance, months });
  };

  const handleAmountChange = (val: string) => {
    const clean = val.replace(/\D/g, "");
    setAmount(clean);
    setError("");
    const num = parseFloat(clean);
    if (!isNaN(num) && num > 0) {
      calculatePreview(num);
    } else {
      setPreview(null);
    }
  };

  const handleSubmit = async () => {
    const numeric = parseFloat(amount);
    if (isNaN(numeric) || numeric <= 0) {
      setError("Nominal harus lebih dari 0");
      return;
    }
    if (numeric > account.balance) {
      setError("Saldo tidak mencukupi");
      return;
    }
    if (!startDate) {
      setError("Tidak dapat menentukan tanggal mulai deposito");
      return;
    }

    setLoading(true);
    try {
      await customerService.withdraw(
        account.id,
        numeric,
        new Date().toISOString().split("T")[0],
        startDate
      );
      onSuccess();
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ?? "Gagal melakukan penarikan";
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
              Tarik dari {account.packet}
            </h2>
            {account.deposito_name && (
              <p className="text-xs text-white/50 mt-0.5">
                {account.deposito_name} • {account.yearly_return}% p.a.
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

        {/* Saldo */}
        <div className="bg-white/5 rounded-xl p-3 mb-4">
          <p className="text-xs text-white/60">Saldo tersedia</p>
          <p className="text-2xl font-bold text-white mt-0.5">
            {formatRupiah(account.balance)}
          </p>
          {startDate && !fetchingDate && (
            <p className="text-[11px] text-white/40 mt-1">
              Deposito sejak:{" "}
              {new Date(startDate).toLocaleDateString("id-ID", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>
          )}
        </div>

        {/* Input */}
        {fetchingDate ? (
          <div className="flex items-center justify-center gap-2 py-4 text-white/60 text-sm">
            <Loader2 size={16} className="animate-spin" />
            Menghitung periode deposito...
          </div>
        ) : (
          <>
            <input
              type="text"
              inputMode="numeric"
              value={amount}
              onChange={(e) => handleAmountChange(e.target.value)}
              placeholder="Masukkan nominal penarikan"
              className="w-full p-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder:text-white/40 mb-3 outline-none focus:border-white/40 transition-colors"
            />
            {error && (
              <p className="text-red-400 text-xs mb-3">{error}</p>
            )}

            {/* Preview Bunga */}
            {preview && (
              <div className="bg-white/5 border border-white/10 rounded-xl p-3 mb-4 space-y-2">
                <div className="flex items-center gap-1.5 mb-2">
                  <TrendingUp size={14} className="text-green-400" />
                  <span className="text-xs font-semibold text-white/80">
                    Estimasi Perhitungan
                  </span>
                </div>
                <div className="flex justify-between text-sm text-white/70">
                  <span>Periode deposito</span>
                  <span>{preview.months} bulan</span>
                </div>
                <div className="flex justify-between text-sm text-white/70">
                  <span>
                    Bunga ({account.yearly_return / 12}% × {preview.months}{" "}
                    bln)
                  </span>
                  <span className="text-green-400">
                    +{formatRupiah(preview.interest)}
                  </span>
                </div>
                <div className="flex justify-between text-sm text-white/70">
                  <span>Jumlah ditarik</span>
                  <span className="text-red-400">
                    -{formatRupiah(parseFloat(amount))}
                  </span>
                </div>
                <div className="border-t border-white/10 pt-2 flex justify-between font-semibold text-white">
                  <span>Saldo Akhir</span>
                  <span
                    className={
                      preview.endingBalance >= 0
                        ? "text-white"
                        : "text-red-400"
                    }
                  >
                    {formatRupiah(preview.endingBalance)}
                  </span>
                </div>
              </div>
            )}

            <button
              onClick={handleSubmit}
              disabled={loading || !amount}
              className="btn-danger w-full py-3 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Memproses...
                </>
              ) : (
                "Konfirmasi Tarik"
              )}
            </button>
          </>
        )}
      </div>
    </div>
  );
}