const express = require("express");
const { open } = require("sqlite");
const sqlite3 = require("sqlite3");
const bcrypt = require("bcrypt");
const path = require("path");

const app = express();
app.use(express.json());
app.set('view engine', 'ejs');
const db = new sqlite3.Database('database.sqlite');

// Start Initialization DB
// Users DB
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS user (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      password TEXT NOT NULL,
      gender TEXT NOT NULL,
      location TEXT NOT NULL
    )
  `);
  
  // Controlla se esistono righe
  db.get('SELECT COUNT(*) AS count FROM user', (err, row) => {
    if (err) throw err;

    if (row.count === 0) {
      // Inserisci iniziali
      const stmt = db.prepare('INSERT INTO user (username, name, email, password, gender, location) VALUES (?, ?, ?, ?, ?, ?)');
      stmt.run('admin', 'administrator', 'admin@dominio.it', 'admin', 'male', 'Naples');
      stmt.finalize();
      console.log('Dati iniziali inseriti');
    } 
  });

  db.each('SELECT * FROM user', (err, row) => {
    if (err) throw err;
    console.log(row);
  });
});
// Customers DB
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS customer (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      first_name TEXT NOT NULL,
      last_name  TEXT NOT NULL,
      email      TEXT UNIQUE NOT NULL,
      phone      TEXT UNIQUE NOT NULL,
      vat_number TEXT UNIQUE,
      created_at DATETIME
    )
  `);

  // Controlla se esistono righe
  db.get('SELECT COUNT(*) AS count FROM customer', (err, row) => {
    if (err) throw err;

    if (row.count === 0) {
      // Inserisci iniziali
      const stmt = db.prepare('INSERT INTO customer (first_name, last_name, email, phone, vat_number, created_at) VALUES (?, ?, ?, ?, ?, ?)');
      stmt.run('mario', 'rossi', 'mario.rossi@libero.it', '321 9876543', '12345678901', Date.now());
      stmt.run('maria', 'rossi', 'maria.rossi@libero.it', '321 9876542', '12345678902', Date.now());
      stmt.finalize();
      console.log('Dati iniziali inseriti');
    } 
  });

  db.each('SELECT * FROM customer ORDER BY created_at', (err, row) => {
    if (err) throw err;
    console.log(row);
  });
});
// End Initialization DB


// Start CRUD Customers
// Get Customers
app.get('/customers', async (req, res) => {
  await db.all('SELECT * FROM customer', (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});
// Get Customer
app.get('/customer/:id', async (req, res) => {
  await db.get('SELECT * FROM customer WHERE id = ?', [req.params.id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: 'Not found' });
    res.json(row);
  });
});
// Create Customer
app.post('/customer', async (req, res) => {
  const { first_name, last_name, email, phone, vat_number } = req.body;
  await db.run(
    'INSERT INTO customer (first_name, last_name, email, phone, vat_number) VALUES (?, ?, ?, ?, ?, ?)',
    [first_name, last_name, email, phone, vat_number],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: this.lastID });
    }
  );
});
// update Customer
app.put('/customer/:id', async (req, res) => {
  const { first_name, last_name, email, phone, vat_number } = req.body;
  await db.run('UPDATE customer SET first_name = ?, last_name = ?, email = ?, phone = ?, vat_number = ? WHERE id = ?', [first_name, last_name, email, phone, vat_number, req.params.id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: 'Not found' });
    res.json({ updated: true });
  });
});
// Delete Customer
app.delete('/customer/:id', async (req, res) => {
  await db.run('DELETE FROM customer WHERE id = ?', [req.params.id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: 'Not found' });
    res.json({ deleted: true });
  });
});
// End CRUD Customers

// Start CRUD Users
// Register
app.get("/register", async (req, res) => {
  let getUserQuery = `SELECT * FROM user`;
  let dbResponse = await db.all(getUserQuery);
  res.send(dbResponse);
});
// Register
app.post("/register", async (req, res) => {
  const { username, name, password, gender, location } = req.body;
  let checkUserQuery = `SELECT * FROM user WHERE username = '${username}'`;
  let checkInDataBase = await db.get(checkUserQuery);
  if (checkInDataBase === undefined) {
    if (password.length < 5) {
      res.status(400);
      res.send(`Password is too short`);
    } else {
      let hashedPassword = await bcrypt.hash(password, 10);
      let createNewUser = `INSERT INTO user (username,name,password,gender,location)
      VALUES ('${username}','${name}','${hashedPassword}','${gender}','${location}')`;
      let insertInDataBase = await db.run(createNewUser);
      res.status(200);
      res.send(`User created successfully`);
    }
  } else {
    res.status(400);
    res.send(`User already exists`);
  }
});
// Login
app.post("/login", async (req, res) => {
  const { username, password } = req.body;
  let getUserDetails = `SELECT * FROM user WHERE username = '${username}'`;
  let checkInDb = await db.get(getUserDetails);
  if (checkInDb === undefined) {
    res.status(400);
    res.send("Invalid user");
  } else {
    const isPasswordMatched = await bcrypt.compare(
      password,
      checkInDb.password
    );

    if (isPasswordMatched) {
      res.status(200);
      res.send("Login success!");
    } else {
      res.status(400);
      res.send("Invalid password");
    }
  }
});
// Change Password
app.put("/change-password", async (req, res) => {
  let { username, oldPassword, newPassword } = req.body;
  let getUserDetail = `SELECT * FROM user WHERE username = '${username}'`;
  let dbResponse = await db.get(getUserDetail);
  const isPasswordCheck = await bcrypt.compare(
    oldPassword,
    dbResponse.password
  );
  console.log(isPasswordCheck);
  let oldPasswordHash = await bcrypt.hash(oldPassword, 10);
  if (!isPasswordCheck) {
    res.status(400);
    res.send(`Invalid current password`);
  } else {
    if (newPassword.length < 5) {
      res.status(400);
      res.send(`Password is too short`);
    } else {
      let newPasswordHash = await bcrypt.hash(newPassword, 10);
      let updatePasswordQuery = `UPDATE user SET password = '${newPasswordHash}' WHERE username = '${username}'`;
      let dbResponse = await db.run(updatePasswordQuery);
      res.status(200);
      res.send(`Password updated`);
    }
  }
});
// End CRUD Users


// Pages Rendering
app.get('/', (req, res) => {
  res.render('index', { title: 'Home', message: 'Ciao dal server' });
});
app.get('/', (req, res) => {
  res.render('index', { title: 'Home', message: 'Ciao dal server' });
});
app.get('/', (req, res) => {
  res.render('index', { title: 'Home', message: 'Ciao dal server' });
});

const port = 3000;
app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
