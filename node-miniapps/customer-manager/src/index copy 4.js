const express = require("express");
const expressLayouts = require('express-ejs-layouts')
const session = require("express-session");
const cors = require('cors');
const sqlite3 = require("sqlite3");
const bcrypt = require("bcrypt");
const path = require("path");

const app = express();

app.use(express.static('public'))                 // Static Files
app.use(cors());                                  // Cors
app.use(express.urlencoded({ extended: true }));  // To get variables from form
app.use(express.json());
app.use(
  session({
    secret: "gdsnA234b-%frF765gjse!rDhbg-jb784aloGF3i-fkv?wnHKbga332t8",
    resave: true,
    saveUninitialized: true,
  })
);                                                // To manage Session
app.use(expressLayouts);                          // Set Templating Engine
console.log("EJS Layouts attivo:", app.get("layout"));

app.use((req, res, next) => {
  res.on('finish', () => {
    console.log('Rendered view:', res.locals?.layout);
  });
  next();
});
app.set('view engine', 'ejs');                    // Initialiaze views ejs
app.set('views', path.join(__dirname, 'views')); 
//app.set('layout', 'layouts/full-width');          // Set default layout
app.set("layout", path.join(__dirname, "views", "layouts", "customers"));
//const db = new sqlite3.Database(path.join(__dirname, 'database.sqlite'));
const db = new sqlite3.Database('./src/db/database.sqlite');


// --- Initialize DB ---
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
      const stmt = db.prepare('INSERT INTO user (username, name, password, gender, location) VALUES (?, ?, ?, ?, ?)');
      stmt.run('admin', 'administrator', 'admin', 'male', 'Naples');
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


// app.locals.db = db;
// app.locals.bcrypt = bcrypt;

// --- Import and mount routes ---
const authRouter     = require('./routes/auth.js');
const customerRouter = require('./routes/customer');
app.use('', authRouter); 
app.use('/customers', customerRouter); 

// --- Pagina iniziale ---
app.get('/', (req, res) => {
  res.render('login', { message: null });
});


const port = 3000;
app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
