const express = require('express');
const jwt = require('jsonwebtoken');
const db = require('../database');
const router = express.Router();

function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Access denied.' });
    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) return res.status(403).json({ error: 'Invalid token.' });
        req.user = user;
        next();
    });
}

router.use(authenticateToken);

// GET entry
router.get('/:date', (req, res) => {
    db.get(
        `SELECT * FROM diary WHERE user_id = ? AND entry_date = ?`,
        [req.user.id, req.params.date],
        (err, row) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(row || null);
        }
    );
});

// SAVE entry (now includes mood)
router.post('/', (req, res) => {
    const { entry_date, content, mood } = req.body;
    if (!entry_date || !content) return res.status(400).json({ error: 'Date and content required.' });

    db.run(
        `INSERT INTO diary (user_id, entry_date, content, mood) VALUES (?, ?, ?, ?)
        ON CONFLICT(user_id, entry_date) DO UPDATE SET 
            content = excluded.content,
            mood = excluded.mood`,
        [req.user.id, entry_date, content, mood || '😐'],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: 'Entry saved.', entry_date, content, mood });
        }
    );
});

module.exports = router;