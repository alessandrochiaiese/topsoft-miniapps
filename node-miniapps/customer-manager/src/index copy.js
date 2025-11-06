const express = require('express');
const sqlite3 = require('sqlite3').verbose();

const app = express();

// Crea il database in memoria
// const db = new sqlite3.Database(':memory:');
const db = new sqlite3.Database('database.sqlite');

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS data (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      key INTEGER UNIQUE,
      value TEXT
    )
  `);
  

  // Controlla se esistono righe
  db.get('SELECT COUNT(*) AS count FROM data', (err, row) => {
    if (err) throw err;
    if (row.count === 0) {
      const stmt = db.prepare('INSERT INTO data (key, value) VALUES (?, ?)');
      stmt.run(1, 'hello');
      stmt.run(2, 'world');
      stmt.finalize();
      console.log('Dati iniziali inseriti');
    } else {
      console.log('Dati già presenti');
    }
  });
  
  db.each('SELECT * FROM data ORDER BY key', (err, row) => {
    if (err) throw err;
    console.log(row);
  });
});

app.get('/', (req, res) => {
  res.send('Hello World');
});

// CRUD
app.get('/data', (req, res) => {
  db.all('SELECT * FROM data', (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.get('/data/:id', (req, res) => {
  db.get('SELECT * FROM data WHERE id = ?', [req.params.id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: 'Not found' });
    res.json(row);
  });
});

app.post('/data', (req, res) => {
  const { key, value } = req.body;
  db.run('INSERT INTO data (key, value) VALUES (?, ?)', [key, value], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: this.lastID });
  });
});

app.put('/data/:id', (req, res) => {
  const { value } = req.body;
  db.run('UPDATE data SET value = ? WHERE id = ?', [value, req.params.id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: 'Not found' });
    res.json({ updated: true });
  });
});

app.delete('/data/:id', (req, res) => {
  db.run('DELETE FROM data WHERE id = ?', [req.params.id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: 'Not found' });
    res.json({ deleted: true });
  });
});

//
app.post('/submit-form', (req, res) => {
  res.send('Form submitted');
});

app.use((req, res, next) => {
  console.log(`${req.method} request for ${req.url}`);
  next();
});

const port = 3000;
app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
