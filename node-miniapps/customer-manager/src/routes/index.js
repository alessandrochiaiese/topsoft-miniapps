let express = require("express");
let router = express.Router();

const {
  getCustomers,
} = require("../db/connector.js");

/* GET home page. */
router.get("/", async function (req, res) {
  try {
    const customers = await getCustomers();
    console.log("route / called  -  customers.length", customers.length);
    res.render("index", { customers, err: null, type: "success" });
  } catch (exception) {
    console.log("Error exceuting sql", exception);
    res.render("index", {
      customers: [],
      err: `Error executing SQL ${exception}`,
      type: "danger",
    });
  }
});

module.exports = router;