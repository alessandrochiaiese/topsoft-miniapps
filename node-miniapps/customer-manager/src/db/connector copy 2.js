const sqlite3 = require("sqlite3").verbose();
const { open } = require("sqlite");
const path = require("path");

async function connect() {
  const db = await open({
    filename: path.join(__dirname, "database.sqlite"),
    driver: sqlite3.Database,
  });
  return db;
}

async function getCustomers() {
  const db = await connect();
  try {
    return await db.all("SELECT * FROM customer;");
  } finally {
    await db.close();
  }
}

async function getCustomer(id) {
  const db = await connect();
  try {
    return await db.all("SELECT * FROM customer WHERE id = ?", [id]);
  } finally {
    await db.close();
  }
}

async function updateCustomer(id, newCustomer) {
  const db = await connect();
  try {
    const result = await db.run(
      `UPDATE customer  
       SET first_name = ?, last_name = ?, email = ?, phone = ?, vat_number = ?
       WHERE id = ?`,
      [
        newCustomer.first_name,
        newCustomer.last_name,
        newCustomer.email,
        newCustomer.phone,
        newCustomer.vat_number,
        id,
      ]
    );
    return result;
  } finally {
    await db.close();
  }
}

async function deleteCustomer(id) {
  const db = await connect();
  try {
    const result = await db.run("DELETE FROM customer WHERE id = ?", [id]);
    return result;
  } finally {
    await db.close();
  }
}

async function createCustomer(newCustomer) {
  const db = await connect();
  try {
    const result = await db.run(
      `INSERT INTO customer (first_name, last_name, email, phone, vat_number)
       VALUES (?, ?, ?, ?, ?)`,
      [
        newCustomer.first_name,
        newCustomer.last_name,
        newCustomer.email,
        newCustomer.phone,
        newCustomer.vat_number,
      ]
    );
    return result;
  } finally {
    await db.close();
  }
}

async function searchCustomers(q) {
  const db = await connect();
  try {
    const like = `%${q}%`;
    return await db.all(
      `SELECT * FROM customer
       WHERE first_name LIKE ? OR last_name LIKE ?
          OR email LIKE ? OR phone LIKE ? OR IFNULL(vat_number,'') LIKE ?
       ORDER BY created_at DESC`,
      [like, like, like, like, like]
    );
  } finally {
    await db.close();
  }
}

module.exports = {
  connect,
  getCustomers,
  getCustomer,
  updateCustomer,
  deleteCustomer,
  createCustomer,
  searchCustomers,
};
