// ================== HOURS MODULE ==================

var activeTimer = null;
var timerInterval = null;

// Initialize Hours Page
function initHoursPage() {
  console.log('Initializing Hours page...');
  renderHoursPage();
  loadActiveTimer();
  startTimerDisplay();
}

// Render Hours Page
function renderHoursPage() {
  var content = document.getElementById('content');
  if (!content) return;
  
  var user = getCurrentUser();
  if (!user) {
    content.innerHTML = '<div class="p-8 text-center text-red-600">Please log in to access this page.</div>';
    return;
  }
  
  var isManager = hasRole(['admin', 'manager']);
  
  content.innerHTML = `
    <div class="space-y-6">
      <!-- Page Header -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Time Clock</h1>
          <p class="text-sm text-gray-600 dark:text-gray-400 mt-1">Track your work hours</p>
        </div>
        
        <div class="flex items-center gap-2">
          <button onclick="forceSyncWithGoogleSheets()" 
                  class="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
            <span class="inline-flex items-center">
              <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
              </svg>
              Sync
            </span>
          </button>
          
          ${isManager ? `
          <button onclick="navigateTo('hours-approval')" 
                  class="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
            <span class="inline-flex items-center">
              <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
              Approve Hours
            </span>
          </button>
          ` : ''}
        </div>
      </div>
      
      <!-- Clock In/Out Card -->
      <div class="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
        <div id="clockInOutCard"></div>
      </div>
      
      <!-- Recent Time Entries -->
      <div class="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
        <div class="p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 class="text-lg font-semibold text-gray-900 dark:text-white">Recent Time Entries</h2>
        </div>
        <div id="recentTimeEntries" class="p-6"></div>
      </div>
    </div>
  `;
  
  renderClockInOutCard();
  renderRecentTimeEntries();
}

// Render Clock In/Out Card
function renderClockInOutCard() {
  var container = document.getElementById('clockInOutCard');
  if (!container) return;
  
  var user = getCurrentUser();
  if (!user) return;
  
  // Check for active timer
  var savedTimer = localStorage.getItem(STORAGE_KEYS.ACTIVE_TIMER);
  var hasActiveTimer = savedTimer !== null;
  
  if (hasActiveTimer) {
    try {
      activeTimer = JSON.parse(savedTimer);
      // Validate active timer
      if (!activeTimer.startTime || !activeTimer.projectId) {
        hasActiveTimer = false;
        activeTimer = null;
        localStorage.removeItem(STORAGE_KEYS.ACTIVE_TIMER);
      }
    } catch (e) {
      hasActiveTimer = false;
      activeTimer = null;
      localStorage.removeItem(STORAGE_KEYS.ACTIVE_TIMER);
    }
  }
  
  if (hasActiveTimer && activeTimer) {
    renderActiveTimer(container);
  } else {
    renderClockInForm(container);
  }
}

// Render Active Timer
function renderActiveTimer(container) {
  var project = getProjectById(activeTimer.projectId);
  var projectName = project ? project.name : 'Unknown Project';
  var startTime = new Date(activeTimer.startTime);
  
  container.innerHTML = `
    <div class="p-6">
      <div class="text-center">
        <div class="inline-flex items-center justify-center w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full mb-4">
          <svg class="w-10 h-10 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
          </svg>
        </div>
        
        <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-2">Timer Active</h3>
        <p class="text-sm text-gray-600 dark:text-gray-400 mb-1">${sanitizeHTML(projectName)}</p>
        <p class="text-xs text-gray-500 dark:text-gray-500">Started at ${formatTime(startTime.toISOString())}</p>
        
        <div class="my-6">
          <div id="timerDisplay" class="text-5xl font-bold text-gray-900 dark:text-white font-mono">
            00:00:00
          </div>
        </div>
        
        <div class="space-y-3">
          <div>
            <label for="clockOutNotes" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 text-left">
              Work Notes
            </label>
            <textarea id="clockOutNotes" 
                      rows="3" 
                      class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                      placeholder="Describe what you worked on...">${activeTimer.notes || ''}</textarea>
          </div>
          
          <button onclick="handleClockOut()" 
                  class="w-full px-6 py-3 bg-red-600 text-white rounded-lg text-base font-medium hover:bg-red-700 transition-colors">
            <span class="inline-flex items-center justify-center">
              <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 10a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z"></path>
              </svg>
              Clock Out
            </span>
          </button>
        </div>
      </div>
    </div>
  `;
}

