const express = require("express");
const expressLayouts = require("express-ejs-layouts");

const app = express();
app.set("view engine", "ejs");
app.set("views", "./views");
app.use(expressLayouts);
app.set("layout", "layout"); // views/layout.ejs is the shared shell for every page
app.use(express.static("public")); // serves /style.css and any other static file
app.use(express.urlencoded({ extended: true })); // parses an HTML <form> POST body into req.body

app.get("/", (req, res) => {
  res.render("index");
});

app.get("/product", (req, res) => {
  res.render("product");
});

app.post("/", (req, res) => {
  
});



const counter = require('./counter.js');

counter.increment();

console.log(counter.count);
console.log(counter.coutValue());


const PORT = 3000;
app.listen(PORT, () => {
  console.log(`EJS FASTER app listening on http://localhost:${PORT}`);
});
