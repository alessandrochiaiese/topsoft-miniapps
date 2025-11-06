let express = require("express");
let router = express.Router();
const ensureAuthenticated = require("../middleware/authMiddleware");

const {
  getCustomers,
  getCustomer,
  updateCustomer,
  deleteCustomer,
  createCustomer,
  searchCustomers,
} = require("../db/connector.js");

// Layout e autenticazione
router.use((req, res, next) => {
  res.locals.layout = "layouts/customers";
  next();
});
router.use(ensureAuthenticated);

// Lista clienti
router.get("", async (req, res) => {
  try {
    const q = (req.query.q || "").trim();
    const user_id = req.session.user.id;
    const customers = q
      ? await searchCustomers(q, user_id)
      : await getCustomers(user_id);

    res.render("customers", {
      title: "Lista Clienti",
      customers,
      err: null,
      type: "success",
      q,
    });
  } catch (e) {
    console.log("SQL error", e);
    res.render("customers", {
      title: "Lista Clienti",
      customers: [],
      err: `Errore SQL: ${e.message}`,
      type: "danger",
      q: req.query.q || "",
    });
  }
});

// Create form
router.get("/create", (req, res) => {
  res.render("customers_create", { title: "Crea Cliente", err: null, type: "success" });
});

// Inserimento cliente
router.post("/create", async (req, res) => {
  try {
    const newCustomer = req.body;
    const user_id = req.session.user.id;
    const result = await createCustomer(newCustomer, user_id);
    const customers = await getCustomers(user_id);

    if (result.affectedRows === 1) {
      res.render("customers_create", {
        customers,
        q: null,
        err: "Cliente creato (ID: " + result.insertId + ")",
        type: "success",
      });
    } else {
      res.render("customers_create", {
        err: "Errore nell'inserimento cliente",
        type: "danger",
      });
    }
  } catch (e) {
    console.log("SQL error", e);
    res.render("customers_create", {
      err: "Errore SQL: " + e.message,
      type: "danger",
    });
  }
});


// Modifica cliente
router.post("/:id/edit", async (req, res) => {
  try {
    const id = req.params.id;
    const newCustomer = req.body;
    const user_id = req.session.user.id;
    const result = await updateCustomer(id, newCustomer, user_id);

    if (result.affectedRows === 1) {
      const updated = await getCustomer(id, user_id);
      res.render("customers_edit", {
        title: "Aggiorna Cliente",
        customer: updated[0],
        err: "Cliente aggiornato con successo",
        type: "success",
      });
    } else {
      res.render("customers_edit", {
        title: "Aggiorna Cliente",
        customer: null,
        err: "Nessuna riga modificata (ID: " + id + ")",
        type: "warning",
      });
    }
  } catch (e) {
    console.log("SQL error", e);
    res.render("customers_edit", {
      title: "Aggiorna Cliente",
      customer: null,
      err: "Errore SQL: " + e.message,
      type: "danger",
    });
  }
});

// Eliminazione cliente
router.get("/:id/delete", async (req, res) => {
  try {
    const id = req.params.id;
    const user_id = req.session.user.id;
    const result = await deleteCustomer(id, user_id);
    const customers = await getCustomers(user_id);

    if (result.affectedRows === 1) {
      res.render("customers", {
        customers,
        q: null,
        err: "Cliente eliminato con successo",
        type: "success",
      });
    } else {
      res.render("customers", {
        customers,
        q: null,
        err: "Cliente non trovato o già eliminato",
        type: "warning",
      });
    }
  } catch (e) {
    console.log("SQL error", e);
    const customers = await getCustomers(req.session.user.id);
    res.render("customers", {
      customers,
      q: null,
      err: "Errore SQL: " + e.message,
      type: "danger",
    });
  }
});

router.get("/export", async (req, res) => {
  try {
    const user_id = req.session.user?.id;
    console.log("Export user_id =", user_id);

    if (!user_id) {
      return res.status(403).send("Non autenticato");
    }

    const q = (req.query.q || "").trim();
    const rows = q
      ? await searchCustomers(q, user_id)
      : await getCustomers(user_id);

    const headers = ["id", "first_name", "last_name", "email", "phone", "vat_number", "created_at"];
    const escape = (v) =>
      v == null
        ? ""
        : /[",\n]/.test(String(v))
        ? `"${String(v).replace(/"/g, '""')}"`
        : String(v);

    const csv =
      [headers.join(",")]
        .concat(rows.map((r) => headers.map((h) => escape(r[h])).join(",")))
        .join("\n");

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", 'attachment; filename="customers.csv"');
    res.send(csv);
  } catch (e) {
    console.error("Errore export CSV:", e);
    res.status(500).send("Errore export CSV");
  }
});

module.exports = router;
