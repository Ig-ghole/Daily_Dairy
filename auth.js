// auth.js
document.addEventListener('DOMContentLoaded', () => {
  const API_URL = 'http://localhost:3000/api/auth';

  // ==========================================
  // SECTION SWITCHING
  // ==========================================
  const sections = document.querySelectorAll('.auth-section');

  function showSection(id) {
    sections.forEach(sec => sec.classList.remove('active-view'));
    const target = document.getElementById(id);
    if (target) target.classList.add('active-view');
  }

  document.getElementById('get-started-btn')?.addEventListener('click', () => showSection('view-signup'));
  document.getElementById('have-account-btn')?.addEventListener('click', () => showSection('view-login'));
  document.getElementById('go-signup')?.addEventListener('click', (e) => { e.preventDefault(); showSection('view-signup'); });
  document.getElementById('go-login')?.addEventListener('click', (e) => { e.preventDefault(); showSection('view-login'); });

  // Auto-skip if already logged in
  if (localStorage.getItem('token')) {
    window.location.href = 'homepage.html';
    return;
  }

  // ==========================================
  // LOGIN FORM (Now talks to backend)
  // ==========================================
  document.getElementById('login-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value.trim().toLowerCase();
    const password = document.getElementById('login-password').value;

    try {
      const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.error || 'Login failed');
        return;
      }

      // Save token and user info
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      window.location.href = 'homepage.html';

    } catch (err) {
      console.error('Login error:', err);
      alert('Could not connect to server. Is the backend running?');
    }
  });

  // ==========================================
  // SIGNUP FORM (Now talks to backend)
  // ==========================================
  document.getElementById('signup-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('signup-name').value.trim();
    const email = document.getElementById('signup-email').value.trim().toLowerCase();
    const password = document.getElementById('signup-password').value;
    const confirm = document.getElementById('signup-confirm').value;

    if (password !== confirm) {
      alert('Passwords do not match.');
      return;
    }

    try {
      const response = await fetch(`${API_URL}/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.error || 'Signup failed');
        return;
      }

      // Save token and user info
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      window.location.href = 'homepage.html';

    } catch (err) {
      console.error('Signup error:', err);
      alert('Could not connect to server. Is the backend running?');
    }
  });
});