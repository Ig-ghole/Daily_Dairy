// settings.js
document.addEventListener('DOMContentLoaded', () => {
  const darkBtn = document.getElementById('dark-mode-btn');
  const darkState = document.getElementById('dark-mode-state');
  const notifBtn = document.getElementById('notifications-btn');
  const notifState = document.getElementById('notifications-state');
  const clearTasksBtn = document.getElementById('clear-tasks-btn');
  const logoutBtn = document.getElementById('logout-btn');

  // ==========================================
  // 1. DARK MODE (Keep as is)
  // ==========================================
  function syncDarkLabel() {
    const isDark = document.body.classList.contains('dark-mode');
    if (darkState) {
      darkState.textContent = isDark ? 'On' : 'Off';
      darkState.classList.toggle('is-on', isDark);
    }
  }

  if (localStorage.getItem('theme') === 'dark') {
    document.body.classList.add('dark-mode');
  }
  syncDarkLabel();

  darkBtn?.addEventListener('click', () => {
    const isDark = document.body.classList.toggle('dark-mode');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    syncDarkLabel();
  });

  // ==========================================
  // 2. NOTIFICATIONS (Keep as is)
  // ==========================================
  function syncNotifLabel() {
    const enabled = localStorage.getItem('notifications') === 'on';
    if (notifState) {
      notifState.textContent = enabled ? 'On' : 'Off';
      notifState.classList.toggle('is-on', enabled);
    }
  }

  syncNotifLabel();

  notifBtn?.addEventListener('click', async () => {
    const currentlyOn = localStorage.getItem('notifications') === 'on';

    if (currentlyOn) {
      localStorage.setItem('notifications', 'off');
      syncNotifLabel();
      return;
    }

    if (!('Notification' in window)) {
      alert('Your browser does not support notifications.');
      return;
    }

    let permission = Notification.permission;
    if (permission === 'default') {
      permission = await Notification.requestPermission();
    }

    if (permission === 'granted') {
      localStorage.setItem('notifications', 'on');
      syncNotifLabel();
      new Notification('TaskFlow', {
        body: 'Notifications are now enabled! 🎉',
        icon: 'icon.png'
      });
    } else {
      alert('Notifications are blocked. Please enable them in your browser settings.');
    }
  });

  // ==========================================
  // 3. CLEAR ALL TASKS (NEW: Talks to backend)
  // ==========================================
  clearTasksBtn?.addEventListener('click', async () => {
    if (!confirm('Delete all tasks? This cannot be undone.')) return;

    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      // Fetch all tasks first
      const res = await fetch('http://localhost:3000/api/tasks', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const tasks = await res.json();
      
      // Delete each task one by one
      for (let task of tasks) {
        await fetch(`http://localhost:3000/api/tasks/${task.id}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
      }
      
      // Refresh the UI (calls the function exposed by home.js)
      if (window.refreshTasks) window.refreshTasks();
      
    } catch (err) {
      console.error('Error clearing tasks:', err);
    }
  });

  // ==========================================
  // 4. LOG OUT (NEW: Clears token)
  // ==========================================
  logoutBtn?.addEventListener('click', () => {
    if (!confirm('Log out of Daily Diary?')) return;

    // Remove the auth token and user info
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    
    // Go back to the auth page
    window.location.href = 'auth.html';
  });
});