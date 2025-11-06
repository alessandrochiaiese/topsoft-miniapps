let express = require("express");
let router = express.Router();

const { connect } = require("../db/connector.js");

// --- REGISTER ---
router.get('/register', (req, res) => {
  res.render('register');
});
router.post('/register', async (req, res) => {
  const { username, name, password, gender, location } = req.body;
  const db = await connect();

  await db.get('SELECT * FROM user WHERE username = ?', [username], async (err, row) => {
    if (err) return res.render('error', { message: err.message });
    if (row) return res.render('error', { message: 'User already exists' });

    if (password.length < 5) {
      return res.render('error', { message: 'Password is too short' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await db.run(
      'INSERT INTO user (username, name, password, gender, location) VALUES (?, ?, ?, ?, ?)',
      [username, name, hashedPassword, gender, location],
      err2 => {
        if (err2) return res.render('error', { message: err2.message });
        res.render('success', { message: 'User created successfully' });
      }
    );
  });
});

// --- LOGIN ---
router.get('/login',  (req, res) => {
  res.render('login');
});
router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const db = await connect();
  await db.get('SELECT * FROM user WHERE username = ?', [username], async (err, row) => {
    if (err) return res.render('error', { message: err.message });
    if (!row) return res.render('error', { message: 'Invalid user' });

    const match = await bcrypt.compare(password, row.password);
    if (match) {
      res.render('success', { message: `Welcome, ${row.name}` });
    } else {
      res.render('error', { message: 'Invalid password' });
    }
  });
});

// --- CHANGE PASSWORD ---
router.get('/change-password', (req, res) => {
  res.render('change-password');
});

router.post('/change-password', async (req, res) => {
  const { username, oldPassword, newPassword } = req.body;
  const db = await connect();

  await db.get('SELECT * FROM user WHERE username = ?', [username], async (err, row) => {
    if (err) return res.render('error', { message: err.message });
    if (!row) return res.render('error', { message: 'User not found' });

    const isMatch = await bcrypt.compare(oldPassword, row.password);
    if (!isMatch) return res.render('error', { message: 'Invalid current password' });
    if (newPassword.length < 5) return res.render('error', { message: 'Password too short' });

    const newHash = await bcrypt.hash(newPassword, 10);
    await db.run('UPDATE user SET password = ? WHERE username = ?', [newHash, username], err2 => {
      if (err2) return res.render('error', { message: err2.message });
      res.render('success', { message: 'Password updated successfully' });
    });
  });
});

module.exports = router;