# Bank Saving System — API Documentation

**Base URL:** `http://localhost:5000`  
**Format:** JSON  
**Port:** 5000

---

## Response Format

Semua response menggunakan format berikut:

```json
// Success
{ "success": true, "message": "...", "data": { ... } }

// Error
{ "success": false, "message": "..." }
```

---

## 1. AUTH

### POST /auth/admin-login
Login sebagai admin.

**Request Body:**
```json
{ "name": "admin", "id": "admin123" }
```

**Response 200:**
```json
{ "success": true, "data": { "name": "admin", "role": "admin" } }
```

**Response 401:** Credentials salah.

---

### POST /auth/customer-login
Login sebagai customer. name dan id harus cocok dengan data di database.

**Request Body:**
```json
{ "name": "John Doe", "id": "1" }
```

**Response 200:**
```json
{ "success": true, "data": { "id": 1, "name": "John Doe", "role": "customer" } }
```

**Response 401:** Customer tidak ditemukan atau nama tidak cocok.

---

## 2. CUSTOMERS

### GET /customers
Ambil semua customer.

**Response 200:**
```json
{
  "success": true,
  "data": [
    { "id": 1, "name": "John Doe" }
  ]
}
```

---

### POST /customers
Buat customer baru.

**Request Body:**
```json
{ "name": "John Doe" }
```

**Response 201:**
```json
{ "success": true, "message": "Customer created", "data": { "id": 1, "name": "John Doe" } }
```

**Validasi & Edge Cases:**

| Kondisi | HTTP | Pesan |
|---------|------|-------|
| name kosong | 400 | Name is required and must be a valid string |
| name > 100 karakter | 400 | Name max 100 characters |
| nama sudah terdaftar | 409 | Nama customer sudah terdaftar |
| SQL injection | 400 | Input tidak valid |

---

### PUT /customers/:id
Update nama customer.

**Request Body:**
```json
{ "name": "Jane Doe" }
```

**Response 200:**
```json
{ "success": true, "message": "Customer updated" }
```

**Validasi & Edge Cases:**

| Kondisi | HTTP | Pesan |
|---------|------|-------|
| id tidak valid | 400 | ID tidak valid |
| customer tidak ditemukan | 404 | Customer not found |
| nama sudah dipakai customer lain | 409 | Nama customer sudah terdaftar |

---

### DELETE /customers/:id
Hapus customer. Tidak bisa dihapus jika masih punya account aktif.

**Response 200:**
```json
{ "success": true, "message": "Customer deleted" }
```

**Validasi & Edge Cases:**

| Kondisi | HTTP | Pesan |
|---------|------|-------|
| customer tidak ditemukan | 404 | Customer not found |
| masih punya account | 400 | Customer still has accounts |

---

## 3. ACCOUNTS

### GET /accounts
Ambil semua accounts. Bisa filter by customer_id.

**Query Params (opsional):** `?customer_id=1`

**Response 200:**
```json
{
  "success": true,
  "data": [
    { "id": 1, "customer_id": 1, "deposito_type_id": 2, "balance": 1500000 }
  ]
}
```

---

### GET /accounts/:id
Ambil detail account by ID.

**Response 200:**
```json
{ "success": true, "data": { "id": 1, "customer_id": 1, "deposito_type_id": 2, "balance": 1500000 } }
```

**Response 404:** Account not found.

---

### POST /accounts
Buat account baru.

**Request Body:**
```json
{ "customer_id": 1, "deposito_type_id": 2 }
```

**Response 201:**
```json
{ "success": true, "message": "Account created", "data": { "id": 3 } }
```

**Validasi & Edge Cases:**

| Kondisi | HTTP | Pesan |
|---------|------|-------|
| customer_id / deposito_type_id kosong | 400 | customer_id and deposito_type_id are required |
| customer tidak ditemukan | 404 | Customer not found |
| deposito type tidak ditemukan | 404 | Deposito type not found |

---

### PUT /accounts/:id
Update deposito type pada account.

**Request Body:**
```json
{ "deposito_type_id": 3 }
```

**Response 200:**
```json
{ "success": true, "message": "Account updated" }
```

---

### DELETE /accounts/:id
Hapus account. Tidak bisa dihapus jika masih ada transaksi.

**Response 200:**
```json
{ "success": true, "message": "Account deleted" }
```

**Validasi & Edge Cases:**

| Kondisi | HTTP | Pesan |
|---------|------|-------|
| account tidak ditemukan | 404 | Account not found |
| masih ada transaksi | 400 | Account still has transactions |

---

## 4. DEPOSITO TYPES

### GET /deposito-types
Ambil semua tipe deposito.

**Response 200:**
```json
{
  "success": true,
  "data": [
    { "id": 1, "name": "Deposito Bronze", "yearly_return": 3 },
    { "id": 2, "name": "Deposito Silver", "yearly_return": 5 },
    { "id": 3, "name": "Deposito Gold", "yearly_return": 7 }
  ]
}
```

---

### POST /deposito-types
Buat tipe deposito baru. `yearly_return` dalam persen (contoh: 3 = 3%).

**Request Body:**
```json
{ "name": "Deposito Bronze", "yearly_return": 3 }
```

**Response 201:**
```json
{ "success": true, "message": "Deposito type created", "data": { "id": 1, "name": "Deposito Bronze", "yearly_return": 3 } }
```

**Validasi & Edge Cases:**

| Kondisi | HTTP | Pesan |
|---------|------|-------|
| name / yearly_return kosong | 400 | name and yearly_return are required |
| yearly_return < 0 | 400 | yearly_return must be >= 0 |
| yearly_return = 0 | 200 | Proses normal, interest = 0 |

---

