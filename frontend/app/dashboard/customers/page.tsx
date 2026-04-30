'use client';

import { useEffect, useState } from 'react';
import {
  getAllCustomers, createCustomer, updateCustomer, deleteCustomer,
} from '@/lib/api';
import { Pencil, Trash2, Plus, X, Check } from 'lucide-react';

interface Customer { id: number; name: string; username: string; }

// ─── Controller ──────────────────────────────────────
function useCustomerController() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: '', username: '', password: '' });
  const [editId, setEditId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);

  const fetchAll = async () => {
    try {
      const res = await getAllCustomers();
      setCustomers(res.data.data); // FIX penting
    } catch {
      setError('Gagal memuat customers');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  const handleSubmit = async () => {
    if (!form.name || !form.username) return setError('Nama dan username wajib diisi');

    try {
      if (editId) {
        await updateCustomer(editId, {
          name: form.name,
        });
      } else {
        if (!form.password) return setError('Password wajib diisi');
        await createCustomer(form);
      }

      setForm({ name: '', username: '', password: '' });
      setEditId(null);
      setShowForm(false);
      setError('');
      fetchAll();

    } catch (err: any) {
      setError(err.response?.data?.message || 'Gagal menyimpan');
    }
  };

  const handleEdit = (c: Customer) => {
    setEditId(c.id);
    setForm({ name: c.name, username: c.username, password: '' });
    setShowForm(true);
    setError('');
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Yakin hapus customer ini?')) return;

    try {
      await deleteCustomer(id);
      fetchAll();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Gagal menghapus');
    }
  };

  const resetForm = () => {
    setForm({ name: '', username: '', password: '' });
    setEditId(null);
    setShowForm(false);
    setError('');
  };

  return {
    customers, loading, error, form, setForm,
    editId, showForm, setShowForm,
    handleSubmit, handleEdit, handleDelete, resetForm,
  };
}

// ─── View ────────────────────────────────────────────
export default function CustomersPage() {
  const ctrl = useCustomerController();

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">
          Customers
        </h1>

        <button
          onClick={() => { ctrl.resetForm(); ctrl.setShowForm(true); }}
          className="btn-secondary flex items-center gap-2 text-sm shadow-sm"
        >
          <Plus size={16} /> Tambah Customer
        </button>
      </div>

      {/* Error */}
      {ctrl.error && (
        <div className="bg-destructive/10 text-destructive px-4 py-3 rounded-lg text-sm border border-destructive/20">
          {ctrl.error}
        </div>
      )}

      {/* Form */}
      {ctrl.showForm && (
        <div className="card-surface space-y-4">
          <h2 className="font-semibold text-foreground">
            {ctrl.editId ? 'Edit Customer' : 'Tambah Customer'}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

            <input
              className="border border-input bg-background rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="Nama"
              value={ctrl.form.name}
              onChange={(e) => ctrl.setForm({ ...ctrl.form, name: e.target.value })}
            />

            {!ctrl.editId && (
              <input
                type="password"
                className="border border-input bg-background rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="Password"
                value={ctrl.form.password}
                onChange={(e) => ctrl.setForm({ ...ctrl.form, password: e.target.value })}
              />
            )}
          </div>

          <div className="flex gap-2">
            <button
              onClick={ctrl.handleSubmit}
              className="btn-primary flex items-center gap-2 text-sm shadow-sm"
            >
              <Check size={16} /> Simpan
            </button>

            <button
              onClick={ctrl.resetForm}
              className="flex items-center gap-2 border border-border px-4 py-2 rounded-lg text-sm hover:bg-muted transition"
            >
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
              <th className="text-left px-6 py-3 text-muted-foreground">ID</th>
              <th className="text-left px-6 py-3 text-muted-foreground">Nama</th>
              <th className="text-left px-6 py-3 text-muted-foreground">Aksi</th>
            </tr>
          </thead>

          <tbody>
            {ctrl.loading ? (
              <tr>
                <td colSpan={4} className="text-center py-8 text-muted-foreground">
                  Loading...
                </td>
              </tr>
            ) : ctrl.customers.length === 0 ? (
              <tr>
                <td colSpan={4} className="text-center py-8 text-muted-foreground">
                  Belum ada customer
                </td>
              </tr>
            ) : (
              ctrl.customers.map((c) => (
                <tr
                  key={c.id}
                  className="border-b border-border last:border-0 hover:bg-muted transition"
                >
                  <td className="px-6 py-4 text-muted-foreground">{c.id}</td>

                  <td className="px-6 py-4 font-medium text-foreground">
                    {c.name}
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex gap-2">

                      {/* EDIT BUTTON (lebih jelas) */}
                      <button
                        onClick={() => ctrl.handleEdit(c)}
                        className="p-2 rounded-lg bg-secondary text-white hover:bg-secondary/90 transition shadow-sm"
                      >
                        <Pencil size={14} />
                      </button>

                      {/* DELETE BUTTON (lebih jelas) */}
                      <button
                        onClick={() => ctrl.handleDelete(c.id)}
                        className="p-2 rounded-lg border border-destructive text-destructive hover:bg-destructive hover:text-white transition"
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
    </div>
  );
}