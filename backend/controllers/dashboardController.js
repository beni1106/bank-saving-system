const db = require('../config/db');

const getStats = async (req, res) => {
  try {
    const [cRows] = await db.query(
      'SELECT COUNT(*) AS total_customers FROM customers'
    );
    const [aRows] = await db.query(
      'SELECT COUNT(*) AS total_accounts, COALESCE(SUM(balance), 0) AS total_balance FROM accounts'
    );
    const [dRows] = await db.query(
      'SELECT COUNT(*) AS total_deposito_types FROM deposito_types'
    );
    const [tRows] = await db.query(
      'SELECT COUNT(*) AS total_transactions FROM transactions'
    );

    res.json({
      total_customers: cRows[0]?.total_customers || 0,
      total_accounts: aRows[0]?.total_accounts || 0,
      total_balance: aRows[0]?.total_balance || 0,
      total_deposito_types: dRows[0]?.total_deposito_types || 0,
      total_transactions: tRows[0]?.total_transactions || 0,
    });
  } catch (error) {
    console.error('ERROR GET STATS:', error);
    res.status(500).json({ message: 'Gagal mengambil statistik', error: error.message });
  }
};

const getRecentTransactions = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT 
        t.id,
        t.type,
        t.amount,
        t.date AS transaction_date,
        t.starting_balance,
        t.ending_balance,
        c.name AS customer_name,
        a.id AS account_id,
        dt.name AS deposito_name
      FROM transactions t
      LEFT JOIN accounts a ON t.account_id = a.id
      LEFT JOIN customers c ON a.customer_id = c.id
      LEFT JOIN deposito_types dt ON a.deposito_type_id = dt.id
      ORDER BY t.date DESC
      LIMIT 10
    `);

    res.json(rows || []);
  } catch (error) {
    console.error('ERROR RECENT TX:', error);
    res.status(500).json({ message: 'Gagal mengambil transaksi terbaru', error: error.message });
  }
};

module.exports = { getStats, getRecentTransactions };