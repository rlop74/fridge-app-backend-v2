import express from "express";
import "dotenv/config";
import pg from "pg";

const app = express();
const PORT = process.env.PORT || 3000;

// connection pool for efficient connection management
const pool = new pg.Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_DATABASE,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,

    // REQUIRED: add SSL configuration if needed
    ssl: {
        rejectUnauthorized: false, // Use with caution in production, or provide a CA cert
    },
});

// test connection
pool.connect((err, client) => {
    if (err) {
        console.error("Database connection failed: ", err.message);
    } else {
        console.log("Connected to Amazon RDS PostgreSQL DB successfully");
        client.release(); // release client immediately after testing
    }
});

app.get("/fridge-items", async (req, res) => {
    try {
        const data = await pool.query("SELECT * FROM fridge_item");
        res.status(200).send(data.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({
            message: "Unable to connect to the database",
            error: err.message,
        });
    }
});

app.get("/used-fridge-items", async (req, res) => {
    try {
        const data = await pool.query("SELECT * FROM used_fridge_item");
        res.status(200).send(data.rows);
    } catch (err) {
        console.error("Failed to get used fridge items: ", err);
        res.status(500).json({
            message: "Unable to get used fridge items",
            error: err.message,
        });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
