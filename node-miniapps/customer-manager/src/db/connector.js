const mysql = require("mysql2/promise");

// pool globale
const pool = mysql.createPool({
  host: process.env.MYSQL_HOST || "localhost",
  user: process.env.MYSQL_USER || "root",
  password: process.env.MYSQL_PASSWORD || "",
  database: process.env.MYSQL_DATABASE || "customer-manager",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

async function connect() {
  return pool;
}

async function inizialize() {
  const db = await connect();
  await db.query(`
    CREATE TABLE IF NOT EXISTS user (
      id INT AUTO_INCREMENT PRIMARY KEY,
      username VARCHAR(255) UNIQUE NOT NULL,
      first_name VARCHAR(255) NOT NULL,
      last_name VARCHAR(255) NOT NULL,
      password VARCHAR(255) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      phone VARCHAR(50) UNIQUE NOT NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB;
  `);

  await db.query(`
    CREATE TABLE IF NOT EXISTS customer (
      id INT AUTO_INCREMENT PRIMARY KEY,
      first_name VARCHAR(255) NOT NULL,
      last_name VARCHAR(255) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      phone VARCHAR(50) UNIQUE NOT NULL,
      vat_number VARCHAR(50) UNIQUE,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      created_by INT,
      FOREIGN KEY (created_by)
        REFERENCES user(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
    ) ENGINE=InnoDB;
  `);
}

// CRUD

async function getCustomers(user_id) {
  const db = await connect();
  const [rows] = await db.query("SELECT * FROM customer WHERE created_by = ?", [user_id]);
  return rows;
}

async function getCustomer(id, user_id) {
  const db = await connect();
  const [rows] = await db.query(
    "SELECT * FROM customer WHERE id = ? AND created_by = ?",
    [id, user_id]
  );
  return rows;
}

async function updateCustomer(id, newCustomer, user_id) {
  const db = await connect();
  const [res] = await db.query(
    `UPDATE customer
     SET first_name=?, last_name=?, email=?, phone=?, vat_number=?, created_by=?
     WHERE id=?`,
    [
      newCustomer.first_name || "",
      newCustomer.last_name || "",
      newCustomer.email || "",
      newCustomer.phone || "",
      newCustomer.vat_number || "",
      user_id,
      id,
    ]
  );
  return res;
}

async function deleteCustomer(id, user_id) {
  const db = await connect();
  const [res] = await db.query(
    "DELETE FROM customer WHERE id=? AND created_by=?",
    [id, user_id]
  );
  return res;
}

async function createCustomer(newCustomer, user_id) {
  const db = await connect();
  const [res] = await db.query(
    `INSERT INTO customer (first_name,last_name,email,phone,vat_number,created_by)
     VALUES (?,?,?,?,?,?)`,
    [
      newCustomer.first_name || "",
      newCustomer.last_name || "",
      newCustomer.email || "",
      newCustomer.phone || "",
      newCustomer.vat_number || "",
      user_id,
    ]
  );
  return res;
}

async function searchCustomers(q, user_id) {
  const db = await connect();
  const like = `%${q || ""}%`;
  const [rows] = await db.query(
    `SELECT * FROM customer
     WHERE created_by=? AND (
       first_name LIKE ? OR last_name LIKE ? OR email LIKE ?
       OR phone LIKE ? OR IFNULL(vat_number,'') LIKE ?
     )
     ORDER BY created_at DESC`,
    [user_id, like, like, like, like, like]
  );
  return rows;
}

// chiusura del pool solo a spegnimento
process.on("SIGINT", async () => {
  await pool.end();
  process.exit(0);
});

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
