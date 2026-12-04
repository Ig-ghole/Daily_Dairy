// home.js
document.addEventListener('DOMContentLoaded', () => {
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  const API_URL = 'http://localhost:3000/api/tasks';

  // Kick them out if they aren't logged in
  if (!token) {
    window.location.href = 'auth.html';
    return;
  }

  // ==========================================
  // SHARED UI LOGIC (Drawer, Title, Date)
  // ==========================================
  const menuBtn = document.querySelector('.topbar_menu');
  const drawer = document.querySelector('.drawer');
  const overlay = document.querySelector('.drawer-overlay');
  const closeDrawerBtn = document.getElementById('close-drawer');
  const pageTitle = document.getElementById('page-title');
  const dateElement = document.querySelector('.topbar_date');

  // Show Date
  const now = new Date();
  dateElement.textContent = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

  // Drawer Toggle
  function setDrawer(open) {
    drawer.classList.toggle('open', open);
    overlay.hidden = !open;
    menuBtn.setAttribute('aria-expanded', open);
  }
  menuBtn.addEventListener('click', () => setDrawer(!drawer.classList.contains('open')));
  overlay.addEventListener('click', () => setDrawer(false));
  closeDrawerBtn?.addEventListener('click', () => setDrawer(false));

  // View Switching
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('.view-section');

  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      setDrawer(false);
      const targetView = link.dataset.view;
      if (!targetView) return;

      navLinks.forEach(l => l.classList.remove('active'));
      link.classList.add('active');

      sections.forEach(sec => sec.classList.remove('active-view'));
      const targetSection = document.getElementById(`view-${targetView}`);
      if (targetSection) targetSection.classList.add('active-view');

      if (targetView === 'today') pageTitle.textContent = 'Today';
      if (targetView === 'calendar') {
        pageTitle.textContent = 'Calendar';
        document.dispatchEvent(new Event('calendarViewOpened'));
      }
      if (targetView === 'tracker') {
        pageTitle.textContent = 'Tracker';
        document.dispatchEvent(new Event('trackerViewOpened'));
      }
      if (targetView === 'settings') pageTitle.textContent = 'Settings';
      if (targetView === 'diary') {
        pageTitle.textContent = 'Daily Diary';
        loadDiaryEntry();
      }
    });
  });

  // ==========================================
  // TASKS LOGIC (API FETCHING)
  // ==========================================
  const taskList = document.querySelector('.task-list');
  window.taskList = taskList;
  const empty = document.querySelector('.empty');
  const addForm = document.querySelector('.addbar__form');
  const addInput = document.querySelector('.addbar__input');
  const addCategory = document.querySelector('.addbar__category');
  const filters = document.querySelectorAll('.filter');
  let currentFilter = 'all';

  // Helper to create the HTML for a single task
  function createTaskElement(task) {
  const li = document.createElement('li');
  li.className = `task ${task.completed ? 'task--done' : ''}`;
  li.dataset.id = task.id;
  li.dataset.category = task.category;
  
  // Create the sticky note HTML only if a comment exists
  const stickyNoteHTML = task.comment 
    ? `<div class="task__sticky-note">${task.comment}</div>` 
    : '';

  li.innerHTML = `
    <div class="task__top">
      <input type="checkbox" id="task-${task.id}" class="task__check" ${task.completed ? 'checked' : ''} />
      <label for="task-${task.id}" class="task__label">${task.text}</label>
      <div class="task__actions">
        <button class="task__action-btn edit" aria-label="Edit note">📝</button>
        <button class="task__action-btn delete" aria-label="Delete task">🗑️</button>
      </div>
    </div>
    ${stickyNoteHTML}
  `;
  return li;
}

  // Apply the All/Work/Wishlist filters
  function applyFilter() {
    const tasks = taskList.querySelectorAll('.task');
    let visibleCount = 0;

    tasks.forEach(task => {
      const category = task.dataset.category || 'work';
      const show = (currentFilter === 'all') || (currentFilter === category);
      task.style.display = show ? 'flex' : 'none';
      if (show) visibleCount++;
    });

    empty.hidden = visibleCount > 0;
  }

  // Fetch tasks from the database
  async function fetchTasks() {
    try {
      const res = await fetch(API_URL, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (res.status === 401 || res.status === 403) {
        // Token expired
        localStorage.removeItem('token');
        window.location.href = 'auth.html';
        return;
      }

      const tasks = await res.json();
      taskList.innerHTML = ''; // Clear current list
      
      tasks.forEach(task => {
        taskList.appendChild(createTaskElement(task));
      });
      
      applyFilter();
      document.dispatchEvent(new Event('taskChanged')); // Update Tracker
    } catch (err) {
      console.error('Error fetching tasks:', err);
    }
  }

  // Filter click handlers
  filters.forEach(btn => {
    btn.addEventListener('click', () => {
      filters.forEach(b => b.classList.remove('filter--active'));
      btn.classList.add('filter--active');
      currentFilter = btn.dataset.filter;
      applyFilter();
    });
  });

  // Add Task
  // Add Task
addForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const text = addInput.value.trim();
  if (!text) return;

  const category = addCategory.value;

  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}` 
      },
      body: JSON.stringify({ text, category })
    });

    const newTask = await res.json();
    
    if (res.ok) {
      // Add the task to the top of the list
      taskList.prepend(createTaskElement(newTask)); 
      
      // Clear input and refocus
      addInput.value = '';
      addInput.focus();
      
      // Update the empty state visibility and filters
      applyFilter();
      
      // Tell the tracker to update the charts
      document.dispatchEvent(new Event('taskChanged'));
    } else {
      alert(newTask.error || 'Failed to add task');
    }
  } catch (err) {
    console.error('Error adding task:', err);
  }
});

  // Check/Uncheck Task (Toggle)
  taskList.addEventListener('change', async (e) => {
  if (e.target.classList.contains('task__check')) {
    const li = e.target.closest('.task');
    const taskId = li.dataset.id;
    const isCompleted = e.target.checked;

    li.classList.toggle('task--done', isCompleted);
    
    // Show or hide the comment area based on completion
    const commentArea = li.querySelector('.task__comment-area');
    if (commentArea) commentArea.hidden = !isCompleted;

    document.dispatchEvent(new Event('taskChanged'));

    try {
      await fetch(`${API_URL}/${taskId}`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({ completed: isCompleted })
      });
    } catch (err) {
      console.error('Error updating task:', err);
    }
  }
});

  // Save Comment
taskList.addEventListener('click', async (e) => {
  if (e.target.classList.contains('task__comment-save')) {
    const li = e.target.closest('.task');
    const taskId = li.dataset.id;
    const comment = li.querySelector('.task__comment-input').value.trim();

    try {
      const res = await fetch(`${API_URL}/${taskId}/comment`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({ comment })
      });

      if (res.ok) {
        e.target.textContent = 'Saved ✓';
        setTimeout(() => e.target.textContent = 'Save Note', 2000);
      }
    } catch (err) {
      console.error('Error saving comment:', err);
    }
  }
});

  // ==========================================
// DELETE A SINGLE TASK
// ==========================================
taskList.addEventListener('click', async (e) => {
  // Check if the clicked element is the delete button
  if (e.target.classList.contains('task__delete')) {
    const li = e.target.closest('.task');
    const taskId = li.dataset.id;

    // Optional: Ask for confirmation
    // if (!confirm('Delete this task?')) return;

    try {
      const res = await fetch(`${API_URL}/${taskId}`, {
        method: 'DELETE',
        headers: { 
          'Authorization': `Bearer ${token}` 
        }
      });

      if (res.ok) {
        // Remove the task element from the screen
        li.remove();
        
        // Update the list visibility (in case we deleted the last task)
        applyFilter();
        
        // Update the tracker charts
        document.dispatchEvent(new Event('taskChanged'));
      } else {
        alert('Failed to delete task from server.');
      }
    } catch (err) {
      console.error('Error deleting task:', err);
    }
  }
});

  // Initialize: Fetch tasks on load
  fetchTasks();
  
  

  // Expose fetchTasks globally so settings.js can call it after "Clear All"
  window.refreshTasks = fetchTasks;


// ==========================================
// DIARY LOGIC (Mood, Word Count, Auto-Save)
// ==========================================
const diaryDate = document.getElementById('diary-date');
const diaryText = document.getElementById('diary-text');
const diaryStatus = document.getElementById('diary-save-status');
const wordCountEl = document.getElementById('diary-word-count');
const moodButtons = document.querySelectorAll('.mood-btn');


let currentMood = '😊';
let saveTimeout = null;

if (diaryDate) {
  diaryDate.value = new Date().toISOString().split('T')[0];
}

// 1. Update Word Count
function updateWordCount() {
  const text = diaryText.value.trim();
  const words = text ? text.split(/\s+/).length : 0;
  wordCountEl.textContent = `${words} word${words !== 1 ? 's' : ''}`;
}

// 2. Handle Mood Selection
moodButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    moodButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentMood = btn.dataset.mood;
    triggerAutoSave(); // Save immediately when mood changes
  });
});

// 3. Load Diary Entry
async function loadDiaryEntry() {
  if (!diaryDate) return;
  const date = diaryDate.value;

  try {
    const res = await fetch(`http://localhost:3000/api/diary/${date}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const entry = await res.json();
    
    if (entry) {
      diaryText.value = entry.content;
      currentMood = entry.mood || '😊';
    } else {
      diaryText.value = '';
      currentMood = '😊';
    }

    // Update UI to match loaded data
    moodButtons.forEach(b => {
      b.classList.toggle('active', b.dataset.mood === currentMood);
    });
    updateWordCount();
    
  } catch (err) {
    console.error('Error loading diary:', err);
  }
}

