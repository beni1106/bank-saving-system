const db = require('../config/db');

exports.getById = async (id) => {
  const [rows] = await db.query(
    'SELECT * FROM deposito_types WHERE id = ?',
    [id]
  );
  return rows[0];
};

exports.create = async (name, yearly_return) => {
  await db.query(
    'INSERT INTO deposito_types (name, yearly_return) VALUES (?, ?)',
    [name, yearly_return]
  );
};

exports.update = async (id, name, yearly_return) => {
  await db.query(
    'UPDATE deposito_types SET name = ?, yearly_return = ? WHERE id = ?',
    [name, yearly_return, id]
  );
};

exports.delete = async (id) => {
  await db.query('DELETE FROM deposito_types WHERE id = ?', [id]);
};

exports.getAll = async () => {
  const [rows] = await db.query(
    'SELECT * FROM deposito_types'
  );
  return rows;
};