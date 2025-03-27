const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const multer = require('multer');
const { Pool } = require('pg');

dotenv.config();

const app = express();
const S_PORT = process.env.S_PORT || 3001; // Changed port to avoid conflict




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
    const result = await pool.query(
      `SELECT item.*, 
              category.categoryname, 
              condition.conditionname, 
              location.latitude, 
              location.longitude 
       FROM item 
       JOIN category ON item.categoryid = category.categoryid 
       JOIN condition ON item.conditionid = condition.conditionid 
       JOIN location ON item.locationid = location.locationid;`
    );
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
    const result = await pool.query(
      `SELECT item.itemid, item.itemname, item.imageurl, item.price, 
              category.categoryname, condition.conditionname
       FROM item 
       JOIN category ON item.categoryid = category.categoryid 
       JOIN condition ON item.conditionid = condition.conditionid 
       WHERE item.publishedby = $1;`, 
      [userID]
    );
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
    const result = await pool.query(
      `SELECT item.itemid, item.itemname, item.imageurl, item.price, 
              category.categoryname, condition.conditionname
       FROM item 
       JOIN category ON item.categoryid = category.categoryid 
       JOIN condition ON item.conditionid = condition.conditionid 
       WHERE item.rentedby = $1;`, 
      [userID]
    );
    res.json(result.rows);
  } catch (error) {
    console.error("Error fetching rented items:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});



// Get items based on category and date (må utvides til fuzzy/prioriteringer også)
app.get('/api/items/search', async (req, res) => {
  try {
    let { category, startDate, endDate } = req.query;

    if (category && isNaN(category)) {
      const catResult = await pool.query(
        "SELECT categoryid FROM category WHERE categoryname = $1",
        [category]
      );
      if (catResult.rows.length === 0) {
        return res.status(400).json({ error: "Ugyldig kategori" });
      }
      category = catResult.rows[0].categoryid;
    }

    const categoryInt = category ? Number(category) : null;

    // If user didn't pick a start/end date, treat them as null
    if (!startDate) startDate = null;
    if (!endDate) endDate = null;

    const result = await pool.query(`
      SELECT i.*, c.categoryname, con.conditionname, l.latitude, l.longitude
      FROM item i
      JOIN category c ON i.categoryid = c.categoryid
      JOIN condition con ON i.conditionid = con.conditionid
      JOIN location l ON i.locationid = l.locationid
      WHERE ($1::int IS NULL OR i.categoryid = $1)
        AND ($2::date IS NULL OR i.available_from <= $2)
        AND ($3::date IS NULL OR i.available_to >= $3)
    `, [
      categoryInt,
      endDate === '' ? null : endDate,
      startDate === '' ? null : startDate
    ]);

    res.json(result.rows);
  } catch (error) {
    console.error("❌ Feil ved søk:", error);
    res.status(500).json({ error: "Intern serverfeil" });
  }
});




// ✅ Get single item
app.get('/api/items/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT item.*, 
              category.categoryname, 
              condition.conditionname, 
              location.latitude, 
              location.longitude 
       FROM item 
       JOIN category ON item.categoryid = category.categoryid 
       JOIN condition ON item.conditionid = condition.conditionid 
       JOIN location ON item.locationid = location.locationid 
       WHERE item.itemid = $1;`, 
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Item not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("❌ Feil ved henting av objekt:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});










// ✅ User can update own item
app.put('/api/items/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { itemname, itemdesc, price, categoryid, conditionid, available_from, available_to, latitude, longitude } = req.body;

    // Oppdaterer item-tabellen
    const updateItem = await pool.query(
      `UPDATE item 
       SET itemname = $1, itemdesc = $2, price = $3, categoryid = $4, conditionid = $5, available_from = $6, available_to = $7 
       WHERE itemid = $8 RETURNING *;`,
      [itemname, itemdesc, price, categoryid, conditionid, available_from, available_to, id]
    );

    if (updateItem.rowCount === 0) {
      return res.status(404).json({ error: "Objektet ble ikke funnet" });
    }

    // Oppdaterer lokasjonstabellen
    const updateLocation = await pool.query(
      `UPDATE location 
       SET latitude = $1, longitude = $2 
       WHERE locationid = (SELECT locationid FROM item WHERE itemid = $3) RETURNING *;`,
      [latitude, longitude, id]
    );

    res.json({ message: "Item updated successfully", item: updateItem.rows[0] });
  } catch (error) {
    console.error("Error updating item:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});



// Kan slette objekt
app.delete('/api/items/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Slett først objektet fra `item`-tabellen (den har foreign key til `location`)
    const deleteItem = await pool.query(`DELETE FROM item WHERE itemid = $1 RETURNING *`, [id]);

    if (deleteItem.rowCount === 0) {
      return res.status(404).json({ error: "Objektet ble ikke funnet" });
    }

    res.json({ message: "Objektet er slettet" });
  } catch (error) {
    console.error("Feil ved sletting av objekt:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});


// ✅ Rent an item
app.post("/api/items/:id/rentals", async (req, res) => {
  try {
    const { id } = req.params; // itemid
    const { renterid, startDate, endDate } = req.body;

    // Hent tilgjengelighetsperiode for objektet
    const itemCheck = await pool.query(`
      SELECT available_from, available_to
      FROM item
      WHERE itemid = $1
    `, [id]);
    
    if (itemCheck.rowCount === 0) {
      return res.status(404).json({ error: "Item not found" });
    }

    const { available_from, available_to } = itemCheck.rows[0];

    // Sjekk at datoene er innenfor tilgjengelighetsperioden
    if (startDate < available_from || endDate > available_to) {
      return res.status(400).json({ error: "Datoene er utenfor tilgjengelig periode." });
    }

    // Sjekk om datoene overlapper med eksisterende leieavtaler
    const overlap = await pool.query(`
      SELECT 1 
      FROM rentals
      WHERE itemid = $1
        AND (startdate, enddate) OVERLAPS ($2, $3)
    `, [id, startDate, endDate]);

    if (overlap.rowCount > 0) {
      return res.status(400).json({ error: "Det er dessverre ikke mulig å leie objektet i denne perioden." });
    }

    // Legg til ny leieavtale i databasen
    const insert = await pool.query(`
      INSERT INTO rentals (itemid, renterid, startdate, enddate)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `, [id, renterid, startDate, endDate]);

    res.json({ message: "Periode leid ut!", rental: insert.rows[0] });
  } catch (err) {
    console.error("Error renting item:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});



// sjekk om bruker allerede har leid objektet
app.get("/api/rentals/:itemid/:userid", async (req, res) => {
  try {
    const { itemid, userid } = req.params;

    const result = await pool.query(
      `SELECT * FROM rentals WHERE itemid = $1 AND renterid = $2 LIMIT 1`,
      [itemid, userid]
    );

    if (result.rowCount > 0) {
      res.json({ rental: result.rows[0] });
    } else {
      res.json({ rental: null });
    }
  } catch (error) {
    console.error("Feil ved henting av leieinformasjon:", error);
    res.status(500).json({ error: "Intern serverfeil" });
  }
});



// Slett leie
app.delete('/api/rentals/:rentalID', async (req, res) => {
  const { rentalID } = req.params;
  const deleteRes = await pool.query(`
    DELETE FROM rentals
    WHERE rentalid = $1
    RETURNING *
  `, [rentalID]);

  if (deleteRes.rowCount === 0) {
    return res.status(404).json({ error: 'Rental not found' });
  }
  res.json({ message: 'Rental canceled', rental: deleteRes.rows[0] });
});



// get rentals
app.get('/api/rentals', async (req, res) => {
  try {
    const { userID } = req.query;

    // We assume your rentals table has: rentalid, itemid, renterid, startdate, enddate
    // Then we join with item to get item info
    const query = `
      SELECT i.itemid, i.itemname, i.itemdesc, i.imageurl, i.price,
             c.categoryname, con.conditionname,
             r.startdate, r.enddate
      FROM rentals r
      JOIN item i ON r.itemid = i.itemid
      JOIN category c ON i.categoryid = c.categoryid
      JOIN condition con ON i.conditionid = con.conditionid
      WHERE r.renterid = $1
      ORDER BY r.startdate DESC
    `;

    const rentals = await pool.query(query, [userID]);
    res.json(rentals.rows);
  } catch (error) {
    console.error("Error fetching rentals:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});


// get user by id
app.get('/api/users/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query(
      'SELECT userid, username, email FROM users WHERE userid = $1;', 
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Error fetching user:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});







// Legg til lokasjon
app.post('/api/items', upload.single('image'), async (req, res) => {
  try {
    const {
      itemName, itemDesc, price, categoryID, conditionID,
      publishedBy, available_from, available_to, latitude, longitude, address
    } = req.body;

    console.log("🔹 Mottatt fra frontend:", req.body); // Sjekk hva frontend sender!

    let locationID;

    const existingLocation = await pool.query(
      `SELECT locationid FROM location WHERE latitude = $1 AND longitude = $2`,
      [latitude, longitude]
    );

    if (existingLocation.rows.length > 0) {
      locationID = existingLocation.rows[0].locationid;
      console.log("📍 Eksisterende lokasjon funnet. Bruker locationID:", locationID);
    } else {
      const locationResult = await pool.query(
        `INSERT INTO location (latitude, longitude, address) VALUES ($1, $2, $3) RETURNING locationid;`,
        [latitude, longitude, address]
      );
      locationID = locationResult.rows[0].locationid;
      console.log("📍 Ny lokasjon lagret med locationID:", locationID);
    }

    const itemResult = await pool.query(
      `INSERT INTO item (itemname, itemdesc, price, categoryid, conditionid, publishedby, available_from, available_to, locationid) 
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *;`,
      [itemName, itemDesc, price, categoryID, conditionID, publishedBy, available_from, available_to, locationID]
    );

    console.log("✅ Lagret objekt:", itemResult.rows[0]);

    res.status(201).json({ message: "Item added successfully", item: itemResult.rows[0] });

  } catch (error) {
    console.error("❌ Feil ved lagring av objekt:", error);
    res.status(500).json({ error: "Internal Server Error" });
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

    const userExists = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (userExists.rowCount > 0) {
      console.log("⚠️ Email already exists");
      return res.status(400).json({ error: "E-post er allerede registrert." });
    }

    // Hash password before saving
    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await pool.query(
      `INSERT INTO users (username, email, password) 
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
    const { username, password } = req.body;

    // Look up user by username
    const user = await pool.query('SELECT * FROM users WHERE username = $1', [username]);
    if (user.rowCount === 0) {
      return res.status(400).json({ error: "Feil brukernavn eller passord." });
    }

    // Compare passwords
    const validPassword = await bcrypt.compare(password, user.rows[0].password);
    if (!validPassword) {
      return res.status(400).json({ error: "Feil brukernavn eller passord." });
    }

    const token = jwt.sign(
      { userID: user.rows[0].userid },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.json({ 
      token, 
      user: { 
        userID: user.rows[0].userid,
        username: user.rows[0].username
      } 
    });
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
app.use(express.static('/var/www/html'));

app.get('*', (req, res) => {
  res.sendFile(path.join('/var/www/html', 'index.html'));
});



// ✅ Start Server
app.listen(S_PORT, '127.0.0.1', () => {
  console.log(`Server running on http://127.0.0.1:${S_PORT}`); /* Endre tilbake til '0.0.0.0 hvis det ikke fungerer'*/
});
