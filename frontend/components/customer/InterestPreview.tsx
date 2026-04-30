"use client";

import { TrendingUp } from "lucide-react";
import { formatRupiah } from "@/lib/format";

interface InterestPreviewProps {
  balance: number;
  yearlyReturn: number;
  months: number;
  withdrawAmount: number;
}

export default function InterestPreview({
  balance,
  yearlyReturn,
  months,
  withdrawAmount,
}: InterestPreviewProps) {
  const monthlyReturn = yearlyReturn / 12 / 100;
  const interest = balance * months * monthlyReturn;
  const endingBalance = balance - withdrawAmount + interest;

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-3">
      <div className="flex items-center gap-2 text-blue-700">
        <TrendingUp className="w-4 h-4" />
        <span className="font-medium">Pratinjau Bunga</span>
      </div>

      <div className="grid grid-cols-2 gap-4 text-sm">
        <div>
          <p className="text-gray-600">Saldo Saat Ini</p>
          <p className="font-semibold text-gray-900">{formatRupiah(balance)}</p>
        </div>
        <div>
          <p className="text-gray-600">Lama Menabung</p>
          <p className="font-semibold text-gray-900">{months} bulan</p>
        </div>
        <div>
          <p className="text-gray-600">Bunga yang Didapat</p>
          <p className="font-semibold text-green-600">{formatRupiah(interest)}</p>
        </div>
        <div>
          <p className="text-gray-600">Saldo Akhir</p>
          <p className="font-semibold text-gray-900">{formatRupiah(endingBalance)}</p>
        </div>
      </div>

      <div className="text-xs text-gray-500">
        Bunga dihitung berdasarkan return tahunan {yearlyReturn}% per tahun
      </div>
    </div>
  );
}