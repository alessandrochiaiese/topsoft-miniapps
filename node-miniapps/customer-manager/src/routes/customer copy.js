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


// Imposta layout dedicato per tutte le viste di questo router
router.use((req, res, next) => {
  res.locals.layout = "layouts/customers";
  next();
});

// Protegge tutte le rotte
router.use(ensureAuthenticated);

router.get("", async function (req, res) {
  try {
    const q = (req.query.q || "").trim();
    const user_id = req.session.user.id;
    const customers = q ? await searchCustomers(q, user_id) : await getCustomers(user_id);
    res.render("customers", {
      title: "Lista Clienti",
      customers,
      err: null,
      type: "success",
      q
    });
  } catch (exception) {
    console.log("Error exceuting sql", exception);
    res.render("customers", {
      title: "Lista Clienti",
      customers: [],
      err: `Error executing SQL ${exception}`,
      type: "danger",
      q: req.query.q || ""
    });
  }
});

// Render the create interface
router.get("/create", async function (req, res) {
  console.log("Create route", req.params.id);

  res.render("customers_create", { title: "Crea Nuovo Cliente", err: null, type: "success" });
});

// Actually create the customer
router.post("/create", async function (req, res) {
  console.log("Create route", req.body);

  const newCustomer = req.body;

  try {
    const user_id = req.session.user.id;
    const sqlResCreate = await createCustomer(newCustomer, user_id);
    console.log("Updating customer", sqlResCreate);
    const customers = await getCustomers(user_id);

    if (sqlResCreate.changes === 1) {
      //res.redirect("customers");
      res.render("customers_create", {
        customers,
        q: null,
        err: "Customer created " + sqlResCreate.lastID,
        type: "success",
      });
    } else {
      res.render("customers_create", {
        err: "Error inserting the customer ",
        type: "danger",
      });
    }
  } catch (exception) {
    console.log("Error exceuting sql", exception);
    res.render("customers_create", {
      err: "Error inserting the customer " + exception,
      type: "danger",
    });
  }
});

router.get("/logout", (req, res) => {
  req.session.destroy(() => {
    res.redirect("/login");
  });
});


router.get("/export", async (req, res) => {
  try {
    const q = (req.query.q || "").trim();
    const user_id = req.session.user.id;
    const rows = q ? await searchCustomers(q, user_id) : await getCustomers(user_id);
    const headers = ["id","first_name","last_name","email","phone","vat_number","created_at"];
    const escape = v => {
      if (v == null) return "";
      const s = String(v);
      return /[",\n]/.test(s) ? `"${s.replace(/"/g,'""')}"` : s;
    };
    const csv = [headers.join(","), ...rows.map(r => headers.map(h => escape(r[h])).join(","))].join("\n");
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", "attachment; filename=\"customers.csv\"");
    res.send(csv);
  } catch (e) {
    res.status(500).send("Errore export CSV");
  }
});

// Render the edit interface
router.get("/:id/edit", async function (req, res) {
  console.log("Edit route", req.params.id);

  try {
    const user_id = req.session.user.id;
    const sqlRes = await getCustomer(req.params.id, user_id);
    console.log("customers edit found customer", sqlRes);

    if (sqlRes.length === 1) {
      res.render("customers_edit", { customer: sqlRes[0], err: null, type: "success" });
    } else if (sqlRes.length > 1) {
      res.render("customers_edit", {
        customer: sqlRes[0],
        err: "There is more than one customer with that id =" + req.params.id,
        type: "danger",
      });
    } else {
      res.render("customers_edit", {
        customer: null,
        err: "Error finding the customer = " + req.params.id,
        type: "danger",
      });
    }
  } catch (exception) {
    console.log("Error exceuting sql", exception);
    res.render("customers_edit", {
      customer: null,
      err: `Error executing SQL ${exception}`,
      type: "danger",
    });
  }
});

// Actually update the customer
router.post("/:id/edit", async function (req, res) {
  console.log("Edit route", req.params.id, req.body);

  const id = req.params.id;
  const newCustomer = req.body;

  try {
    const user_id = req.session.user.id;
    const sqlResUpdate = await updateCustomer(id, newCustomer, user_id);
    console.log("Updating customer", sqlResUpdate);

    if (sqlResUpdate.changes === 1) {
      const sqlResFind = await getCustomer(req.params.id, user_id);
      res.render("customers_edit", {
        title: "Aggiorna Cliente",
        customer: sqlResFind[0],
        err: "Customer modified",
        type: "success",
      });
    } else {
      res.render("customers_edit", {
        title: "Aggiorna Cliente",
        customer: null,
        err: "Error updating the customer = " + id,
        type: "danger",
      });
    }
  } catch (exception) {
    console.log("Error exceuting sql", exception);
    res.render("customers_edit", {
      title: "Aggiorna Cliente",
      customer: null,
      err: `Error executing SQL ${exception}`,
      type: "danger",
    });
  }
});

// Render the details interface
router.get("/:id", async function (req, res) {
  console.log("Customers detail route", req.params.id);

  // Do we have any message to show?
  const msg = req.query.msg || null;

  try {
    const user_id = req.session.user.id;
    const sqlRes = await getCustomer(req.params.id, user_id);
    console.log("customers edit found customer", sqlRes);

    if (sqlRes.length === 1) {
      res.render("customers_details", {
        title: "Dettaglio Cliente - " + sqlRes[0].first_name + " " + sqlRes[0].last_name,
        customer: sqlRes[0],
        err: msg,
        type: "success",
      });
    } else if (sqlRes.length > 1) {
      res.render("customers_details", {
        title: "Dettagli Clienti",
        customer: sqlRes[0],
        err: "There is more than one customer with that id =" + req.params.id,
        type: "danger",
      });
    } else {
      res.render("customers_details", {
        title: "Dettaglio Cliente Non Trovato",
        customer: null,
        err: "Error finding the customer = " + req.params.id,
        type: "danger",
      });
    }
  } catch (exception) {
    console.log("Error exceuting sql", exception);
    res.render("customers_details", {
      title: "Dettagli Cliente Non Trovato",
      customer: null,
      err: `Error executing SQL ${exception}`,
      type: "danger",
    });
  }
});

// Render the edit interface
router.get("/:id/delete", async function (req, res) {
  console.log("Delete route", req.params.id);

  try {
    const user_id = req.session.user.id;
    const sqlResDelete = await deleteCustomer(req.params.id, user_id);
    console.log("Delete customer res=", sqlResDelete);
    const customers = await getCustomers(user_id);
    if (sqlResDelete.changes === 1) {
      res.render("customers", { customers, q: null, err: "Customer deleted", type: "success" });
    } else {
      res.render("customers", {
        customers,
        q: null,
        err: "Error deleting the customer",
        type: "danger",
      });
    }
  } catch (exception) {
    console.log("Error exceuting sql", exception);
    const customers = await getCustomers(user_id);
    res.render("customers", {
      customers,
      q: null,
      err: "Error executing the SQL",
      type: "danger",
    });
  }
});

module.exports = router;