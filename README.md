# 📔 Daily Diary - Full-Stack Task & Diary App

Dear Diary is a full-stack web application that combines a daily task manager, a mood-tracking diary, and data visualization into a sleek, mobile-first interface. 

It was built to practice full-stack development, moving away from browser `localStorage` to a real database with secure authentication.

## ✨ Features

- **Secure Authentication:** Users can sign up and log in. Passwords are hashed using `bcrypt`, and sessions are managed securely using JSON Web Tokens (JWT).
- **Task Management:** Create, read, update, and delete tasks. Tasks can be filtered by category (Work/Wishlist).
- **Sticky Notes:** Add a personalized note to any task via a clean modal popup. Notes are saved to the database.
- **Interactive Diary:** Write daily entries with an auto-save feature. Track your mood using emojis (😊, 😐, 😢, etc.) and see a real-time word count.
- **Data Visualization:** A Tracker page using `Chart.js` that visualizes task completion rates, categories, and weekly progress.
- **Dark Mode:** A fully responsive dark mode that persists across sessions using `localStorage`.
- **Mobile-First Design:** The UI is designed to look like a mobile app, centered beautifully on desktop screens.

## 🛠️ Tech Stack

**Frontend:**
- HTML5 & CSS3 (Custom properties, Flexbox, CSS Grid)
- Vanilla JavaScript (ES6+)
- Chart.js (Data visualization)

**Backend:**
- Node.js
- Express.js
- SQLite3 (Relational Database)
- JSON Web Tokens (JWT) for Auth
- Bcrypt (Password hashing)

## 🚀 How to Run Locally

If you want to run this project on your own machine, follow these steps:

### 1. Clone the repository
```bash
git clone https://github.com/Ig-ghole/Dear_Dairy.git
cd Dear_Dairy
