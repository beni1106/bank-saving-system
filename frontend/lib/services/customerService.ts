import {
  getAccountsByCustomer,
  getAccountById as apiGetAccountById,
  getTransactionsByAccount,
  deposit as apiDeposit,
  withdraw as apiWithdraw,
} from "@/lib/api";

// ─────────────────────────────────────────
// Types
// ─────────────────────────────────────────

export interface Account {
  id: number;
  customer_id: number;
  balance: number;
  // Dari JOIN di model getByCustomerId / getAllAccounts:
  deposito_name: string;   // d.name AS deposito_name
  yearly_return: number;   // d.yearly_return AS rate (dinormalisasi)
  packet: string;          // alias untuk deposito_name (dipakai di beberapa UI)
}

export interface Transaction {
  id: number;
  account_id: number;
  type: "deposit" | "withdraw";
  amount: number;
  // Backend menyimpan di kolom transaction_date (TIMESTAMP)
  // dan date (DATE) — kita normalisasi keduanya ke satu field
  date: string;
  transaction_date: string;
  starting_balance: number;
  ending_balance: number;
}

// ─────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────

/**
 * Backend model getByCustomerId JOIN ke deposito_types dengan alias:
 *   d.name AS deposito_name
 *   d.yearly_return AS rate
 * Kita normalisasi ke shape Account yang konsisten.
 */
const normalizeAccount = (acc: any): Account => ({
  id: Number(acc.id),
  customer_id: Number(acc.customer_id),
  balance: Number(acc.balance ?? 0),
  deposito_name: acc.deposito_name ?? "",
  // model pakai alias "rate", controller enrich pakai "yearly_return"
  yearly_return: Number(acc.yearly_return ?? acc.rate ?? 0),
  // packet = nama produk deposito, sama dengan deposito_name
  packet: acc.packet ?? acc.deposito_name ?? `Rekening #${acc.id}`,
});

/**
 * Backend menyimpan tanggal di dua kolom:
 *   transaction_date TIMESTAMP  — diisi saat INSERT
 *   date DATE                   — di-input manual oleh user
 * Kita normalisasi keduanya supaya komponen UI tinggal pakai .date
 */
const normalizeTransaction = (tx: any): Transaction => {
  const dateStr =
    tx.date ?? tx.transaction_date ?? tx.created_at ?? "";
  const tsStr =
    tx.transaction_date ?? tx.date ?? tx.created_at ?? "";
  return {
    id: Number(tx.id),
    account_id: Number(tx.account_id),
    type: tx.type,
    amount: Number(tx.amount ?? 0),
    date: dateStr,
    transaction_date: tsStr,
    starting_balance: Number(tx.starting_balance ?? 0),
    ending_balance: Number(tx.ending_balance ?? 0),
  };
};

const extractList = (res: any): any[] => {
  const data = res?.data ?? res;
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  return [];
};

// ─────────────────────────────────────────
// customerService
// ─────────────────────────────────────────

export const customerService = {
  // ── Accounts ──────────────────────────

  /** Ambil semua rekening milik customer */
  getAccounts: async (customerId: number): Promise<Account[]> => {
    const res = await getAccountsByCustomer(customerId);
    return extractList(res).map(normalizeAccount);
  },

  /**
   * Ambil satu rekening by ID.
   * Catatan: GET /accounts/:id (getById controller) hanya SELECT * tanpa JOIN,
   * sehingga tidak ada deposito_name/yearly_return.
   * Solusi: kita ambil via getAccounts milik customer dan filter,
   * dengan fallback ke raw getById + enrich manual jika perlu.
   */
  getAccountById: async (
    accountId: number,
    customerId?: number
  ): Promise<Account | null> => {
    if (customerId) {
      const accounts = await customerService.getAccounts(customerId);
      const found = accounts.find((a) => a.id === accountId);
      if (found) return found;
    }

    // Fallback: GET /accounts/:id (tidak ada deposito info)
    try {
      const res = await apiGetAccountById(accountId);
      const raw = res?.data?.data ?? res?.data ?? null;
      if (!raw) return null;
      return normalizeAccount(raw);
    } catch {
      return null;
    }
  },

  // ── Transactions ──────────────────────

  /** Ambil transaksi untuk satu rekening */
  getTransactionsByAccount: async (
    accountId: number
  ): Promise<Transaction[]> => {
    const res = await getTransactionsByAccount(accountId);
    return extractList(res).map(normalizeTransaction);
  },

  /** Ambil semua transaksi dari semua rekening customer, sorted terbaru */
  getTransactionsByCustomer: async (
    customerId: number
  ): Promise<Transaction[]> => {
    const accounts = await customerService.getAccounts(customerId);
    if (accounts.length === 0) return [];

    const txArrays = await Promise.all(
      accounts.map((a) =>
        customerService
          .getTransactionsByAccount(a.id)
          .catch(() => [] as Transaction[])
      )
    );

    return txArrays
      .flat()
      .sort(
        (a, b) =>
          new Date(b.transaction_date || b.date).getTime() -
          new Date(a.transaction_date || a.date).getTime()
      );
  },

  /**
   * Cari tanggal deposit pertama untuk sebuah rekening.
   * Dipakai WithdrawModal sebagai start_date untuk hitung bunga.
   * Kalau belum ada deposit sama sekali, return hari ini.
   */
  getFirstDepositDate: async (accountId: number): Promise<string> => {
    const txs = await customerService.getTransactionsByAccount(accountId);
    const deposits = txs
      .filter((t) => t.type === "deposit")
      .sort(
        (a, b) =>
          new Date(a.date || a.transaction_date).getTime() -
          new Date(b.date || b.transaction_date).getTime()
      );

    if (deposits.length > 0) {
      const raw = deposits[0].date || deposits[0].transaction_date;
      // Ambil hanya bagian YYYY-MM-DD
      return raw.split("T")[0];
    }

    return new Date().toISOString().split("T")[0];
  },

  // ── Actions ───────────────────────────

  deposit: async (
    accountId: number,
    amount: number,
    date?: string
  ): Promise<void> => {
    const dateStr = date ?? new Date().toISOString().split("T")[0];
    await apiDeposit({ account_id: accountId, amount, date: dateStr });
  },

  withdraw: async (
    accountId: number,
    amount: number,
    date?: string,
    startDate?: string
  ): Promise<void> => {
    const dateStr = date ?? new Date().toISOString().split("T")[0];
    // start_date: kalau tidak ada, backend akan reject (required field)
    // pastikan selalu ada nilainya
    const startStr = startDate ?? dateStr;
    await apiWithdraw({
      account_id: accountId,
      amount,
      date: dateStr,
      start_date: startStr,
    });
  },
};

// ─────────────────────────────────────────
// Format helpers (re-export agar komponen lama tidak perlu ganti import)
// ─────────────────────────────────────────

export const formatRupiah = (value: number | string | undefined): string => {
  const num = Number(value ?? 0);
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(num);
};