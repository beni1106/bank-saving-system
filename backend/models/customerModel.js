const db = require('../config/db');

exports.create = async (name) => {
  const [result] = await db.query(
    'INSERT INTO customers (name) VALUES (?)',
    [name]
  );
  return result;
};

exports.getAll = async () => {
  const [rows] = await db.query('SELECT * FROM customers');
  return rows;
};

exports.update = async (id, name) => {
  await db.query('UPDATE customers SET name = ? WHERE id = ?', [name, id]);
};

exports.delete = async (id) => {
  await db.query('DELETE FROM customers WHERE id = ?', [id]);
};

exports.getById = async (id) => {
  const [rows] = await db.query(
    'SELECT * FROM customers WHERE id = ?',
    [id]
  );
  return rows[0];
};