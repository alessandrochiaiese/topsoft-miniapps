const express = require('express');
const sqlite3 = require('sqlite3').verbose();

const app = express();
app.use(express.json());

const db = new sqlite3.Database('database.sqlite');

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS data (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      key INTEGER UNIQUE,
      value TEXT,
      counter INTEGER DEFAULT 0
    )
  `);

  // Controlla se esistono righe
  db.get('SELECT COUNT(*) AS count FROM data', (err, row) => {
    if (err) throw err;

    if (row.count === 0) {
      // Inserisci iniziali
      const stmt = db.prepare('INSERT INTO data (key, value, counter) VALUES (?, ?, ?)');
      stmt.run(1, 'hello', 1);
      stmt.run(2, 'world', 1);
      stmt.finalize();
      console.log('Dati iniziali inseriti');
    } else {
      // Aggiorna esistenti
      const updateStmt = db.prepare('UPDATE data SET counter = counter + 1 WHERE key = ?');
      db.each('SELECT key FROM data', (err, row) => {
        if (err) throw err;
        updateStmt.run(row.key);
      }, () => {
        updateStmt.finalize();
        console.log('Dati esistenti aggiornati (counter incrementato)');
      });
    }
  });

  db.each('SELECT * FROM data ORDER BY key', (err, row) => {
    if (err) throw err;
    console.log(row);
  });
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
  db.run(
    'INSERT INTO data (key, value, counter) VALUES (?, ?, 1)',
    [key, value],
    function (err) {
      if (err) {
        if (err.message.includes('UNIQUE constraint failed')) {
          db.run(
            'UPDATE data SET value = ?, counter = counter + 1 WHERE key = ?',
            [value, key],
            function (err2) {
              if (err2) return res.status(500).json({ error: err2.message });
              return res.json({ updated: true });
            }
          );
        } else {
          return res.status(500).json({ error: err.message });
        }
      } else {
        res.json({ id: this.lastID });
      }
    }
  );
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

const port = 3000;
app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
