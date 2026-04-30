import axios from "axios";

const API = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000",
  headers: {
    "Content-Type": "application/json",
  },
});

// GLOBAL ERROR HANDLING — redirect ke login kalau 401
API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err?.response?.status === 401) {
      if (typeof window !== "undefined") {
        localStorage.removeItem("user");
        window.location.href = "/login/customer";
      }
    }
    return Promise.reject(err);
  }
);

export default API;

// ───────────────── AUTH ─────────────────
export const adminLogin = (data: { name: string; id: string }) =>
  API.post("/auth/admin-login", data);

export const customerLogin = (data: { name: string; id: string }) =>
  API.post("/auth/customer-login", data);

// ───────────── DASHBOARD ────────────────
export const getDashboardStats = () => API.get("/dashboard/stats");
export const getRecentTransactions = () =>
  API.get("/dashboard/recent-transactions");

// ───────────── CUSTOMERS ────────────────
export const getAllCustomers = () => API.get("/customers");
export const getCustomerById = (id: number) => API.get(`/customers/${id}`);
export const createCustomer = (data: { name: string }) =>
  API.post("/customers", data);
export const updateCustomer = (id: number, data: { name: string }) =>
  API.put(`/customers/${id}`, data);
export const deleteCustomer = (id: number) => API.delete(`/customers/${id}`);

// ───────────── ACCOUNTS ────────────────
export const getAllAccounts = () => API.get("/accounts");

export const getAccountsByCustomer = (customer_id: number) =>
  API.get(`/accounts?customer_id=${customer_id}`);

// GET /accounts/:id — controller sudah enrich deposito info via getAllAccounts,
// tapi getById hanya SELECT * jadi kita fetch via getAllAccounts + filter
export const getAccountById = (id: number) => API.get(`/accounts/${id}`);

export const createAccount = (data: {
  customer_id: number;
  deposito_type_id: number;
}) => API.post("/accounts", data);

export const updateAccount = (
  id: number,
  data: { deposito_type_id: number }
) => API.put(`/accounts/${id}`, data);

export const deleteAccount = (id: number) => API.delete(`/accounts/${id}`);

// ───────────── DEPOSITO ────────────────
export const getAllDepositoTypes = () => API.get("/deposito-types");
export const createDepositoType = (data: {
  name: string;
  yearly_return: number;
}) => API.post("/deposito-types", data);
export const updateDepositoType = (
  id: number,
  data: { name: string; yearly_return: number }
) => API.put(`/deposito-types/${id}`, data);
export const deleteDepositoType = (id: number) =>
  API.delete(`/deposito-types/${id}`);

// ───────────── TRANSACTIONS ─────────────
export const deposit = (data: {
  account_id: number;
  amount: number;
  date: string;
}) => API.post("/transactions/deposit", data);

export const withdraw = (data: {
  account_id: number;
  amount: number;
  date: string;
  start_date: string;
}) => API.post("/transactions/withdraw", data);

// GET /transactions?account_id=X
export const getTransactionsByAccount = (account_id: number) =>
  API.get(`/transactions?account_id=${account_id}`);

// GET /transactions (semua)
export const getAllTransactions = () => API.get("/transactions");