const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const { Pool } = require('pg');

dotenv.config();

const app = express();
const port = process.env.PORT || 8080; // Changed port to avoid conflict

// PostgreSQL Connection
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: Number(process.env.DB_PORT) || 5432,
});

// Middleware
app.use(cors());
app.use(express.json());

// ✅ Test Database Connection
pool.connect()
  .then(() => console.log("Connected to PostgreSQL"))
  .catch(err => console.error("Database connection error:", err));

// ✅ Get categories
app.get('/api/categories', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM category;');
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// ✅ get items
app.get('/api/items', async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM item;");
    res.json(result.rows);
  } catch (error) {
    console.error("Error fetching items:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});




// ✅ Add New Object (Item) to Database
app.post('/api/items', async (req, res) => {
  try {
    console.log("Incoming request:", req.body); // Debug log

    const { itemName, itemDesc, imageURL, locationID, categoryID } = req.body;

    if (!itemName || !itemDesc || !locationID || !categoryID) {
      return res.status(400).json({ error: "Missing required fields!" });
    }

    const newItem = await pool.query(
      `INSERT INTO item (itemName, itemDesc, imageURL, locationID, categoryID)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [itemName, itemDesc, imageURL, locationID, categoryID]
    );

    res.json(newItem.rows[0]);
  } catch (err) {
    console.error("Error inserting new item:", err);
    res.status(500).json({ error: err.message });
  }
});


// ✅ Serve Frontend (if built)
app.use(express.static(path.join(__dirname, '../client/dist')));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/dist/index.html'));
});

// ✅ Start Server
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
