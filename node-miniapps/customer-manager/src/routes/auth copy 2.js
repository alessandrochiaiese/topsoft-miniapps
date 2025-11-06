let express = require("express");
let router = express.Router();
let bcrypt = require("bcrypt");
const { connect, getCustomers } = require("../db/connector.js");

// --- REGISTER ---
router.get("/register", (req, res) => {
  res.render("register", { message: null });
});

router.post("/register", async (req, res) => {
  try {
    const { username, first_name, last_name, password, email, phone } = req.body;
    const db = await connect();

    const row = await db.get("SELECT * FROM user WHERE username = ? OR email = ? OR phone = ?", [username, username, username]);
    if (row) {
      await db.close();
      return res.render("register", { message: "User already exists" });
    }

    if (password.length < 5) {
      await db.close();
      return res.render("register", { message: "Password is too short" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await db.run(
      "INSERT INTO user (username, first_name, last_name, password, email, phone) VALUES (?, ?, ?, ?, ?, ?)",
      [username, first_name, last_name, hashedPassword, email, phone]
    );

    await db.close();
    res.render("login", { message: "User created successfully" });
  } catch (err) {
    res.render("register", { message: err.message });
  }
});

// --- LOGIN ---
router.get("/login", (req, res) => {
  res.render("login", { message: null });
});

router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    const db = await connect();

    const row = await db.get("SELECT * FROM user WHERE username = ? OR email = ? OR phone = ?", [username, username, username]);
    if (!row) {
      await db.close();
      return res.render("login", { message: "Invalid user" });
    }

    const match = await bcrypt.compare(password, row.password);
    await db.close();

    if (match) {
      req.session.user = { username: row.username, name: row.name };
      res.redirect("customers");
      //res.render("customers", { customers: await getCustomers(), message: `Welcome, ${row.name}`, q: "", err: null });
    } else {
      res.render("login", { message: "Invalid password"});
    }
  } catch (err) {
    res.render("login", { message: err.message });
  }
});

// --- CHANGE PASSWORD ---
router.get("/change-password", (req, res) => {
  res.render("change-password", { message: null });
});

router.post("/change-password", async (req, res) => {
  try {
    const { username, oldPassword, newPassword } = req.body;
    const db = await connect();

    const row = await db.get("SELECT * FROM user WHERE username = ? OR email = ? OR phone = ?", [username, username, username]);
    if (!row) {
      await db.close();
      return res.render("change-password", { message: "User not found" });
    }

    const isMatch = await bcrypt.compare(oldPassword, row.password);
    if (!isMatch) {
      await db.close();
      return res.render("change-password", { message: "Invalid current password" });
    }

    if (newPassword.length < 5) {
      await db.close();
      return res.render("change-password", { message: "Password too short" });
    }

    const newHash = await bcrypt.hash(newPassword, 10);
    await db.run("UPDATE user SET password = ? WHERE username = ? OR email = ? OR phone = ?", [newHash, username, username, username]);

    await db.close();
    res.render("login", { message: "Password updated successfully" });
  } catch (err) {
    res.render("change-password", { message: err.message });
  }
});

module.exports = router;
