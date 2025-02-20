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

// ✅ API Endpoint Example
app.get('/api/categories', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM category;');
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ error: 'Internal Server Error' });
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
