// todo-backend/database.js
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Create/open the database file
const db = new sqlite3.Database(path.join(__dirname, 'database.sqlite'), (err) => {
    if (err) console.error('Database opening error:', err);
    else console.log('📦 Connected to SQLite database.');
});

// Create tables if they don't exist
db.serialize(() => {
    // Users Table
    db.run(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL
        )
    `);

    // Tasks Table
    db.run(`
    CREATE TABLE IF NOT EXISTS tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        text TEXT NOT NULL,
        category TEXT NOT NULL,
        completed BOOLEAN DEFAULT 0,
        comment TEXT DEFAULT NULL,   -- <-- NEW COLUMN
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(user_id) REFERENCES users(id)
    )
`);
});

    // Diary Entries Table
    // Diary Table
    db.run(`
        CREATE TABLE IF NOT EXISTS diary (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            entry_date TEXT NOT NULL,
            content TEXT NOT NULL,
            mood TEXT DEFAULT '😐',  -- <-- NEW COLUMN
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(user_id, entry_date),
            FOREIGN KEY(user_id) REFERENCES users(id)
        )
    `);


module.exports = db;