// Render Clock In Form
function renderClockInForm(container) {
  var user = getCurrentUser();
  var userProjects = getUserProjects(user.id);
  
  var projectOptions = userProjects.map(function(p) {
    var typeInfo = getProjectTypeInfo(p.type);
    return `<option value="${p.id}">${typeInfo.icon} ${sanitizeHTML(p.name)}</option>`;
  }).join('');
  
  if (userProjects.length === 0) {
    container.innerHTML = `
      <div class="p-8 text-center">
        <div class="inline-flex items-center justify-center w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full mb-4">
          <svg class="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"></path>
          </svg>
        </div>
        <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-2">No Projects Assigned</h3>
        <p class="text-sm text-gray-600 dark:text-gray-400 mb-4">You need to be assigned to a project before you can clock in.</p>
        <button onclick="navigateTo('projects')" 
                class="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
          View Available Projects
        </button>
      </div>
    `;
    return;
  }
  
  container.innerHTML = `
    <div class="p-6">
      <div class="text-center mb-6">
        <div class="inline-flex items-center justify-center w-20 h-20 bg-blue-100 dark:bg-blue-900/30 rounded-full mb-4">
          <svg class="w-10 h-10 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
          </svg>
        </div>
        <h3 class="text-lg font-semibold text-gray-900 dark:text-white">Ready to Start?</h3>
        <p class="text-sm text-gray-600 dark:text-gray-400 mt-1">Select a project and clock in to begin tracking time</p>
      </div>
      
      <form id="clockInForm" onsubmit="handleClockIn(event)" class="space-y-4">
        <div>
          <label for="clockInProject" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Select Project <span class="text-red-500">*</span>
          </label>
          <select id="clockInProject" 
                  required
                  class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white">
            <option value="">Choose a project...</option>
            ${projectOptions}
          </select>
        </div>
        
        <div>
          <label for="clockInNotes" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Notes (Optional)
          </label>
          <textarea id="clockInNotes" 
                    rows="3" 
                    class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                    placeholder="Add any initial notes about this work session..."></textarea>
        </div>
        
        <button type="submit" 
                class="w-full px-6 py-3 bg-green-600 text-white rounded-lg text-base font-medium hover:bg-green-700 transition-colors">
          <span class="inline-flex items-center justify-center">
            <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"></path>
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
            Clock In
          </span>
        </button>
      </form>
    </div>
  `;
}

// Handle Clock In
function handleClockIn(e) {
  e.preventDefault();
  
  var projectId = document.getElementById('clockInProject').value;
  var notes = document.getElementById('clockInNotes').value.trim();
  var user = getCurrentUser();
  
  if (!projectId) {
    showToast('Please select a project', 'error');
    return;
  }
  
  // Create active timer
  activeTimer = {
    userId: user.id,
    projectId: projectId,
    startTime: new Date().toISOString(),
    notes: notes
  };
  
  // Save to localStorage
  localStorage.setItem(STORAGE_KEYS.ACTIVE_TIMER, JSON.stringify(activeTimer));
  
  // Create shift record
  var shift = {
    id: generateId('shift'),
    userId: user.id,
    projectId: projectId,
    startISO: activeTimer.startTime,
    endISO: '',
    breakMinutes: 0,
    notes: notes,
    status: 'in-progress'
  };
  
  // Add to appData
  if (!appData.shifts) appData.shifts = [];
  appData.shifts.push(shift);
  localStorage.setItem(STORAGE_KEYS.APP_DATA, JSON.stringify(appData));
  
  // Sync to Google Sheets
  if (USE_GOOGLE_SHEETS && GOOGLE_SHEETS_URL) {
    callGoogleAPI('addShift', {
      payload: JSON.stringify(shift)
    }).catch(function(error) {
      console.error('Failed to sync shift to Google Sheets:', error);
    });
  }
  
  showToast('Clocked in successfully!', 'success');
  renderClockInOutCard();
}

