// calendar.js
document.addEventListener('DOMContentLoaded', () => {
  const calendarGrid = document.getElementById('calendar-grid');
  const monthYearLabel = document.getElementById('month-year');
  const prevBtn = document.getElementById('prev-month');
  const nextBtn = document.getElementById('next-month');

  // Exit if we aren't on a page with a calendar
  if (!calendarGrid) return;

  const now = new Date();
  let currentMonth = now.getMonth();
  let currentYear = now.getFullYear();

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  function renderCalendar() {
    calendarGrid.innerHTML = '';
    monthYearLabel.textContent = `${monthNames[currentMonth]} ${currentYear}`;

    const firstDay = new Date(currentYear, currentMonth, 1).getDay();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

    // Headers
    ['S', 'M', 'T', 'W', 'T', 'F', 'S'].forEach(name => {
      const dayNameElement = document.createElement('div');
      dayNameElement.className = 'calendar-day-name';
      dayNameElement.textContent = name;
      calendarGrid.appendChild(dayNameElement);
    });

    // Empty slots
    for (let i = 0; i < firstDay; i++) {
      const emptyDay = document.createElement('div');
      emptyDay.className = 'calendar-day calendar-day--empty';
      calendarGrid.appendChild(emptyDay);
    }

    // Days
    const isCurrentMonth = (now.getMonth() === currentMonth && now.getFullYear() === currentYear);
    for (let day = 1; day <= daysInMonth; day++) {
      const dayElement = document.createElement('div');
      dayElement.className = 'calendar-day';
      dayElement.textContent = day;

      if (isCurrentMonth && day === now.getDate()) {
        dayElement.classList.add('calendar-day--today');
      }
      calendarGrid.appendChild(dayElement);
    }
  }

  prevBtn.addEventListener('click', () => {
    currentMonth--;
    if (currentMonth < 0) {
      currentMonth = 11;
      currentYear--;
    }
    renderCalendar();
  });

  nextBtn.addEventListener('click', () => {
    currentMonth++;
    if (currentMonth > 11) {
      currentMonth = 0;
      currentYear++;
    }
    renderCalendar();
  });

  // Initial render
  renderCalendar();
  
  // Re-render if home.js opens the calendar view (fixes any layout glitches)
  document.addEventListener('calendarViewOpened', renderCalendar);
});