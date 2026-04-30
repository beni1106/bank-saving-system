'use client';

import { useEffect, useState } from 'react';
import {
  getAllAccounts,
  createAccount,
  updateAccount,
  deleteAccount,
  getAllCustomers,
  getAllDepositoTypes,
} from '@/lib/api';
import { Plus, Pencil, Trash2, X, Check } from 'lucide-react';

interface Account {
  id: number;
  balance: number;
  customer_id: number;
  customer_name: string;
  deposito_type_id: number;
  deposito_name: string;
  yearly_return: number;
}

interface Customer { id: number; name: string; }
interface DepositoType { id: number; name: string; yearly_return: number; }

// Helper: safely unwrap axios response → array
function unwrap<T>(res: any): T[] {
  const d = res?.data;
  if (Array.isArray(d)) return d;
  if (Array.isArray(d?.data)) return d.data;
  return [];
}

function useAccountController() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [depositoTypes, setDepositoTypes] = useState<DepositoType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState({
    customer_id: '',
    deposito_type_id: '',
  });

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [accRes, custRes, depRes] = await Promise.all([
        getAllAccounts(),
        getAllCustomers(),
        getAllDepositoTypes(),
      ]);
      setAccounts(unwrap<Account>(accRes));
      setCustomers(unwrap<Customer>(custRes));
      setDepositoTypes(unwrap<DepositoType>(depRes));
      setError('');
    } catch {
      setError('Gagal memuat data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  const handleSubmit = async () => {
    if (!form.customer_id || !form.deposito_type_id)
      return setError('Customer dan deposito type wajib diisi');
    try {
      if (editId) {
        // Backend PUT /accounts/:id hanya terima deposito_type_id
        await updateAccount(editId, {
          deposito_type_id: Number(form.deposito_type_id),
        });
      } else {
        // Backend POST /accounts terima customer_id + deposito_type_id
        await createAccount({
          customer_id: Number(form.customer_id),
          deposito_type_id: Number(form.deposito_type_id),
        });
      }
      reset();
      fetchAll();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Terjadi kesalahan');
    }
  };

  const handleEdit = (acc: Account) => {
    setEditId(acc.id);
    setForm({
      customer_id: String(acc.customer_id),
      deposito_type_id: String(acc.deposito_type_id),
    });
    setShowForm(true);
    setError('');
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Yakin hapus akun ini?')) return;
    try {
      await deleteAccount(id);
      fetchAll();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Terjadi kesalahan');
    }
  };

  const reset = () => {
    setForm({ customer_id: '', deposito_type_id: '' });
    setEditId(null);
    setShowForm(false);
    setError('');
  };

  return {
    accounts, customers, depositoTypes,
    loading, error, showForm, setShowForm,
    editId, form, setForm,
    handleSubmit, handleEdit, handleDelete, reset,
  };
}

