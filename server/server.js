const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const multer = require('multer');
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

// Set up multer storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/'); // ✅ Ensure this matches your static path
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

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

// ✅ Get conditions
app.get('/api/conditions', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM condition;');
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching conditions:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// ✅ Get items
app.get('/api/items', async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM item;");
    res.json(result.rows);
  } catch (error) {
    console.error("Error fetching items:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// ✅ Get items published by user
app.get('/api/items/published/:userID', async (req, res) => {
  const { userID } = req.params;
  try {
    const result = await pool.query("SELECT * FROM item WHERE publishedBy = $1;", [userID]);
    res.json(result.rows);
  } catch (error) {
    console.error("Error fetching published items:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// ✅ Get items rented by user
app.get('/api/items/rented/:userID', async (req, res) => {
  const { userID } = req.params;
  try {
    const result = await pool.query("SELECT * FROM item WHERE rentedBy = $1;", [userID]);
    res.json(result.rows);
  } catch (error) {
    console.error("Error fetching rented items:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// ✅ Get single item
app.get('/api/items/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT 
        item.*,
        users.username, 
        condition.conditionname, 
        category.categoryname
      FROM item
      LEFT JOIN users ON item.publishedby = users.userid
      LEFT JOIN condition ON item.conditionid = condition.conditionid
      LEFT JOIN category ON item.categoryid = category.categoryid
      WHERE item.itemid = $1`, 
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Item not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Error fetching item details:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});



// ✅ User can update own item
app.put('/api/items/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { itemname, itemdesc, price } = req.body;

    // Update the item
    const updatedItem = await pool.query(
      `UPDATE item SET itemname = $1, itemdesc = $2, price = $3 WHERE itemid = $4 RETURNING *`,
      [itemname, itemdesc, price, id]
    );

    if (updatedItem.rows.length === 0) {
      return res.status(404).json({ error: 'Item not found' });
    }

    res.json(updatedItem.rows[0]);
  } catch (error) {
    console.error('Error updating item:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});






// ✅ Add New Object (Item) to Database
app.post('/api/items', upload.single('image'), async (req, res) => {
  try {
    const { itemName, itemDesc, price, locationID, categoryID, conditionID, publishedBy, available_from, available_to } = req.body;

    const imageURL = req.file ? `/uploads/${req.file.filename}` : null;

    const newItem = await pool.query(
      `INSERT INTO item (itemName, itemDesc, imageURL, price, locationID, categoryID, conditionID, publishedBy, available_from, available_to)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *`,
      [itemName, itemDesc, imageURL, price, locationID, categoryID, conditionID, publishedBy, available_from, available_to]
    );

    res.json(newItem.rows[0]);
  } catch (err) {
    console.error("Error inserting new item:", err);
    res.status(500).json({ error: err.message });
  }
});







const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// ✅ User Registration (Sign-up)
app.post('/api/register', async (req, res) => {
  console.log("✅ Received a request on /api/register"); // Debug log
  try {
    const { username, email, password } = req.body;
    console.log("📝 Received data:", req.body); // Debug log

    const userExists = await pool.query('SELECT * FROM Users WHERE email = $1', [email]);
    if (userExists.rowCount > 0) {
      console.log("⚠️ Email already exists");
      return res.status(400).json({ error: "E-post er allerede registrert." });
    }

    // Hash password before saving
    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await pool.query(
      `INSERT INTO Users (username, email, password) 
       VALUES ($1, $2, $3) RETURNING userID, username, email`,
      [username, email, hashedPassword]
    );

    res.status(201).json(newUser.rows[0]);
  } catch (error) {
    res.status(500).json({ error: "Internal Server Error" });
  }
});





// ✅ User Login (Sign-in)
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check if user exists
    const user = await pool.query('SELECT * FROM Users WHERE email = $1', [email]);
    if (user.rowCount === 0) {
      return res.status(400).json({ error: "Feil e-post eller passord." });
    }

    // Compare passwords
    const validPassword = await bcrypt.compare(password, user.rows[0].password);
    if (!validPassword) {
      return res.status(400).json({ error: "Feil e-post eller passord." });
    }

    // Generate JWT token
    const token = jwt.sign({ userID: user.rows[0].userid }, process.env.JWT_SECRET, { expiresIn: "1h" });

    res.json({ token, user: { userID: user.rows[0].userid, username: user.rows[0].username } });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});


const authenticateToken = (req, res, next) => {
  const token = req.header("Authorization");
  if (!token) return res.status(401).json({ error: "Access denied" });

  try {
    const verified = jwt.verify(token.replace("Bearer ", ""), process.env.JWT_SECRET);
    req.user = verified;
    next();
  } catch (error) {
    res.status(400).json({ error: "Invalid token" });
  }
};

// ✅ Protect the `/api/items` route
app.get('/api/protected-items', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM item;");
    res.json(result.rows);
  } catch (error) {
    console.error("Error fetching items:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});










app.use('/uploads', express.static(path.join(__dirname, 'uploads')));




// ✅ Serve Frontend (AFTER API ROUTES)
app.use(express.static(path.join(__dirname, '../client/dist')));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/dist/index.html'));
});


// ✅ Start Server
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