### PUT /deposito-types/:id
Update nama dan yearly_return deposito.

**Request Body:**
```json
{ "name": "Deposito Silver", "yearly_return": 5 }
```

**Response 200:**
```json
{ "success": true, "message": "Deposito type updated" }
```

---

### DELETE /deposito-types/:id
Hapus tipe deposito.

**Response 200:**
```json
{ "success": true, "message": "Deposito type deleted" }
```

**Response 404:** Deposito type not found.

---

## 5. TRANSACTIONS

### POST /transactions/deposit
Setor dana ke account. Balance bertambah sebesar amount.

**Request Body:**
```json
{
  "account_id": 1,
  "amount": 1000000,
  "date": "2025-01-01"
}
```

**Response 200:**
```json
{
  "success": true,
  "message": "Deposit successful",
  "data": {
    "starting_balance": 0,
    "ending_balance": 1000000
  }
}
```

**Validasi & Edge Cases:**

| Kondisi | HTTP | Pesan |
|---------|------|-------|
| field kosong | 400 | Invalid input data |
| amount <= 0 | 400 | Invalid input data |
| amount bukan angka | 400 | Invalid input data |
| amount desimal > 2 angka | 400 | Jumlah maksimal 2 angka desimal |
| format date tidak valid | 400 | Format tanggal tidak valid |
| account tidak ditemukan | 404 | Account not found |
| balance melebihi batas sistem | 400 | Total saldo melebihi batas maksimal sistem |
| concurrent transaction | 409 | Transaksi sedang diproses, coba lagi |

---

### POST /transactions/withdraw
Tarik dana dari account. Otomatis menghitung bunga berdasarkan jumlah bulan.

**Rumus Perhitungan:**
```
months        = selisih bulan start_date ke date (minimal 1 bulan)
monthly_return = yearly_return / 100 / 12
interest      = starting_balance × months × monthly_return
ending_balance = starting_balance - amount + interest
```

**Request Body:**
```json
{
  "account_id": 1,
  "amount": 500000,
  "date": "2025-04-01",
  "start_date": "2025-01-01"
}
```

**Response 200:**
```json
{
  "success": true,
  "message": "Withdraw successful",
  "data": {
    "starting_balance": 1000000,
    "interest": 12500,
    "ending_balance": 512500,
    "months": 3,
    "info": null
  }
}
```

> `info` akan berisi pesan jika yearly_return = 0%: `"Tipe deposito ini tidak memberikan bunga"`

**Validasi & Edge Cases:**

| Kondisi | HTTP | Pesan |
|---------|------|-------|
| field kosong | 400 | Invalid input data |
| amount <= 0 | 400 | Invalid input data |
| amount desimal > 2 angka | 400 | Jumlah maksimal 2 angka desimal |
| format date tidak valid | 400 | Format tanggal tidak valid |
| date < start_date | 400 | date cannot be earlier than start_date |
| account tidak ditemukan | 404 | Account not found |
| deposito type tidak ditemukan | 404 | Deposito type not found |
| balance = 0 | 400 | Saldo anda saat ini kosong |
| amount > balance | 400 | Insufficient balance |
| same day (months=0) | 200 | Dihitung sebagai 1 bulan otomatis |
| concurrent transaction | 409 | Transaksi sedang diproses, coba lagi |

---

### GET /transactions?account_id=:id
Ambil semua transaksi untuk account tertentu.

**Query Params (wajib):** `?account_id=1`

**Response 200:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "account_id": 1,
      "type": "deposit",
      "amount": 1000000,
      "date": "2025-01-01",
      "starting_balance": 0,
      "ending_balance": 1000000,
      "transaction_date": "2025-01-01T07:00:00.000Z"
    }
  ]
}
```

**Validasi & Edge Cases:**

| Kondisi | HTTP | Pesan |
|---------|------|-------|
| account_id tidak dikirim | 400 | account_id is required |
| account_id bukan angka | 400 | account_id is required |

---

## 6. DASHBOARD

### GET /dashboard/stats
Ambil statistik ringkasan untuk dashboard admin.

**Response 200:**
```json
{
  "success": true,
  "data": {
    "total_customers": 10,
    "total_accounts": 15,
    "total_balance": 50000000,
    "total_deposito_types": 3,
    "total_transactions": 42
  }
}
```

---

### GET /dashboard/recent-transactions
Ambil 10 transaksi terbaru dengan detail customer dan deposito.

**Response 200:**
```json
{
  "success": true,
  "data": [
    {
      "id": 42,
      "type": "withdraw",
      "amount": 500000,
      "date": "2025-04-01",
      "customer_name": "John Doe",
      "deposito_name": "Deposito Bronze",
      "starting_balance": 1000000,
      "ending_balance": 512500
    }
  ]
}
```

---

## Error Codes Reference

| Error Code | HTTP | Keterangan |
|-----------|------|------------|
| VAL_001 | 400 | ID parameter tidak valid |
| VAL_002 | 400 | Request body kosong |
| SYS_001 | 500 | Kesalahan sistem / database |
| SYS_002 | 400 | Input mengandung karakter berbahaya (SQL injection) |
| TRX_001 | 400 | Amount harus lebih dari 0 |
| TRX_002 | 400 | Amount bukan angka valid |
| TRX_003 | 400 | Amount lebih dari 2 desimal |
| TRX_004 | 400 | Saldo tidak cukup |
| TRX_005 | 400 | Saldo kosong |
| TRX_006 | 400 | Format tanggal tidak valid |
| TRX_007 | 400 | Tanggal withdraw sebelum start_date |
| TRX_009 | 409 | Concurrent transaction |
| TRX_010 | 400 | Amount melebihi batas maksimal |