export default function AccountsPage() {
  const ctrl = useAccountController();

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Accounts</h1>
        <button
          onClick={() => { ctrl.reset(); ctrl.setShowForm(true); }}
          className="btn-primary flex items-center gap-2 text-sm"
        >
          <Plus size={16} /> Tambah Account
        </button>
      </div>

      {/* Error */}
      {ctrl.error && (
        <div className="bg-destructive/10 text-destructive px-4 py-3 rounded-lg text-sm">
          {ctrl.error}
        </div>
      )}

      {/* Form */}
      {ctrl.showForm && (
        <div className="card-surface space-y-4">
          <h2 className="font-semibold text-foreground">
            {ctrl.editId ? 'Edit Account' : 'Tambah Account'}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            {/* Customer — hanya tampil saat create, tidak bisa diubah saat edit */}
            {!ctrl.editId && (
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Customer</label>
                <select
                  className="border border-input bg-background rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-ring"
                  value={ctrl.form.customer_id}
                  onChange={(e) => ctrl.setForm({ ...ctrl.form, customer_id: e.target.value })}
                >
                  <option value="">-- Pilih Customer --</option>
                  {ctrl.customers.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Deposito Type</label>
              <select
                className="border border-input bg-background rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-ring"
                value={ctrl.form.deposito_type_id}
                onChange={(e) => ctrl.setForm({ ...ctrl.form, deposito_type_id: e.target.value })}
              >
                <option value="">-- Pilih Deposito --</option>
                {ctrl.depositoTypes.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.yearly_return}%/tahun)
                  </option>
                ))}
              </select>
            </div>
          </div>

          {ctrl.form.deposito_type_id && (
            <div className="bg-accent/10 border border-accent/30 rounded-lg px-4 py-3 text-sm text-accent">
              Deposito terpilih:{' '}
              <strong>
                {ctrl.depositoTypes.find((d) => d.id === Number(ctrl.form.deposito_type_id))?.name}
              </strong>
              {' — '}
              {ctrl.depositoTypes.find((d) => d.id === Number(ctrl.form.deposito_type_id))?.yearly_return}% / tahun
            </div>
          )}

          <div className="flex gap-2">
            <button onClick={ctrl.handleSubmit} className="btn-secondary flex items-center gap-2 text-sm">
              <Check size={16} /> Simpan
            </button>
            <button onClick={ctrl.reset} className="border border-border px-4 py-2 rounded-lg text-sm hover:bg-muted flex items-center gap-2">
              <X size={16} /> Batal
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="card-surface overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted border-b border-border">
            <tr>
              {['ID', 'Customer', 'Deposito', 'Bunga/Tahun', 'Saldo', 'Aksi'].map((h) => (
                <th key={h} className="text-left px-6 py-3 text-muted-foreground font-medium">{h}</th>
              ))}
            </tr>
          </thead>

          <tbody>
            {ctrl.loading ? (
              <tr>
                <td colSpan={6} className="text-center py-10">
                  <div className="flex justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
                  </div>
                </td>
              </tr>
            ) : ctrl.accounts.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-10 text-muted-foreground">
                  Belum ada akun
                </td>
              </tr>
            ) : (
              ctrl.accounts.map((acc) => (
                <tr key={acc.id} className="border-b border-border last:border-0 hover:bg-muted/50">
                  <td className="px-6 py-4 text-muted-foreground">{acc.id}</td>

                  <td className="px-6 py-4 font-medium text-foreground">
                    {acc.customer_name ?? `Customer #${acc.customer_id}`}
                  </td>

                  <td className="px-6 py-4">
                    <span className="badge-accent">
                      {acc.deposito_name ?? `Type #${acc.deposito_type_id}`}
                    </span>
                  </td>

                  <td className="px-6 py-4">
                    <span className="badge-accent">{acc.yearly_return ?? '-'}%</span>
                  </td>

                  <td className="px-6 py-4 font-semibold text-foreground">
                    Rp {Number(acc.balance ?? 0).toLocaleString('id-ID')}
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <button
                        onClick={() => ctrl.handleEdit(acc)}
                        className="p-1.5 rounded bg-primary/10 text-primary hover:bg-primary/20"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        onClick={() => ctrl.handleDelete(acc.id)}
                        className="p-1.5 rounded bg-destructive/10 text-destructive hover:bg-destructive/20"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      {!ctrl.loading && ctrl.accounts.length > 0 && (
        <div className="card-surface flex items-center justify-between text-sm">
          <span className="text-muted-foreground">
            Total <strong>{ctrl.accounts.length}</strong> akun
          </span>
          <span className="font-semibold text-foreground">
            Total Saldo:{' '}
            <span className="text-accent">
              Rp {ctrl.accounts
                .reduce((sum, acc) => sum + Number(acc.balance ?? 0), 0)
                .toLocaleString('id-ID')}
            </span>
          </span>
        </div>
      )}
    </div>
  );
}