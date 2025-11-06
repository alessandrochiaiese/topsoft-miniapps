const express = require("express");
const expressLayouts = require('express-ejs-layouts')
const session = require("express-session");
const cors = require('cors');
const path = require("path");

const app = express();

app.use(express.static('public'))                 // Static Files
app.use(cors());                                  // Cors
app.use(express.urlencoded({ extended: true }));  // To get variables from form
app.use(express.json());
app.use(
  session({
    secret: "gdsnA234b-%frF765gjse!rDhbg-jb784aloGF3i-fkv?wnHKbga332t8",
    resave: false,
    saveUninitialized: false,
  })
);                                                // To manage Session
app.use(expressLayouts);                          // Set Templating Engine
app.set('view engine', 'ejs');                    // Initialiaze views ejs
app.set('views', path.join(__dirname, 'views')); 
app.set('layout', 'layouts/full-width');          // Set default layout
//app.set("layout", path.join(__dirname, "views", "layouts", "customers"));

const { inizialize } = require("./db/connector.js");
inizialize();

// --- Import and mount routes ---
const authRouter     = require('./routes/auth.js');
const customerRouter = require('./routes/customer');
app.use('', authRouter); 
app.use('/customers', customerRouter); 

// --- Pagina iniziale ---
app.get('/', (req, res) => {
  res.redirect('login');
});


app.get("/logout", (req, res) => {
  req.session.destroy(() => {
    res.redirect("/login");
  });
});

const port = 3000;
app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
