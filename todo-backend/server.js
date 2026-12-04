// todo-backend/server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./database');
const authRoutes = require('./routes/auth');
const taskRoutes = require('./routes/tasks'); // <-- Import tasks

const app = express();
const PORT = process.env.PORT || 3000;
const diaryRoutes = require('./routes/diary');


app.use(cors());
app.use(express.json());

// Routes
app.get('/', (req, res) => res.send('Backend is running! 🚀'));
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes); // <-- Use tasks route
app.use('/api/diary', diaryRoutes); // <-- Use diary route


app.listen(PORT, () => {
    console.log(`✅ Server running on http://localhost:${PORT}`);
});