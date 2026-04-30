const db = require('../config/db')

// CREATE
const create = async (customer_id, deposito_type_id) => {
  const [result] = await db.query(
    'INSERT INTO accounts (customer_id, deposito_type_id, balance) VALUES (?, ?, 0)',
    [customer_id, deposito_type_id]
  )
  return result
}

// GET ALL (dengan JOIN deposito_types)
const getAll = async () => {
  const [rows] = await db.query(`
    SELECT 
      a.id,
      a.customer_id,
      a.balance,
      a.deposito_type_id,
      d.name AS deposito_name,
      d.yearly_return
    FROM accounts a
    JOIN deposito_types d ON a.deposito_type_id = d.id
  `)
  return rows
}

// GET BY CUSTOMER (dengan JOIN deposito_types)
const getByCustomerId = async (customer_id) => {
  const [rows] = await db.query(`
    SELECT 
      a.id,
      a.customer_id,
      a.balance,
      a.deposito_type_id,
      d.name AS deposito_name,
      d.yearly_return
    FROM accounts a
    JOIN deposito_types d ON a.deposito_type_id = d.id
    WHERE a.customer_id = ?
  `, [customer_id])

  return rows
}

// GET BY ID
const getById = async (id) => {
  const [rows] = await db.query(
    'SELECT * FROM accounts WHERE id = ?',
    [id]
  )
  return rows[0]
}

// UPDATE (deposito type)
const update = async (id, deposito_type_id) => {
  await db.query(
    'UPDATE accounts SET deposito_type_id = ? WHERE id = ?',
    [deposito_type_id, id]
  )
}

// UPDATE BALANCE — dipakai oleh deposit & withdraw controller
const updateBalance = async (account_id, balance) => {
  await db.query(
    'UPDATE accounts SET balance = ? WHERE id = ?',
    [balance, account_id]
  )
}

// DELETE
const remove = async (id) => {
  await db.query(
    'DELETE FROM accounts WHERE id = ?',
    [id]
  )
}

module.exports = {
  create,
  getAll,
  getByCustomerId,
  getById,
  update,
  updateBalance,
  delete: remove,
}