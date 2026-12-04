// todo-backend/routes/tasks.js
const express = require('express');
const jwt = require('jsonwebtoken');
const db = require('../database');

const router = express.Router();

// ==========================================
// MIDDLEWARE: Verify JWT Token
// ==========================================
// This runs before any task route. It checks if the user is logged in.
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    // Token is usually sent as: "Bearer eyJhbGci..."
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.status(401).json({ error: 'Access denied. Please log in.' });

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) return res.status(403).json({ error: 'Invalid or expired token.' });
        req.user = user; // Attach the user ID to the request
        next();
    });
}

// Apply this middleware to ALL routes below
router.use(authenticateToken);

// ==========================================
// 1. GET ALL TASKS (GET /api/tasks)
// ==========================================
router.get('/', (req, res) => {
    // Only get tasks belonging to the logged-in user
    db.all(`SELECT * FROM tasks WHERE user_id = ? ORDER BY created_at DESC`, [req.user.id], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        
        // Convert SQLite integer (0/1) to boolean for the frontend
        const tasks = rows.map(task => ({
            ...task,
            completed: task.completed === 1
        }));
        
        res.json(tasks);
    });
});

// ==========================================
// 2. ADD A TASK (POST /api/tasks)
// ==========================================
router.post('/', (req, res) => {
    const { text, category } = req.body;

    if (!text || !category) {
        return res.status(400).json({ error: 'Task text and category are required.' });
    }

    db.run(
        `INSERT INTO tasks (user_id, text, category) VALUES (?, ?, ?)`,
        [req.user.id, text, category],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });

            // Fetch the newly created task to send back to frontend
            db.get(`SELECT * FROM tasks WHERE id = ?`, [this.lastID], (err, row) => {
                if (err) return res.status(500).json({ error: err.message });
                res.status(201).json({ ...row, completed: row.completed === 1 });
            });
        }
    );
});

// ==========================================
// 3. TOGGLE TASK COMPLETION (PATCH /api/tasks/:id)
// ==========================================
router.patch('/:id', (req, res) => {
    const { completed } = req.body;
    const taskId = req.params.id;

    db.run(
        `UPDATE tasks SET completed = ? WHERE id = ? AND user_id = ?`,
        [completed ? 1 : 0, taskId, req.user.id],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });
            if (this.changes === 0) return res.status(404).json({ error: 'Task not found or unauthorized.' });

            res.json({ message: 'Task updated successfully.' });
        }
    );
});

// ==========================================
// 4. DELETE A TASK (DELETE /api/tasks/:id)
// ==========================================
router.delete('/:id', (req, res) => {
    db.run(
        `DELETE FROM tasks WHERE id = ? AND user_id = ?`,
        [req.params.id, req.user.id],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });
            if (this.changes === 0) return res.status(404).json({ error: 'Task not found or unauthorized.' });

            res.json({ message: 'Task deleted successfully.' });
        }
    );
});

// ==========================================
// 5. ADD/UPDATE A COMMENT (PATCH /api/tasks/:id/comment)
// ==========================================
// SAVE COMMENT FOR A TASK
router.patch('/:id/comment', (req, res) => {
    const { comment } = req.body;
    const taskId = req.params.id;

    db.run(
        `UPDATE tasks SET comment = ? WHERE id = ? AND user_id = ?`,
        [comment, taskId, req.user.id],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });
            if (this.changes === 0) return res.status(404).json({ error: 'Task not found.' });
            res.json({ message: 'Comment saved.', comment });
        }
    );
});

module.exports = router;