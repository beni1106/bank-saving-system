const db = require('../config/db');

// CREATE transaksi baru
exports.create = async (
  account_id,
  type,
  amount,
  date,
  starting_balance,
  ending_balance
) => {
  const [result] = await db.query(
    `INSERT INTO transactions
     (account_id, type, amount, date, starting_balance, ending_balance)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [account_id, type, amount, date, starting_balance, ending_balance]
  );
  return result;
};

// GET BY ACCOUNT — dipakai GET /transactions?account_id=X
exports.getByAccount = async (account_id) => {
  const [rows] = await db.query(
    `SELECT * FROM transactions
     WHERE account_id = ?
     ORDER BY date DESC, id DESC`,
    [account_id]
  );
  return rows;
};

// Alias untuk konsistensi penamaan
exports.getByAccountId = exports.getByAccount;

// GET ALL — dipakai GET /transactions (tanpa filter)
exports.getAll = async () => {
  const [rows] = await db.query(
    `SELECT 
       t.*,
       a.customer_id,
       d.name  AS deposito_name,
       d.yearly_return
     FROM transactions t
     JOIN accounts a ON t.account_id = a.id
     JOIN deposito_types d ON a.deposito_type_id = d.id
     ORDER BY t.date DESC, t.id DESC`
  );
  return rows;
};