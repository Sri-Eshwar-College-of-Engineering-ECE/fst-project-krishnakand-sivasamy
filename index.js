const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors()); // Allows your React app to talk to this server
app.use(express.json()); // Allows the server to understand JSON data sent from the frontend

// 1. Database Connection Configuration
const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME
});

// 2. Connect to MySQL
db.connect((err) => {
    if (err) {
        console.log("Database Connection Error:", err);
    } else {
        console.log("Connected to MySQL Database!");
    }
});

// --- API ROUTES ---

// Test Route: Open http://localhost:5000 in your browser to check this
app.get('/', (req, res) => {
    res.send("Queue System Server is Running!");
});

// Login Route: This handles both Students and Staff (Faculty)
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    
    // SQL query to check if the user exists in our 'users' table
    const sql = "SELECT * FROM users WHERE username = ? AND password = ?";
    
    db.query(sql, [username, password], (err, data) => {
        if (err) {
            return res.status(500).json({ status: "Error", message: "Database Error" });
        }
        if (data.length > 0) {
            // Returns the role (student/staff) so React knows which page to show next
            return res.json({ 
                status: "Success", 
                role: data[0].role, 
                user: data[0] 
            });
        } else {
            return res.json({ status: "Error", message: "Invalid Username or Password" });
        }
    });
});

// 3. Start the Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});