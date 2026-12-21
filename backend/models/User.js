const bcrypt = require('bcryptjs');
const { getPool } = require('../config/db');

const formatUser = (row, { includePassword = false } = {}) => {
  if (!row) return null;
  const user = {
    id: row.id,
    _id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    department: row.department,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
  if (includePassword) {
    user.password = row.password;
  }
  return user;
};

const findByEmail = async (email, { includePassword = false } = {}) => {
  const pool = getPool();
  const fields = includePassword
    ? 'id, name, email, password, role, department, created_at, updated_at'
    : 'id, name, email, role, department, created_at, updated_at';

  const [rows] = await pool.execute(
    `SELECT ${fields} FROM users WHERE email = ? LIMIT 1`,
    [email.trim().toLowerCase()]
  );

  return formatUser(rows[0], { includePassword });
};

const findById = async (id) => {
  const pool = getPool();
  const [rows] = await pool.execute(
    'SELECT id, name, email, role, department, created_at, updated_at FROM users WHERE id = ? LIMIT 1',
    [id]
  );
  return formatUser(rows[0]);
};

const createUser = async ({ name, email, password, role = 'employee', department = 'General' }) => {
  const pool = getPool();
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const [result] = await pool.execute(
    'INSERT INTO users (name, email, password, role, department) VALUES (?, ?, ?, ?, ?)',
    [name.trim(), email.trim().toLowerCase(), hashedPassword, role, department.trim() || 'General']
  );

  return findById(result.insertId);
};

const matchPassword = async (enteredPassword, storedHash) => {
  return bcrypt.compare(enteredPassword, storedHash);
};

module.exports = {
  findByEmail,
  findById,
  createUser,
  matchPassword,
};
