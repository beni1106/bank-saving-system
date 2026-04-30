'use client';

import { useEffect, useState } from 'react';
import { getAllTransactions } from '@/lib/api';

interface Transaction {
  id: number; customer_name: string; account_id: number;
  deposito_name: string; type: string; amount: number;
  transaction_date: string; starting_balance: number; ending_balance: number;
}

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'deposit' | 'withdraw'>('all');

  useEffect(() => {
    getAllTransactions()
      .then((res) => {
        const raw = res.data?.data ?? res.data ?? [];
        setTransactions(Array.isArray(raw) ? raw : []);
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'all'
    ? transactions
    : transactions.filter((t) => t.type === filter);

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">
          Semua Transaksi
        </h1>

        <div className="flex gap-2">
          {(['all', 'deposit', 'withdraw'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                filter === f
                  ? 'bg-primary text-primary-foreground'
                  : 'border border-border text-foreground hover:bg-muted'
              }`}
            >
              {f === 'all' ? 'Semua' : f === 'deposit' ? 'Deposit' : 'Withdraw'}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card-surface overflow-hidden p-0">
        <table className="w-full text-sm">

          <thead className="bg-muted border-b border-border">
            <tr>
              {['ID', 'Customer', 'Acc ID', 'Deposito', 'Type', 'Amount', 'Saldo Awal', 'Saldo Akhir', 'Tanggal']
                .map((h) => (
                  <th
                    key={h}
                    className="text-left px-4 py-3 text-muted-foreground"
                  >
                    {h}
                  </th>
                ))}
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan={9} className="text-center py-8 text-muted-foreground">
                  Loading...
                </td>
              </tr>
            ) : filtered.map((t) => (
              <tr
                key={t.id}
                className="border-b border-border last:border-0 hover:bg-muted/50 transition"
              >
                
                <td className="px-4 py-3 text-muted-foreground">
                  {t.id}
                </td>

                <td className="px-4 py-3 font-medium text-foreground">
                  {t.customer_name}
                </td>

                <td className="px-4 py-3 text-muted-foreground">
                  {t.account_id}
                </td>

                <td className="px-4 py-3 text-foreground">
                  {t.deposito_name}
                </td>

                <td className="px-4 py-3">
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      t.type === 'deposit'
                        ? 'bg-accent/10 text-accent'
                        : 'bg-destructive/10 text-destructive'
                    }`}
                  >
                    {t.type === 'deposit' ? '+ Deposit' : '− Withdraw'}
                  </span>
                </td>

                <td className="px-4 py-3 text-foreground">
                  Rp {Number(t.amount).toLocaleString('id-ID')}
                </td>

                <td className="px-4 py-3 text-muted-foreground">
                  Rp {Number(t.starting_balance).toLocaleString('id-ID')}
                </td>

                <td className="px-4 py-3 font-semibold text-foreground">
                  Rp {Number(t.ending_balance).toLocaleString('id-ID')}
                </td>

                <td className="px-4 py-3 text-muted-foreground">
                  {new Date(t.transaction_date).toLocaleDateString('id-ID')}
                </td>

              </tr>
            ))}
          </tbody>

        </table>
      </div>
    </div>
  );
}