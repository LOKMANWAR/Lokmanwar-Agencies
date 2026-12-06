const express = require('express');
const path = require('path');
const mysql = require('mysql2/promise');

const app = express();
const PORT = 3000;

// Middleware to parse incoming JSON requests (from your frontend fetch call)
app.use(express.json());

// Serve static files (HTML, CSS, JS) from the project folder
app.use(express.static(__dirname));

// 1. ADD THIS: MySQL connection pool for shop_db
const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: 'Shravan@9007', // Replace with your actual MySQL root password
    database: 'shop_db',
    waitForConnections: true,
    connectionLimit: 10,
    allowPublicKeyRetrieval: true
});

// API Route for handling login
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;

    // Hardcoded credentials for demonstration
    // In a real app, you would verify this against a database
    const validUsername = 'admin';
    const validPassword = 'password123';

    if (username === validUsername && password === validPassword) {
        // Success response triggers the frontend redirect to consumer.html
        res.json({ success: true, message: 'Login successful' });
    } else {
        // Failure response triggers your frontend custom alert modal
        res.json({ success: false, message: 'Invalid Username or Password. Please try again.' });
    }
});

// 2. ADD THIS: Save a new order from consumer.html into MySQL
app.post('/api/orders', async (req, res) => {
    try {
        const { customer, item, quantity, total } = req.body;

        const [result] = await pool.execute(
            'INSERT INTO orders (customer, item, quantity, total) VALUES (?, ?, ?, ?)',
            [customer || 'Customer', item, quantity || 1, total || 0]
        );

        res.status(201).json({ id: result.insertId, message: 'Order saved' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to save order' });
    }
});

// 3. ADD THIS: Fetch saved orders for admin.html from MySQL
app.get('/api/orders', async (req, res) => {
    try {
        const [rows] = await pool.execute('SELECT * FROM orders ORDER BY id DESC');
        res.json({ orders: rows });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to load orders' });
    }
});
app.delete('/api/orders/:id', async (req, res) => {
    try {
        await pool.execute('DELETE FROM orders WHERE id = ?', [req.params.id]);
        res.json({ success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to delete order' });
    }
});

// Start the server
app.listen(PORT, () => {
    console.log(`Server is running!`);
    console.log(`Open your browser and visit: http://localhost:${PORT}`);
});