// Handle Clock Out
function handleClockOut() {
  if (!activeTimer) {
    showToast('No active timer found', 'error');
    return;
  }
  
  var notes = document.getElementById('clockOutNotes').value.trim();
  var endTime = new Date().toISOString();
  var startTime = new Date(activeTimer.startTime);
  var endTimeObj = new Date(endTime);
  
  // Calculate hours worked
  var durationMs = endTimeObj - startTime;
  var hours = (durationMs / (1000 * 60 * 60)).toFixed(2);
  
  if (hours < 0.01) {
    showToast('Session too short. Must be at least 1 minute.', 'error');
    return;
  }
  
  var user = getCurrentUser();
  
  // Get user's wage rate
  var wageRate = getUserWageRate(user.id);
  
  // Create time entry
  var timeEntry = {
    id: generateId('time'),
    userId: user.id,
    projectId: activeTimer.projectId,
    date: startTime.toISOString().split('T')[0],
    hours: parseFloat(hours),
    wageRate: wageRate,
    notes: notes || activeTimer.notes || '',
    status: 'pending',
    createdAt: new Date().toISOString(),
    clockIn: activeTimer.startTime,
    clockOut: endTime,
    approvedBy: '',
    approvedAt: '',
    rejectedBy: '',
    rejectedAt: '',
    rejectionReason: '',
    loggedBy: user.id,
    loggedAt: new Date().toISOString()
  };
  
  // Add to appData
  if (!appData.timeEntries) appData.timeEntries = [];
  appData.timeEntries.push(timeEntry);
  localStorage.setItem(STORAGE_KEYS.APP_DATA, JSON.stringify(appData));
  
  // Update shift status
  if (appData.shifts) {
    var shift = appData.shifts.find(function(s) {
      return s.userId === user.id && 
             s.projectId === activeTimer.projectId && 
             s.startISO === activeTimer.startTime &&
             s.status === 'in-progress';
    });
    
    if (shift) {
      shift.endISO = endTime;
      shift.status = 'completed';
      shift.notes = notes || shift.notes;
      localStorage.setItem(STORAGE_KEYS.APP_DATA, JSON.stringify(appData));
      
      // Sync shift update
      if (USE_GOOGLE_SHEETS && GOOGLE_SHEETS_URL) {
        callGoogleAPI('updateShift', {
          payload: JSON.stringify(shift)
        }).catch(function(error) {
          console.error('Failed to sync shift update:', error);
        });
      }
    }
  }
  
  // Sync to Google Sheets
  if (USE_GOOGLE_SHEETS && GOOGLE_SHEETS_URL) {
    callGoogleAPI('addTimeEntry', {
      payload: JSON.stringify(timeEntry)
    }).catch(function(error) {
      console.error('Failed to sync time entry to Google Sheets:', error);
    });
  }
  
  // Clear active timer
  activeTimer = null;
  localStorage.removeItem(STORAGE_KEYS.ACTIVE_TIMER);
  
  showToast('Clocked out! ' + hours + ' hours logged.', 'success');
  renderClockInOutCard();
  renderRecentTimeEntries();
}

// Load Active Timer
function loadActiveTimer() {
  var savedTimer = localStorage.getItem(STORAGE_KEYS.ACTIVE_TIMER);
  if (savedTimer) {
    try {
      activeTimer = JSON.parse(savedTimer);
    } catch (e) {
      console.error('Error loading active timer:', e);
      activeTimer = null;
      localStorage.removeItem(STORAGE_KEYS.ACTIVE_TIMER);
    }
  }
}

// Start Timer Display
function startTimerDisplay() {
  // Clear existing interval
  if (timerInterval) {
    clearInterval(timerInterval);
  }
  
  // Update timer every second
  timerInterval = setInterval(updateTimerDisplay, 1000);
  updateTimerDisplay();
}

// Update Timer Display
function updateTimerDisplay() {
  var display = document.getElementById('timerDisplay');
  if (!display || !activeTimer) {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    return;
  }
  
  var startTime = new Date(activeTimer.startTime);
  var now = new Date();
  var elapsed = now - startTime;
  
  var hours = Math.floor(elapsed / (1000 * 60 * 60));
  var minutes = Math.floor((elapsed % (1000 * 60 * 60)) / (1000 * 60));
  var seconds = Math.floor((elapsed % (1000 * 60)) / 1000);
  
  display.textContent = 
    String(hours).padStart(2, '0') + ':' +
    String(minutes).padStart(2, '0') + ':' +
    String(seconds).padStart(2, '0');
}

