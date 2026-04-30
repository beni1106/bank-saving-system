'use client';

import { useEffect, useState } from 'react';
import { getAccountsByCustomer, deposit, withdraw } from '@/lib/api';

interface Account {
  id: number; packet: string; balance: number;
  deposito_name: string; yearly_return: number;
}
interface WithdrawResult {
  starting_balance: number; interest: string; ending_balance: string; months: number;
}

function useCustomerDashboardController() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeAccount, setActiveAccount] = useState<Account | null>(null);
  const [modal, setModal] = useState<'deposit' | 'withdraw' | null>(null);
  const [form, setForm] = useState({ amount: '', transaction_date: '', start_date: '' });
  const [result, setResult] = useState<WithdrawResult | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (user?.id) {
      getAccountsByCustomer(user.id)
        .then((res) => setAccounts(res.data?.data ?? res.data))
        .finally(() => setLoading(false));
    }
  }, []);

  const openModal = (account: Account, type: 'deposit' | 'withdraw') => {
    setActiveAccount(account); setModal(type);
    setForm({ amount: '', transaction_date: '', start_date: '' });
    setResult(null); setError(''); setSuccess('');
  };

  const handleDeposit = async () => {
    if (!activeAccount || !form.amount || !form.transaction_date) {
      return setError('Semua field wajib diisi');
    }
    try {
      await deposit({ account_id: activeAccount.id, amount: Number(form.amount), date: form.transaction_date });
      setSuccess('Deposit berhasil!');
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const res = await getAccountsByCustomer(user.id);
      setAccounts(res.data);
    } catch (err) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || 'Gagal deposit');
    }
  };

  const handleWithdraw = async () => {
    if (!activeAccount || !form.amount || !form.transaction_date || !form.start_date) {
      return setError('Semua field wajib diisi');
    }
    try {
      const res = await withdraw({
        account_id: activeAccount.id, amount: Number(form.amount),
        date: form.transaction_date, start_date: form.start_date,
      });
      setResult(res.data);
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const accountRes = await getAccountsByCustomer(user.id);
      setAccounts(accountRes.data?.data ?? accountRes.data);
    } catch (err) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || 'Gagal withdraw');
    }
  };

  return {
    accounts, loading, activeAccount, modal, form, setForm,
    result, error, success, openModal, setModal, handleDeposit, handleWithdraw,
  };
}

export default function CustomerDashboardPage() {
  const ctrl = useCustomerDashboardController();
  const user = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('user') || '{}') : {};

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">
          Selamat datang, {user?.name || 'Customer'} 👋
        </h1>
        <p className="text-muted-foreground text-sm">
          Kelola akun tabungan Anda
        </p>
      </div>

      {/* Loading / Empty */}
      {ctrl.loading ? (
        <div className="flex justify-center py-16">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary" />
        </div>
      ) : ctrl.accounts.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          Anda belum memiliki akun tabungan
        </div>
      ) : (

        /* Cards */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {ctrl.accounts.map((acc) => (
            <div key={acc.id} className="card-surface space-y-4">

              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs text-muted-foreground">Account ID</p>
                  <p className="font-bold text-foreground">
                    #{acc.id} — {acc.packet}
                  </p>
                </div>

                <span className="badge-accent">
                  {acc.deposito_name}
                </span>
              </div>

              <div>
                <p className="text-xs text-muted-foreground mb-1">Saldo</p>
                <p className="text-3xl font-bold text-foreground balance">
                  Rp {Number(acc.balance).toLocaleString('id-ID')}
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span>Bunga {acc.yearly_return}%/tahun</span>
                <span>•</span>
                <span>{(acc.yearly_return / 12).toFixed(4)}%/bulan</span>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => ctrl.openModal(acc, 'deposit')}
                  className="flex-1 btn-secondary text-sm"
                >
                  + Deposit
                </button>
                <button
                  onClick={() => ctrl.openModal(acc, 'withdraw')}
                  className="flex-1 btn-danger text-sm"
                >
                  − Withdraw
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {ctrl.modal && ctrl.activeAccount && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          
          <div className="bg-card text-card-foreground rounded-2xl shadow-xl p-6 w-full max-w-md space-y-4 border border-border">

            <h2 className="text-lg font-bold text-foreground">
              {ctrl.modal === 'deposit' ? '+ Deposit' : '− Withdraw'} — Akun #{ctrl.activeAccount.id}
            </h2>

            {ctrl.error && (
              <div className="bg-destructive/10 text-destructive p-3 rounded-lg text-sm">
                {ctrl.error}
              </div>
            )}

            {ctrl.success && (
              <div className="bg-accent/10 text-accent p-3 rounded-lg text-sm">
                {ctrl.success}
              </div>
            )}

            {!ctrl.result ? (
              <div className="space-y-3">

                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">
                    Jumlah (Rp)
                  </label>
                  <input
                    type="number"
                    className="border border-input bg-background rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-ring"
                    value={ctrl.form.amount}
                    onChange={(e) => ctrl.setForm({ ...ctrl.form, amount: e.target.value })}
                  />
                </div>

                {ctrl.modal === 'withdraw' && (
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">
                      Tanggal Mulai Deposito
                    </label>
                    <input
                      type="date"
                      className="border border-input bg-background rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-ring"
                      value={ctrl.form.start_date}
                      onChange={(e) => ctrl.setForm({ ...ctrl.form, start_date: e.target.value })}
                    />
                  </div>
                )}

                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">
                    Tanggal {ctrl.modal === 'deposit' ? 'Deposit' : 'Penarikan'}
                  </label>
                  <input
                    type="date"
                    className="border border-input bg-background rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-ring"
                    value={ctrl.form.transaction_date}
                    onChange={(e) => ctrl.setForm({ ...ctrl.form, transaction_date: e.target.value })}
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    onClick={ctrl.modal === 'deposit' ? ctrl.handleDeposit : ctrl.handleWithdraw}
                    className={`flex-1 text-sm ${
                      ctrl.modal === 'deposit' ? 'btn-secondary' : 'btn-danger'
                    }`}
                  >
                    Konfirmasi
                  </button>

                  <button
                    onClick={() => ctrl.setModal(null)}
                    className="flex-1 border border-border py-2 rounded-lg text-sm hover:bg-muted"
                  >
                    Batal
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">

                <div className="bg-muted rounded-xl p-4 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Saldo Awal</span>
                    <span>Rp {Number(ctrl.result.starting_balance).toLocaleString('id-ID')}</span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      Bunga ({ctrl.result.months} bulan)
                    </span>
                    <span className="text-accent">
                      + Rp {Number(ctrl.result.interest).toLocaleString('id-ID')}
                    </span>
                  </div>

                  <div className="flex justify-between font-bold border-t border-border pt-2">
                    <span>Saldo Akhir</span>
                    <span className="text-primary">
                      Rp {Number(ctrl.result.ending_balance).toLocaleString('id-ID')}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => ctrl.setModal(null)}
                  className="w-full btn-primary text-sm"
                >
                  Selesai
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}