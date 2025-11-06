const sqlite3 = require("sqlite3").verbose();
const { open } = require("sqlite");
const path = require("path");

// --- Connect DB ---
async function connect() {
  const db = await open({
    filename: path.join(__dirname, "database.sqlite"),
    driver: sqlite3.Database,
  });
  return db;
}

// --- Initialize DB ---
async function inizialize() {
  const db = await connect();
 
  // Users DB
  db.run(`
    CREATE TABLE IF NOT EXISTS user (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      first_name TEXT NOT NULL,
      last_name  TEXT NOT NULL,
      password TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      phone TEXT UNIQUE NOT NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);
  // Customers DB 
  db.run(`
    CREATE TABLE IF NOT EXISTS customer (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      first_name TEXT NOT NULL,
      last_name  TEXT NOT NULL,
      email      TEXT UNIQUE NOT NULL,
      phone      TEXT UNIQUE NOT NULL,
      vat_number TEXT UNIQUE,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      created_by  INTEGER,
      FOREIGN KEY (created_by) REFERENCES user(id)
    )
  `);
}

async function getCustomers(user_id) {
  const db = await connect();
  try {
    return await db.all("SELECT * FROM customer WHERE created_by = ?", [user_id]);
  } finally {
    await db.close();
  }
}

async function getCustomer(id, user_id) {
  const db = await connect();
  try {
    return await db.all("SELECT * FROM customer WHERE id = ? AND created_by = ?", [id, user_id]);
  } finally {
    await db.close();
  }
}

async function updateCustomer(id, newCustomer, user_id) {
  const db = await connect();
  try {
    const result = await db.run(
      `UPDATE customer  
       SET first_name = ?, last_name = ?, email = ?, phone = ?, vat_number = ?, created_by = ?
       WHERE id = ?`,
      [
        newCustomer.first_name,
        newCustomer.last_name,
        newCustomer.email,
        newCustomer.phone,
        newCustomer.vat_number,
        user_id,
        id,
      ]
    );
    return result;
  } finally {
    await db.close();
  }
}

async function deleteCustomer(id, user_id) {
  const db = await connect();
  try {
    const result = await db.run("DELETE FROM customer WHERE id = ? AND user_id = ?", [id, user_id]);
    return result;
  } finally {
    await db.close();
  }
}

async function createCustomer(newCustomer, user_id) {
  const db = await connect();
  try {
    const result = await db.run(
      `INSERT INTO customer (first_name, last_name, email, phone, vat_number, created_by)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        newCustomer.first_name,
        newCustomer.last_name,
        newCustomer.email,
        newCustomer.phone,
        newCustomer.vat_number,
        user_id
      ]
    );
    return result;
  } finally {
    await db.close();
  }
}

async function searchCustomers(q, user_id) {
  const db = await connect();
  try {
    const like = `%${q}%`;
    return await db.all(
      `SELECT * FROM customer
       WHERE created_by = ? AND 
            (first_name LIKE ? 
            OR last_name LIKE ?
            OR email LIKE ? 
            OR phone LIKE ? 
            OR IFNULL(vat_number,'') LIKE ?)
       ORDER BY created_at DESC`,
      [user_id, like, like, like, like, like]
    );
  } finally {
    await db.close();
  }
}

module.exports = {
  connect,
  inizialize,
  getCustomers,
  getCustomer,
  updateCustomer,
  deleteCustomer,
  createCustomer,
  searchCustomers,
};