// Stop Timer
function stopTimer() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  activeTimer = null;
  localStorage.removeItem(STORAGE_KEYS.ACTIVE_TIMER);
}

// Render Recent Time Entries
function renderRecentTimeEntries() {
  var container = document.getElementById('recentTimeEntries');
  if (!container) return;
  
  var user = getCurrentUser();
  if (!user) return;
  
  // Get user's time entries (last 10)
  var userEntries = appData.timeEntries
    .filter(function(e) { return String(e.userId) === String(user.id); })
    .sort(function(a, b) { return new Date(b.createdAt) - new Date(a.createdAt); })
    .slice(0, 10);
  
  if (userEntries.length === 0) {
    container.innerHTML = `
      <div class="text-center py-8">
        <svg class="w-12 h-12 text-gray-400 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
        </svg>
        <p class="text-gray-600 dark:text-gray-400">No time entries yet</p>
        <p class="text-sm text-gray-500 dark:text-gray-500 mt-1">Clock in to start tracking your hours</p>
      </div>
    `;
    return;
  }
  
  var entriesHTML = userEntries.map(function(entry) {
    var project = getProjectById(entry.projectId);
    var projectName = project ? project.name : 'Unknown Project';
    var statusInfo = getTimeEntryStatusInfo(entry.status);
    var typeInfo = project ? getProjectTypeInfo(project.type) : { icon: '📋' };
    
    return `
      <div class="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 last:border-b-0 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
        <div class="flex items-start space-x-3 flex-1 min-w-0">
          <div class="flex-shrink-0 mt-1">
            <span class="text-2xl">${typeInfo.icon}</span>
          </div>
          <div class="flex-1 min-w-0">
            <p class="text-sm font-medium text-gray-900 dark:text-white truncate">
              ${sanitizeHTML(projectName)}
            </p>
            <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">
              ${formatDate(entry.date)} • ${entry.hours} hours
            </p>
            ${entry.notes ? `
              <p class="text-xs text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">
                ${sanitizeHTML(entry.notes)}
              </p>
            ` : ''}
          </div>
        </div>
        <div class="flex-shrink-0 ml-4">
          <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusInfo.color}">
            ${statusInfo.icon} ${statusInfo.label}
          </span>
        </div>
      </div>
    `;
  }).join('');
  
  container.innerHTML = entriesHTML;
}

// Get User Projects
function getUserProjects(userId) {
  if (!appData || !appData.projects || !appData.projectAssignments) {
    return [];
  }
  
  // Get user's assigned project IDs
  var assignedProjectIds = appData.projectAssignments
    .filter(function(a) { return String(a.userId) === String(userId); })
    .map(function(a) { return a.projectId; });
  
  // Get active projects user is assigned to
  return appData.projects.filter(function(p) {
    return assignedProjectIds.includes(p.id) && 
           p.status !== 'completed' && 
           p.status !== 'cancelled';
  });
}

// Get Project By ID
function getProjectById(projectId) {
  if (!appData || !appData.projects) return null;
  return appData.projects.find(function(p) { 
    return String(p.id) === String(projectId); 
  });
}

// Get User Wage Rate
function getUserWageRate(userId) {
  if (!appData || !appData.wageRates) return 0;
  
  var userRates = appData.wageRates.filter(function(r) { 
    return String(r.userId) === String(userId); 
  });
  
  if (userRates.length === 0) return 0;
  
  // Sort by effective date and get the most recent
  userRates.sort(function(a, b) {
    return new Date(b.effectiveISO) - new Date(a.effectiveISO);
  });
  
  return parseFloat(userRates[0].rate) || 0;
}

// ================== GLOBAL EXPORTS ==================
window.initHoursPage = initHoursPage;
window.renderHoursPage = renderHoursPage;
window.renderClockInOutCard = renderClockInOutCard;
window.handleClockIn = handleClockIn;
window.handleClockOut = handleClockOut;
window.loadActiveTimer = loadActiveTimer;
window.startTimerDisplay = startTimerDisplay;
window.updateTimerDisplay = updateTimerDisplay;
window.stopTimer = stopTimer;
window.renderRecentTimeEntries = renderRecentTimeEntries;
window.getUserProjects = getUserProjects;
window.getProjectById = getProjectById;
window.getUserWageRate = getUserWageRate;

console.log('Hours module loaded');