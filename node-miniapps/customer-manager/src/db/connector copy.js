const sqlite3 = require("sqlite3").verbose();
const { open } = require("sqlite");
const path = require("path");

async function connect() {
  const db = await open({
    filename: path.join(__dirname, 'database.sqlite'), //"../database.sqlite",
    driver: sqlite3.Database,
  });

  return db;
}

async function getCustomers() {
  const db = await connect();
  try {
    const customers = await db.all(`SELECT * FROM customer;`);

    console.log("Connector got data", customers.length);

    return customers;
  } finally {
    await db.close();
  }
}

async function getCustomer(id) {
  console.log("Get customer id", id);
  const db = await connect();
  try {
    const stmt = await db.prepare(`SELECT *
        FROM customer
        WHERE id = :id    
    `);

    await stmt.bind({ ":id": id });

    const customers = await stmt.all();

    await stmt.finalize();

    return customers;
  } finally {
    await db.close();
  }
}

async function updateCustomer(id, newCustomer) {
  console.log("update customer id", id);
  const db = await connect();
  try {
    const stmt = await db.prepare(`UPDATE customer  
        SET
            first_name = :first_name,
            last_name = :last_name, 
            email = :email, 
            phone = :phone,
            vat_number = :vat_number
        WHERE id = :id    
    `);

    await stmt.bind({
      ":id": id,
      ":first_name": newCustomer.first_name,
      ":last_name": newCustomer.last_name,
      ":email": newCustomer.email,
      ":phone": newCustomer.phone,
      ":vat_number": newCustomer.vat_number,
    });

    const result = await stmt.run();

    await stmt.finalize();

    return result;
  } finally {
    await db.close();
  }
}

async function deleteCustomer(id) {
  console.log("update customer id", id);
  const db = await connect();
  try {
    const stmt = await db.prepare(`
        DELETE FROM customer      
        WHERE id = :id    
    `);

    await stmt.bind({":id": id});

    const result = await stmt.run();

    await stmt.finalize();

    return result;
  } finally {
    await db.close();
  }
}

async function createCustomer(newCustomer) {
  console.log("create customer newCustomer", newCustomer);
  const db = await connect();
  try {
    const stmt = await db.prepare(`INSERT INTO customer
      (first_name, last_name, email, phone, vat_number)
      VALUES
        ( 
          :first_name,
          :last_name, 
          :email, 
          :phone,
          :vat_number
        )
    `);

    await stmt.bind({
      ":first_name": newCustomer.first_name,
      ":last_name": newCustomer.last_name,
      ":email": newCustomer.email,
      ":phone": newCustomer.phone,
      ":vat_number": newCustomer.vat_number,
    });

    const result = await stmt.run();

    await stmt.finalize();

    return result;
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
  createCustomer
};