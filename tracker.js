// tracker.js
document.addEventListener('DOMContentLoaded', () => {
  let pieChartInstance = null;
  let barChartInstance = null;

  // ==========================================
  // 1. CALCULATE REAL STATS FROM TASKS
  // ==========================================
  function getTaskData() {
    const allTasks = document.querySelectorAll('.task');
    let total = 0;
    let completed = 0;
    let pending = 0;

    allTasks.forEach(task => {
      total++;
      const checkbox = task.querySelector('.task__check');
      if (checkbox && checkbox.checked) completed++;
      else pending++;
    });

    // Update DOM Stats
    document.getElementById('stat-total').textContent = total;
    document.getElementById('stat-completed').textContent = completed;
    document.getElementById('stat-pending').textContent = pending;

    return { total, completed, pending };
  }

  // ==========================================
  // 2. RENDER PIE CHART (Completion Rate)
  // ==========================================
  function renderPieChart() {
    const canvas = document.getElementById('pieChart');
    if (!canvas) return;
    const data = getTaskData();
    const ctx = canvas.getContext('2d');

    if (pieChartInstance) pieChartInstance.destroy();

    pieChartInstance = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Completed', 'Pending'],
        datasets: [{
          data: [data.completed, data.pending],
          backgroundColor: ['#3b82f6', '#e5e7eb'],
          borderWidth: 0,
          hoverOffset: 4
        }]
      },
      options: {
        cutout: '75%',
        responsive: true,
        maintainAspectRatio: false,
              plugins: {
        legend: { 
          position: 'right', 
          labels: { 
            boxWidth: 12, 
            font: { size: 11 },
            color: document.body.classList.contains('dark-mode') ? '#e5e7eb' : '#4b5563' // <-- ADD THIS
          }
        },
        tooltip: {
          enabled: true
        }
      }
      }
    });
  }

  // ==========================================
  // 3. RENDER BAR CHART (Daily vs Weekly)
  // ==========================================

  function renderBarChart(mode = 'daily') {
  const canvas = document.getElementById('barChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  
  const liveData = getTaskData();

  let labels = [];
  let data = [];

  if (mode === 'daily') {
    const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      labels.push(daysOfWeek[d.getDay()]);
      data.push(i === 0 ? liveData.completed : 0);
    }
  } else {
    labels = ['Week 1', 'Week 2', 'Week 3', 'Week 4'];
    data = [0, 0, 0, liveData.completed];
  }

  if (barChartInstance) barChartInstance.destroy();

  barChartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [{
        label: 'Tasks Completed',
        data: data,
        backgroundColor: '#3b82f6',
        borderRadius: 4,
        barThickness: mode === 'daily' ? 20 : 30,
        // Keep zero-value bars visible as tiny stubs so axes align
        minBarLength: 0
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: false, // Avoid flicker when toggling modes
      plugins: { 
        legend: { display: false },
        tooltip: { enabled: true }
      },
        scales: {
        y: {
          beginAtZero: true,
          // ALWAYS show 0–5 range even when empty
          suggestedMax: 5,
          ticks: { 
            stepSize: 1, 
            color: document.body.classList.contains('dark-mode') ? '#9ca3af' : '#999', // <-- Updated
            font: { size: 10 },
            precision: 0
          },
          grid: { 
            display: true,
            color: document.body.classList.contains('dark-mode') ? '#374151' : '#f3f4f6', // <-- Updated
            drawBorder: false
          },
          title: {
            display: true,
            text: 'Tasks',
            color: '#9ca3af',
            font: { size: 10, weight: '600' }
          }
        },
        x: {
          ticks: { 
            color: document.body.classList.contains('dark-mode') ? '#9ca3af' : '#666', // <-- Updated
            font: { size: 11, weight: '600' } 
          },
          grid: { display: false },
          title: {
            display: true,
            text: mode === 'daily' ? 'Day of Week' : 'Week',
            color: '#9ca3af',
            font: { size: 10, weight: '600' }
          }
        }
      }
    }
  });
}


  // ==========================================
  // 5. LIVE SYNC & INITIALIZATION
  // ==========================================
  
  // This function refreshes everything on the tracker page
  function refreshTracker() {
    renderPieChart();
    // Read the current dropdown value to know which chart to render
    const mode = document.getElementById('bar-chart-mode')?.value || 'daily';
    renderBarChart(mode);
  }

  // Event: When the user clicks the "Tracker" tab
  document.addEventListener('trackerViewOpened', refreshTracker);

  // Event: When the user changes the Daily/Weekly dropdown
  document.getElementById('bar-chart-mode')?.addEventListener('change', (e) => {
    renderBarChart(e.target.value);
  });

  // Event: When a task is checked/unchecked on the Today page
  document.addEventListener('taskChanged', () => {
    // Only update if the Tracker is currently visible to save performance
    const trackerSection = document.getElementById('view-tracker');
    if (trackerSection && trackerSection.classList.contains('active-view')) {
      refreshTracker();
    }
  });
});