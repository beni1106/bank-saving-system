'use client';

import { useEffect, useState } from 'react';
import { getDashboardStats, getRecentTransactions } from '@/lib/api';
import { Users, CreditCard, Landmark, ArrowLeftRight, TrendingUp } from 'lucide-react';

interface Stats {
  total_customers: number;
  total_accounts: number;
  total_balance: number;
  total_deposito_types: number;
  total_transactions: number;
}

interface Transaction {
  id: number;
  customer_name: string;
  account_id: number;
  deposito_name: string;
  type: 'deposit' | 'withdraw';
  amount: number;
  transaction_date: string;
  ending_balance: number;
}

function useDashboardController() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentTx, setRecentTx] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [statsRes, txRes] = await Promise.all([
          getDashboardStats(),
          getRecentTransactions(),
        ]);
        setStats(statsRes.data);
        setRecentTx(txRes.data);
      } catch (err) {
        console.error('Gagal memuat dashboard:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  return { stats, recentTx, loading };
}

export default function AdminDashboardPage() {
  const { stats, recentTx, loading } = useDashboardController();

  const statCards = stats
    ? [
        { label: 'Total Customers', value: stats.total_customers, icon: Users },
        { label: 'Total Accounts', value: stats.total_accounts, icon: CreditCard },
        { label: 'Total Balance', value: `Rp ${Number(stats.total_balance).toLocaleString('id-ID')}`, icon: TrendingUp },
        { label: 'Deposito Types', value: stats.total_deposito_types, icon: Landmark },
        { label: 'Total Transactions', value: stats.total_transactions, icon: ArrowLeftRight },
      ]
    : [];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-foreground">Dashboard Admin</h1>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {statCards.map((card) => (
          <div key={card.label} className="card-surface flex items-center gap-4">
            <div className="bg-primary/10 text-primary p-3 rounded-lg">
              <card.icon size={22} />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">{card.label}</p>
              <p className="text-xl font-bold text-foreground">{card.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="card-surface">
        <h2 className="text-lg font-semibold text-foreground mb-4">
          Transaksi Terbaru
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-muted-foreground border-b border-border">
                <th className="pb-3">Customer</th>
                <th className="pb-3">Account ID</th>
                <th className="pb-3">Deposito</th>
                <th className="pb-3">Type</th>
                <th className="pb-3">Amount</th>
                <th className="pb-3">Saldo Akhir</th>
                <th className="pb-3">Tanggal</th>
              </tr>
            </thead>

            <tbody>
              {recentTx.map((tx) => (
                <tr
                  key={tx.id}
                  className="border-b border-border last:border-0 hover:bg-muted/50"
                >
                  <td className="py-3 font-medium">{tx.customer_name}</td>
                  <td className="py-3 text-muted-foreground">{tx.account_id}</td>
                  <td className="py-3">{tx.deposito_name}</td>

                  <td className="py-3">
                    <span
                      className={
                        tx.type === 'deposit'
                          ? 'badge-accent'
                          : 'badge-danger'
                      }
                    >
                      {tx.type === 'deposit' ? '+ Deposit' : '− Withdraw'}
                    </span>
                  </td>

                  <td className="py-3 currency">
                    Rp {Number(tx.amount).toLocaleString('id-ID')}
                  </td>

                  <td className="py-3 currency">
                    Rp {Number(tx.ending_balance).toLocaleString('id-ID')}
                  </td>

                  <td className="py-3 text-muted-foreground">
                    {new Date(tx.transaction_date).toLocaleDateString('id-ID')}
                  </td>
                </tr>
              ))}

              {recentTx.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-muted-foreground">
                    Belum ada transaksi
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}