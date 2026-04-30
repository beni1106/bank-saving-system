'use client';

import { useEffect, useState } from 'react';
import {
  getAllDepositoTypes,
  createDepositoType,
  updateDepositoType,
  deleteDepositoType,
} from '@/lib/api';
import { Plus, Pencil, Trash2, X, Check } from 'lucide-react';

interface DepositoType { id: number; name: string; yearly_return: number; }

// Helper: safely unwrap axios response → array
function unwrap<T>(res: any): T[] {
  const d = res?.data;
  if (Array.isArray(d)) return d;
  if (Array.isArray(d?.data)) return d.data;
  return [];
}

function useDepositoController() {
  const [items, setItems] = useState<DepositoType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: '', yearly_return: '' });
  const [editId, setEditId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const res = await getAllDepositoTypes();
      setItems(unwrap<DepositoType>(res));
      setError('');
    } catch {
      setError('Gagal memuat deposito types');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  const handleSubmit = async () => {
    if (!form.name || !form.yearly_return) return setError('Semua field wajib diisi');
    const yr = parseFloat(form.yearly_return);
    if (isNaN(yr) || yr < 0) return setError('Bunga tahunan harus angka >= 0');
    try {
      const payload = { name: form.name.trim(), yearly_return: yr };
      editId
        ? await updateDepositoType(editId, payload)
        : await createDepositoType(payload);
      reset();
      fetchAll();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Gagal menyimpan');
    }
  };

  const handleEdit = (d: DepositoType) => {
    setEditId(d.id);
    setForm({ name: d.name, yearly_return: String(d.yearly_return) });
    setShowForm(true);
    setError('');
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Yakin hapus deposito type ini?')) return;
    try {
      await deleteDepositoType(id);
      fetchAll();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Gagal menghapus');
    }
  };

  const reset = () => {
    setForm({ name: '', yearly_return: '' });
    setEditId(null);
    setShowForm(false);
    setError('');
  };

  return {
    items, loading, error, form, setForm,
    editId, showForm, setShowForm,
    handleSubmit, handleEdit, handleDelete, reset,
  };
}

export default function DepositoTypesPage() {
  const ctrl = useDepositoController();

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Deposito Types</h1>
        <button
          onClick={() => { ctrl.reset(); ctrl.setShowForm(true); }}
          className="btn-primary flex items-center gap-2 text-sm"
        >
          <Plus size={16} /> Tambah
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
            {ctrl.editId ? 'Edit' : 'Tambah'} Deposito Type
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Nama</label>
              <input
                className="border border-input bg-background rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="e.g. Deposito Gold"
                value={ctrl.form.name}
                onChange={(e) => ctrl.setForm({ ...ctrl.form, name: e.target.value })}
              />
            </div>

            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Bunga Tahunan (%)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                className="border border-input bg-background rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="e.g. 7"
                value={ctrl.form.yearly_return}
                onChange={(e) => ctrl.setForm({ ...ctrl.form, yearly_return: e.target.value })}
              />
            </div>
          </div>

          {/* Preview bunga */}
          {ctrl.form.yearly_return && !isNaN(parseFloat(ctrl.form.yearly_return)) && (
            <div className="bg-accent/10 border border-accent/30 rounded-lg px-4 py-3 text-sm text-accent">
              Bunga bulanan:{' '}
              <strong>{(parseFloat(ctrl.form.yearly_return) / 12).toFixed(4)}%</strong>
              {' '}/ bulan
            </div>
          )}

          <div className="flex gap-2">
            <button
              onClick={ctrl.handleSubmit}
              className="btn-secondary flex items-center gap-2 text-sm"
            >
              <Check size={16} /> Simpan
            </button>
            <button
              onClick={ctrl.reset}
              className="border border-border px-4 py-2 rounded-lg text-sm hover:bg-muted flex items-center gap-2"
            >
              <X size={16} /> Batal
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="card-surface overflow-hidden p-0">
        <table className="w-full text-sm">
          <thead className="bg-muted border-b border-border">
            <tr>
              {['ID', 'Nama', 'Bunga / Tahun', 'Bunga / Bulan', 'Aksi'].map((h) => (
                <th key={h} className="text-left px-6 py-3 text-muted-foreground font-medium">{h}</th>
              ))}
            </tr>
          </thead>

          <tbody>
            {ctrl.loading ? (
              <tr>
                <td colSpan={5} className="text-center py-8">
                  <div className="flex justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
                  </div>
                </td>
              </tr>
            ) : ctrl.items.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-10 text-muted-foreground">
                  Belum ada deposito type
                </td>
              </tr>
            ) : (
              ctrl.items.map((d) => (
                <tr key={d.id} className="border-b border-border last:border-0 hover:bg-muted/50">
                  <td className="px-6 py-4 text-muted-foreground">{d.id}</td>

                  <td className="px-6 py-4 font-medium text-foreground">{d.name}</td>

                  <td className="px-6 py-4">
                    <span className="badge-accent">{d.yearly_return}%</span>
                  </td>

                  <td className="px-6 py-4 text-muted-foreground">
                    {(d.yearly_return / 12).toFixed(4)}%
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <button
                        onClick={() => ctrl.handleEdit(d)}
                        className="p-1.5 rounded bg-primary/10 text-primary hover:bg-primary/20 transition"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        onClick={() => ctrl.handleDelete(d.id)}
                        className="p-1.5 rounded bg-destructive/10 text-destructive hover:bg-destructive/20 transition"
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