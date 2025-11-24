const pool = require("../db");

async function findUserByEmail(email) {
  const { rows } = await pool.query(
    `SELECT id, name, email, phone_number, password, created_at
     FROM users
     WHERE LOWER(email) = LOWER($1)
     LIMIT 1`,
    [email]
  );
  return rows[0] || null;
}

async function findUserById(id) {
  const { rows } = await pool.query(
    `SELECT id, name, email, phone_number, created_at
     FROM users
     WHERE id = $1`,
    [id]
  );
  return rows[0] || null;
}

async function createUser({ name, email, phoneNumber, passwordHash }) {
  const { rows } = await pool.query(
    `INSERT INTO users (name, email, phone_number, password)
     VALUES ($1, LOWER($2), $3, $4)
     RETURNING id, name, email, phone_number, created_at`,
    [name, email, phoneNumber || null, passwordHash]
  );
  return rows[0];
}

module.exports = {
  findUserByEmail,
  findUserById,
  createUser,
};
