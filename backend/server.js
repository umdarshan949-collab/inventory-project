const express = require("express")
const cors = require("cors")
const sqlite3 = require("sqlite3").verbose()

const app = express()
app.use(cors())
app.use(express.json())

// ----------------------
// PART A: LOAD JSON DATA
// ----------------------
const data = require("./data/inventory.json")

// ----------------------
// PART B: DATABASE CONNECTION
// ----------------------
const db = new sqlite3.Database("./database.db", err => {
  if (err) {
    console.log(err)
  } else {
    console.log("Database connected ✅")
  }
})

// ----------------------
// CREATE TABLES
// ----------------------
const schema = `
CREATE TABLE IF NOT EXISTS suppliers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  city TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS inventory (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  supplier_id INTEGER,
  product_name TEXT,
  quantity INTEGER,
  price REAL,
  FOREIGN KEY (supplier_id) REFERENCES suppliers(id)
);
`

db.exec(schema, err => {
  if (err) {
    console.log(err)
  } else {
    console.log("Tables created ✅")
  }
})

// ----------------------
// BASIC ROUTES
// ----------------------
app.get("/", (req, res) => {
  res.send("Server running 🚀")
})

app.get("/test", (req, res) => {
  res.json(data)
})

// ----------------------
// PART A: SEARCH API
// ----------------------
app.get("/search", (req, res) => {
  let { q, category, minPrice, maxPrice } = req.query

  let results = data

  if (q) {
    results = results.filter(item =>
      item.productName.toLowerCase().includes(q.toLowerCase())
    )
  }

  if (category) {
    results = results.filter(item =>
      item.category.toLowerCase() === category.toLowerCase()
    )
  }

  if (minPrice) {
    results = results.filter(item => item.price >= Number(minPrice))
  }

  if (maxPrice) {
    results = results.filter(item => item.price <= Number(maxPrice))
  }

  if (minPrice && maxPrice && Number(minPrice) > Number(maxPrice)) {
    return res.status(400).json({ message: "Invalid price range" })
  }

  res.json(results)
})

// ----------------------
// PART B: ADD SUPPLIER
// ----------------------
app.post("/supplier", (req, res) => {
  const { name, city } = req.body

  db.run(
    "INSERT INTO suppliers (name, city) VALUES (?, ?)",
    [name, city],
    function (err) {
      if (err) {
        return res.status(500).json(err)
      }
      res.json({ id: this.lastID, name, city })
    }
  )
})

// ----------------------
// PART B: ADD INVENTORY
// ----------------------
app.post("/inventory", (req, res) => {
  const { supplier_id, product_name, quantity, price } = req.body

  if (quantity < 0) {
    return res.status(400).json({ message: "Quantity must be >= 0" })
  }

  if (price <= 0) {
    return res.status(400).json({ message: "Price must be > 0" })
  }

  db.get(
    "SELECT * FROM suppliers WHERE id = ?",
    [supplier_id],
    (err, supplier) => {
      if (!supplier) {
        return res.status(400).json({ message: "Invalid supplier_id" })
      }

      db.run(
        "INSERT INTO inventory (supplier_id, product_name, quantity, price) VALUES (?, ?, ?, ?)",
        [supplier_id, product_name, quantity, price],
        function (err) {
          if (err) {
            return res.status(500).json(err)
          }
          res.json({ id: this.lastID })
        }
      )
    }
  )
})

// ----------------------
// GET INVENTORY
// ----------------------
app.get("/inventory", (req, res) => {
  db.all("SELECT * FROM inventory", [], (err, rows) => {
    if (err) {
      return res.status(500).json(err)
    }
    res.json(rows)
  })
})

// ----------------------
// GROUPED QUERY
// ----------------------
app.get("/inventory/grouped", (req, res) => {
  db.all(
    `SELECT s.id, s.name,
     SUM(i.quantity * i.price) AS total_value
     FROM suppliers s
     JOIN inventory i ON s.id = i.supplier_id
     GROUP BY s.id
     ORDER BY total_value DESC`,
    [],
    (err, rows) => {
      if (err) {
        return res.status(500).json(err)
      }
      res.json(rows)
    }
  )
})

// ----------------------
// START SERVER
// ----------------------
app.listen(3000, () => {
  console.log("Server running on http://localhost:3000 🚀")
})