// 4. Save Diary Entry to Database
async function saveDiaryEntry() {
  const entry_date = diaryDate.value;
  const content = diaryText.value.trim();
  
  if (!content) return; // Don't save empty entries

  diaryStatus.classList.remove('show'); // Hide "Saved" while saving

  try {
    const res = await fetch('http://localhost:3000/api/diary', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}` 
      },
      body: JSON.stringify({ entry_date, content, mood: currentMood })
    });

    if (res.ok) {
      diaryStatus.classList.add('show'); // Show "Saved ✓"
      setTimeout(() => diaryStatus.classList.remove('show'), 2000);
    }
  } catch (err) {
    console.error('Error saving diary:', err);
  }
}

// 5. Auto-Save Trigger (Debounce)
function triggerAutoSave() {
  if (saveTimeout) clearTimeout(saveTimeout);
  saveTimeout = setTimeout(() => {
    saveDiaryEntry();
  }, 1000); // Waits 1 second after user stops typing to save
}

// Event Listeners
diaryDate?.addEventListener('change', loadDiaryEntry);
diaryText?.addEventListener('input', () => {
  updateWordCount();
  triggerAutoSave();
});

// ==========================================
// MODAL & NOTE LOGIC
// ==========================================
const modal = document.getElementById('comment-modal');
const modalInput = document.getElementById('modal-comment-input');
const modalSaveBtn = document.getElementById('modal-save');
const modalCancelBtn = document.getElementById('modal-cancel');
let activeTaskIdForNote = null;

// Handle clicking Edit or Delete
taskList.addEventListener('click', (e) => {
  const li = e.target.closest('.task');
  if (!li) return;
  const taskId = li.dataset.id;

  // 1. DELETE BUTTON
  if (e.target.closest('.task__action-btn.delete')) {
    if (!confirm('Delete this task?')) return;
    
    fetch(`${API_URL}/${taskId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    }).then(res => {
      if (res.ok) {
        li.remove();
        applyFilter();
        document.dispatchEvent(new Event('taskChanged'));
      }
    });
  }

  // 2. EDIT/NOTE BUTTON
  if (e.target.closest('.task__action-btn.edit')) {
    activeTaskIdForNote = taskId;
    // Find existing note text if there is one
    const existingNote = li.querySelector('.task__sticky-note');
    modalInput.value = existingNote ? existingNote.textContent : '';
    
    modal.hidden = false;
    modalInput.focus();
  }
});

// Close Modal
function closeModal() {
  modal.hidden = true;
  activeTaskIdForNote = null;
}

modalCancelBtn.addEventListener('click', closeModal);
modal.addEventListener('click', (e) => {
  if (e.target === modal) closeModal(); // Click outside to close
});

// Save Note
modalSaveBtn.addEventListener('click', async () => {
  const comment = modalInput.value.trim();
  if (!activeTaskIdForNote) return;

  try {
    const res = await fetch(`${API_URL}/${activeTaskIdForNote}/comment`, {
      method: 'PATCH',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}` 
      },
      body: JSON.stringify({ comment })
    });

    if (res.ok) {
      const li = document.querySelector(`.task[data-id="${activeTaskIdForNote}"]`);
      
      // Remove old sticky note if it exists
      const oldNote = li.querySelector('.task__sticky-note');
      if (oldNote) oldNote.remove();

      // Add new sticky note if text was entered
      if (comment) {
        const newNote = document.createElement('div');
        newNote.className = 'task__sticky-note';
        newNote.textContent = comment;
        li.appendChild(newNote);
      }
      
      closeModal();
    }
  } catch (err) {
    console.error('Error saving note:', err);
  }
});
});