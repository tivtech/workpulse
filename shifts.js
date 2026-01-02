// ================== SHIFT MANAGEMENT ==================

function getOpenShift() {
  if (!appData || !appData.shifts) return null;
  
  var openShift = appData.shifts.find(function(s) {
    return s.userId === currentUser.id && s.status === 'open';
  });
  
  return openShift || null;
}

function clockIn(projectId, notes) {
  var openShift = getOpenShift();
  if (openShift) {
    showToast('You are already clocked in!', 'warning');
    return;
  }
  
  var shift = {
    id: Date.now(),
    userId: currentUser.id,
    projectId: projectId,
    startISO: new Date().toISOString(),
    endISO: null,
    breakMinutes: 0,
    notes: notes || '',
    status: 'open'
  };
  
  if (!appData.shifts) appData.shifts = [];
  appData.shifts.push(shift);
  saveData(appData);
  
  if (USE_GOOGLE_SHEETS && GOOGLE_SHEETS_URL && GOOGLE_SHEETS_URL !== 'YOUR_GOOGLE_SHEETS_WEB_APP_URL_HERE') {
    callGoogleAPI('addShift', { payload: JSON.stringify(shift) })
      .catch(function(err) { console.warn('Failed to sync shift:', err); });
  }
  
  showToast('Clocked in successfully!', 'success');
  startShiftTicker();
}

function clockOut(breakMinutes, notes) {
  var openShift = getOpenShift();
  if (!openShift) {
    showToast('No open shift found', 'error');
    return;
  }
  
  var endTime = new Date();
  var startTime = new Date(openShift.startISO);
  var breaks = parseInt(breakMinutes) || 0;
  var totalMs = endTime - startTime;
  var workMs = totalMs - (breaks * 60000);
  var hours = workMs / 3600000;
  
  if (hours < 0) hours = 0;
  
  openShift.endISO = endTime.toISOString();
  openShift.breakMinutes = breaks;
  openShift.status = 'closed';
  if (notes) {
    openShift.notes = openShift.notes ? openShift.notes + ' | ' + notes : notes;
  }
  
  saveData(appData);
  
  if (USE_GOOGLE_SHEETS && GOOGLE_SHEETS_URL && GOOGLE_SHEETS_URL !== 'YOUR_GOOGLE_SHEETS_WEB_APP_URL_HERE') {
    callGoogleAPI('updateShift', { payload: JSON.stringify(openShift) })
      .catch(function(err) { console.warn('Failed to sync shift:', err); });
  }
  
  // Create time entry from shift
  if (hours > 0 && openShift.projectId) {
    var wageRate = getCurrentWageRate(currentUser.id);
    var timeEntry = {
      id: Date.now(),
      userId: currentUser.id,
      projectId: openShift.projectId,
      date: startTime.toISOString().split('T')[0],
      hours: parseFloat(hours.toFixed(2)),
      wageRate: wageRate || 0,
      notes: openShift.notes || 'Shift work',
      status: 'pending'
    };
    
    if (!appData.timeEntries) appData.timeEntries = [];
    appData.timeEntries.push(timeEntry);
    saveData(appData);
    
    if (USE_GOOGLE_SHEETS && GOOGLE_SHEETS_URL && GOOGLE_SHEETS_URL !== 'YOUR_GOOGLE_SHEETS_WEB_APP_URL_HERE') {
      callGoogleAPI('addTimeEntry', { payload: JSON.stringify(timeEntry) })
        .catch(function(err) { console.warn('Failed to sync time entry:', err); });
    }
  }
  
  showToast('Clocked out! ' + hours.toFixed(2) + ' hours recorded.', 'success');
  stopShiftTicker();
}

function startShiftTicker() {
  var openShift = getOpenShift();
  if (!openShift) return;
  
  var banner = document.getElementById('shiftBanner');
  var timer = document.getElementById('shiftTimer');
  var meta = document.getElementById('shiftMeta');
  
  if (banner) banner.classList.remove('hidden');
  
  if (meta && appData && appData.projects) {
    var proj = openShift.projectId ? appData.projects.find(function(p) { return p.id === openShift.projectId; }) : null;
    meta.textContent = (proj ? proj.name : 'No project') + ' • Started ' + new Date(openShift.startISO).toLocaleTimeString();
  }
  
  if (window.shiftTickerInterval) {
    clearInterval(window.shiftTickerInterval);
  }
  
  function updateTimer() {
    var shift = getOpenShift();
    if (!shift) {
      stopShiftTicker();
      return;
    }
    
    var elapsed = Date.now() - new Date(shift.startISO).getTime();
    var hours = Math.floor(elapsed / 3600000);
    var minutes = Math.floor((elapsed % 3600000) / 60000);
    var seconds = Math.floor((elapsed % 60000) / 1000);
    
    if (timer) {
      timer.textContent = pad(hours) + ':' + pad(minutes) + ':' + pad(seconds);
    }
  }
  
  updateTimer(); // Update immediately
  window.shiftTickerInterval = setInterval(updateTimer, 1000);
}

function stopShiftTicker() {
  if (window.shiftTickerInterval) {
    clearInterval(window.shiftTickerInterval);
    window.shiftTickerInterval = null;
  }
  
  var banner = document.getElementById('shiftBanner');
  if (banner) banner.classList.add('hidden');
}

function showClockInModal() {
  if (!appData || !appData.projectAssignments) {
    showToast('Data not loaded yet', 'error');
    return;
  }
  
  // Get employee's assigned projects
  var myAssignments = appData.projectAssignments.filter(function(a) { 
    return a.userId === currentUser.id; 
  });
  
  var modal = document.createElement('div');
  modal.id = 'clockInModal';
  modal.className = 'fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4';
  
  var projectOptions = '<option value="">No project (general)</option>';
  
  // Show all assigned projects that are not completed
  myAssignments.forEach(function(a) {
    var proj = appData.projects.find(function(p) { return p.id === a.projectId; });
    if (proj && proj.status !== 'completed') {
      var typeInfo = getProjectTypeInfo(proj.type);
      projectOptions += '<option value="' + proj.id + '">' + typeInfo.icon + ' ' + proj.name + '</option>';
    }
  });
  
  modal.innerHTML = '<div class="glass-card rounded-xl p-6 w-full max-w-md">' +
    '<h3 class="text-xl font-bold text-gray-800 dark:text-white mb-4">⏱️ Clock In</h3>' +
    '<form id="quickClockInForm" class="space-y-4">' +
    '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Project</label>' +
    '<select id="quickClockInProject" class="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white">' + projectOptions + '</select></div>' +
    '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Notes</label>' +
    '<textarea id="quickClockInNote" rows="2" placeholder="What are you working on?" class="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white"></textarea></div>' +
    '<div class="flex gap-3">' +
    '<button type="button" onclick="closeModal(\'clockInModal\')" class="flex-1 py-3 border border-gray-300 dark:border-slate-600 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-800 transition">Cancel</button>' +
    '<button type="submit" class="flex-1 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition">Clock In</button>' +
    '</div></form></div>';
  
  document.body.appendChild(modal);
  
  document.getElementById('quickClockInForm').addEventListener('submit', function(e) {
    e.preventDefault();
    var projectId = document.getElementById('quickClockInProject').value;
    var notes = document.getElementById('quickClockInNote').value;
    clockIn(projectId ? parseInt(projectId) : null, notes);
    closeModal('clockInModal');
    renderPage(currentPage);
  });
}

function showClockOutModal() {
  var openShift = getOpenShift();
  if (!openShift) {
    showToast('No open shift found', 'error');
    return;
  }
  
  var modal = document.createElement('div');
  modal.id = 'clockOutModal';
  modal.className = 'fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4';
  
  var proj = openShift.projectId && appData && appData.projects ? appData.projects.find(function(p) { return p.id === openShift.projectId; }) : null;
  var elapsed = Date.now() - new Date(openShift.startISO).getTime();
  var hours = Math.floor(elapsed / 3600000);
  var minutes = Math.floor((elapsed % 3600000) / 60000);
  
  modal.innerHTML = '<div class="glass-card rounded-xl p-6 w-full max-w-md">' +
    '<h3 class="text-xl font-bold text-gray-800 dark:text-white mb-4">⏱️ Clock Out</h3>' +
    '<div class="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4 mb-4">' +
    '<p class="text-sm text-green-700 dark:text-green-300 mb-2">Currently Working</p>' +
    '<p class="font-medium text-gray-800 dark:text-white">' + (proj ? proj.name : 'No project') + '</p>' +
    '<p class="text-2xl font-mono font-bold text-green-600 dark:text-green-400 mt-2">' + pad(hours) + ':' + pad(minutes) + '</p>' +
    '</div>' +
    '<form id="quickClockOutForm" class="space-y-4">' +
    '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Break Time (minutes)</label>' +
    '<input type="number" id="quickBreakMinutes" min="0" value="0" class="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white"></div>' +
    '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Notes</label>' +
    '<textarea id="quickClockOutNote" rows="2" placeholder="Work summary..." class="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white"></textarea></div>' +
    '<div class="flex gap-3">' +
    '<button type="button" onclick="closeModal(\'clockOutModal\')" class="flex-1 py-3 border border-gray-300 dark:border-slate-600 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-800 transition">Cancel</button>' +
    '<button type="submit" class="flex-1 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 transition">Clock Out</button>' +
    '</div></form></div>';
  
  document.body.appendChild(modal);
  
  document.getElementById('quickClockOutForm').addEventListener('submit', function(e) {
    e.preventDefault();
    var breakMinutes = document.getElementById('quickBreakMinutes').value;
    var notes = document.getElementById('quickClockOutNote').value;
    clockOut(breakMinutes, notes);
    closeModal('clockOutModal');
    renderPage(currentPage);
  });
}

// ================== MY SHIFTS PAGE (EMPLOYEE) ==================

function renderMyShifts(content) {
  if (currentUser.role !== 'employee') {
    content.innerHTML = '<div class="glass-card rounded-xl p-8 text-center"><p class="text-red-500 text-lg">⛔ This page is for employees only.</p></div>';
    return;
  }
  
  if (!appData || !appData.shifts) {
    content.innerHTML = '<div class="glass-card rounded-xl p-8 text-center"><p class="text-gray-500">Loading shifts...</p></div>';
    return;
  }
  
  var myShifts = appData.shifts.filter(function(s) { return s.userId === currentUser.id; });
  var openShift = getOpenShift();
  var closedShifts = myShifts.filter(function(s) { return s.status === 'closed'; }).sort(function(a, b) { return new Date(b.startISO) - new Date(a.startISO); });
  
  var html = '<div class="max-w-6xl mx-auto">';
  html += '<div class="flex justify-between items-center mb-6">';
  html += '<div><h2 class="text-2xl font-bold text-gray-800 dark:text-white">My Shifts</h2>';
  html += '<p class="text-gray-600 dark:text-gray-400">View your shift history and statistics</p></div>';
  
  if (!openShift) {
    html += '<button onclick="showClockInModal()" class="px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition font-medium shadow-lg">⏱️ Clock In</button>';
  }
  html += '</div>';
  
  // Current Shift Banner (if clocked in)
  if (openShift) {
    var elapsed = Date.now() - new Date(openShift.startISO).getTime();
    var hours = Math.floor(elapsed / 3600000);
    var minutes = Math.floor((elapsed % 3600000) / 60000);
    var project = openShift.projectId ? appData.projects.find(function(p) { return p.id === openShift.projectId; }) : null;
    
    html += '<div class="glass-card rounded-xl p-6 shadow-lg mb-6 bg-green-50 dark:bg-green-900/20 border-2 border-green-500">';
    html += '<div class="flex items-center justify-between flex-wrap gap-4">';
    html += '<div class="flex items-center gap-4">';
    html += '<div class="text-4xl">🟢</div>';
    html += '<div><h3 class="text-xl font-bold text-gray-800 dark:text-white">Currently Clocked In</h3>';
    html += '<p class="text-gray-600 dark:text-gray-400">' + (project ? project.name : 'No project selected') + '</p>';
    html += '<p class="text-sm text-gray-500 mt-1">Started at ' + new Date(openShift.startISO).toLocaleTimeString() + '</p></div></div>';
    html += '<div class="text-right"><div id="currentShiftTimer" class="text-4xl font-mono font-bold text-green-600 dark:text-green-400 mb-2">' + pad(hours) + ':' + pad(minutes) + ':00</div>';
    html += '<button onclick="showClockOutModal()" class="px-6 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 transition font-medium shadow-lg">Clock Out</button></div>';
    html += '</div></div>';
    
    // Start live timer
    setTimeout(function() {
      var timer = document.getElementById('currentShiftTimer');
      if (timer) {
        setInterval(function() {
          var shift = getOpenShift();
          if (!shift) return;
          var e = Date.now() - new Date(shift.startISO).getTime();
          var h = Math.floor(e / 3600000);
          var m = Math.floor((e % 3600000) / 60000);
          var s = Math.floor((e % 60000) / 1000);
          timer.textContent = pad(h) + ':' + pad(m) + ':' + pad(s);
        }, 1000);
      }
    }, 100);
  }
  
  // Statistics Cards
  var totalShifts = closedShifts.length;
  var totalHours = 0;
  var totalBreaks = 0;
  
  closedShifts.forEach(function(shift) {
    var duration = new Date(shift.endISO) - new Date(shift.startISO);
    var workMs = duration - (shift.breakMinutes * 60000);
    totalHours += workMs / 3600000;
    totalBreaks += shift.breakMinutes;
  });
  
  // Last 7 days
  var sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  var recentShifts = closedShifts.filter(function(s) { return new Date(s.startISO) >= sevenDaysAgo; });
  var recentHours = 0;
  recentShifts.forEach(function(shift) {
    var duration = new Date(shift.endISO) - new Date(shift.startISO);
    var workMs = duration - (shift.breakMinutes * 60000);
    recentHours += workMs / 3600000;
  });
  
  html += '<div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">';
  html += '<div class="glass-card rounded-xl p-6 border-l-4 border-blue-500">';
  html += '<p class="text-sm text-gray-500 mb-2">Total Shifts</p>';
  html += '<p class="text-3xl font-bold text-gray-800 dark:text-white">' + totalShifts + '</p>';
  html += '</div>';
  
  html += '<div class="glass-card rounded-xl p-6 border-l-4 border-green-500">';
  html += '<p class="text-sm text-gray-500 mb-2">Total Hours</p>';
  html += '<p class="text-3xl font-bold text-gray-800 dark:text-white">' + totalHours.toFixed(1) + '</p>';
  html += '</div>';
  
  html += '<div class="glass-card rounded-xl p-6 border-l-4 border-purple-500">';
  html += '<p class="text-sm text-gray-500 mb-2">Last 7 Days</p>';
  html += '<p class="text-3xl font-bold text-gray-800 dark:text-white">' + recentHours.toFixed(1) + 'h</p>';
  html += '</div>';
  
  html += '<div class="glass-card rounded-xl p-6 border-l-4 border-orange-500">';
  html += '<p class="text-sm text-gray-500 mb-2">Total Breaks</p>';
  html += '<p class="text-3xl font-bold text-gray-800 dark:text-white">' + totalBreaks + 'm</p>';
  html += '</div>';
  html += '</div>';
  
  // Filter Controls
  html += '<div class="glass-card rounded-xl p-4 shadow-lg mb-6">';
  html += '<div class="flex flex-wrap gap-4 items-center">';
  html += '<div class="flex-1 min-w-[200px]">';
  html += '<input type="text" id="shiftSearchInput" placeholder="Search shifts..." class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white" onkeyup="filterShifts()">';
  html += '</div>';
  html += '<select id="shiftProjectFilter" class="px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white" onchange="filterShifts()">';
  html += '<option value="">All Projects</option>';
  
  // Get unique projects from shifts
  var projectIds = {};
  closedShifts.forEach(function(shift) {
    if (shift.projectId && !projectIds[shift.projectId]) {
      projectIds[shift.projectId] = true;
      var proj = appData.projects.find(function(p) { return p.id === shift.projectId; });
      if (proj) {
        html += '<option value="' + proj.id + '">' + proj.name + '</option>';
      }
    }
  });
  
  html += '</select>';
  html += '<select id="shiftDateFilter" class="px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white" onchange="filterShifts()">';
  html += '<option value="all">All Time</option>';
  html += '<option value="today">Today</option>';
  html += '<option value="week">This Week</option>';
  html += '<option value="month">This Month</option>';
  html += '</select>';
  html += '</div></div>';
  
  // Shifts List
  html += '<div class="glass-card rounded-xl p-6 shadow-lg">';
  html += '<h3 class="font-semibold text-gray-800 dark:text-white mb-4">Shift History</h3>';
  
  if (closedShifts.length === 0) {
    html += '<div class="text-center py-12">';
    html += '<div class="text-6xl mb-4">📋</div>';
    html += '<p class="text-gray-500 text-lg mb-2">No shifts recorded yet</p>';
    html += '<p class="text-gray-400 text-sm">Clock in to start tracking your shifts</p>';
    html += '</div>';
  } else {
    html += '<div id="shiftsList" class="space-y-3">';
    
    closedShifts.forEach(function(shift) {
      var project = shift.projectId ? appData.projects.find(function(p) { return p.id === shift.projectId; }) : null;
      var duration = new Date(shift.endISO) - new Date(shift.startISO);
      var workMs = duration - (shift.breakMinutes * 60000);
      var shiftHours = Math.floor(workMs / 3600000);
      var shiftMins = Math.floor((workMs % 3600000) / 60000);
      var startDate = new Date(shift.startISO);
      var endDate = new Date(shift.endISO);
      
      html += '<div class="shift-item p-4 bg-gray-50 dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 hover:shadow-md transition" data-project-id="' + (shift.projectId || '') + '" data-date="' + startDate.toISOString() + '">';
      html += '<div class="flex justify-between items-start flex-wrap gap-4">';
      
      // Left side - Project and date info
      html += '<div class="flex-1 min-w-[200px]">';
      html += '<div class="flex items-center gap-2 mb-2">';
      if (project) {
        var typeInfo = getProjectTypeInfo(project.type);
        html += '<span class="text-lg">' + typeInfo.icon + '</span>';
        html += '<h4 class="font-semibold text-gray-800 dark:text-white">' + project.name + '</h4>';
      } else {
        html += '<span class="text-lg">📋</span>';
        html += '<h4 class="font-semibold text-gray-500 dark:text-gray-400">No Project</h4>';
      }
      html += '</div>';
      
      html += '<div class="text-sm text-gray-600 dark:text-gray-400 space-y-1">';
      html += '<p>📅 ' + startDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }) + '</p>';
      html += '<p>🕐 ' + startDate.toLocaleTimeString() + ' → ' + endDate.toLocaleTimeString() + '</p>';
      if (shift.breakMinutes > 0) {
        html += '<p>☕ Break: ' + shift.breakMinutes + ' minutes</p>';
      }
      if (shift.notes) {
        html += '<p class="text-gray-500 dark:text-gray-500 mt-2 italic">"' + shift.notes + '"</p>';
      }
      html += '</div>';
      html += '</div>';
      
      // Right side - Duration
      html += '<div class="text-right">';
      html += '<div class="text-3xl font-bold text-gray-800 dark:text-white mb-1">' + shiftHours + 'h ' + shiftMins + 'm</div>';
      html += '<p class="text-xs text-gray-500">Work Time</p>';
      html += '<button onclick="showShiftDetails(' + shift.id + ')" class="mt-2 text-sm text-blue-500 hover:text-blue-600 dark:text-blue-400 dark:hover:text-blue-300">View Details</button>';
      html += '</div>';
      
      html += '</div></div>';
    });
    
    html += '</div>';
  }
  
  html += '</div></div>';
  
  content.innerHTML = html;
}

function filterShifts() {
  var searchTerm = document.getElementById('shiftSearchInput').value.toLowerCase();
  var projectFilter = document.getElementById('shiftProjectFilter').value;
  var dateFilter = document.getElementById('shiftDateFilter').value;
  
  var today = new Date();
  today.setHours(0, 0, 0, 0);
  
  var weekStart = new Date(today);
  weekStart.setDate(today.getDate() - today.getDay());
  
  var monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
  
  var shiftItems = document.querySelectorAll('.shift-item');
  
  shiftItems.forEach(function(item) {
    var projectId = item.getAttribute('data-project-id');
    var shiftDate = new Date(item.getAttribute('data-date'));
    shiftDate.setHours(0, 0, 0, 0);
    
    var textContent = item.textContent.toLowerCase();
    var matchesSearch = searchTerm === '' || textContent.includes(searchTerm);
    var matchesProject = projectFilter === '' || projectId === projectFilter;
    
    var matchesDate = true;
    if (dateFilter === 'today') {
      matchesDate = shiftDate.getTime() === today.getTime();
    } else if (dateFilter === 'week') {
      matchesDate = shiftDate >= weekStart;
    } else if (dateFilter === 'month') {
      matchesDate = shiftDate >= monthStart;
    }
    
    if (matchesSearch && matchesProject && matchesDate) {
      item.style.display = '';
    } else {
      item.style.display = 'none';
    }
  });
}

function showShiftDetails(shiftId) {
  var shift = appData.shifts.find(function(s) { return s.id === shiftId; });
  if (!shift) {
    showToast('Shift not found', 'error');
    return;
  }
  
  var project = shift.projectId ? appData.projects.find(function(p) { return p.id === shift.projectId; }) : null;
  var duration = new Date(shift.endISO) - new Date(shift.startISO);
  var totalHours = duration / 3600000;
  var workMs = duration - (shift.breakMinutes * 60000);
  var workHours = workMs / 3600000;
  
  var modal = document.createElement('div');
  modal.id = 'shiftDetailsModal';
  modal.className = 'fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4';
  
  var html = '<div class="glass-card rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">';
  html += '<div class="flex justify-between items-start mb-6">';
  html += '<h3 class="text-2xl font-bold text-gray-800 dark:text-white">Shift Details</h3>';
  html += '<button onclick="closeModal(\'shiftDetailsModal\')" class="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 text-2xl">&times;</button>';
  html += '</div>';
  
  // Project Info
  html += '<div class="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-6">';
  if (project) {
    var typeInfo = getProjectTypeInfo(project.type);
    html += '<div class="flex items-center gap-3 mb-2">';
    html += '<span class="text-3xl">' + typeInfo.icon + '</span>';
    html += '<div><p class="text-sm text-blue-700 dark:text-blue-300">Project</p>';
    html += '<p class="font-semibold text-gray-800 dark:text-white text-lg">' + project.name + '</p></div>';
    html += '</div>';
  } else {
    html += '<p class="font-semibold text-gray-500">No Project Assigned</p>';
  }
  html += '</div>';
  
  // Time Details
  html += '<div class="grid grid-cols-2 gap-4 mb-6">';
  
  html += '<div class="bg-gray-50 dark:bg-slate-800 rounded-lg p-4">';
  html += '<p class="text-sm text-gray-500 mb-1">Clock In</p>';
  html += '<p class="font-semibold text-gray-800 dark:text-white">' + new Date(shift.startISO).toLocaleString() + '</p>';
  html += '</div>';
  
  html += '<div class="bg-gray-50 dark:bg-slate-800 rounded-lg p-4">';
  html += '<p class="text-sm text-gray-500 mb-1">Clock Out</p>';
  html += '<p class="font-semibold text-gray-800 dark:text-white">' + new Date(shift.endISO).toLocaleString() + '</p>';
  html += '</div>';
  
  html += '<div class="bg-gray-50 dark:bg-slate-800 rounded-lg p-4">';
  html += '<p class="text-sm text-gray-500 mb-1">Total Time</p>';
  html += '<p class="font-semibold text-gray-800 dark:text-white">' + totalHours.toFixed(2) + ' hours</p>';
  html += '</div>';
  
  html += '<div class="bg-gray-50 dark:bg-slate-800 rounded-lg p-4">';
  html += '<p class="text-sm text-gray-500 mb-1">Break Time</p>';
  html += '<p class="font-semibold text-gray-800 dark:text-white">' + shift.breakMinutes + ' minutes</p>';
  html += '</div>';
  
  html += '</div>';
  
  // Work Time (after breaks)
  html += '<div class="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4 mb-6">';
  html += '<p class="text-sm text-green-700 dark:text-green-300 mb-1">Billable Work Time</p>';
  html += '<p class="text-3xl font-bold text-gray-800 dark:text-white">' + workHours.toFixed(2) + ' hours</p>';
  html += '</div>';
  
  // Notes
  if (shift.notes) {
    html += '<div class="bg-gray-50 dark:bg-slate-800 rounded-lg p-4 mb-6">';
    html += '<p class="text-sm text-gray-500 mb-2">Notes</p>';
    html += '<p class="text-gray-800 dark:text-white">' + shift.notes + '</p>';
    html += '</div>';
  }
  
  html += '<div class="flex justify-end">';
  html += '<button onclick="closeModal(\'shiftDetailsModal\')" class="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition">Close</button>';
  html += '</div>';
  
  html += '</div>';
  
  modal.innerHTML = html;
  document.body.appendChild(modal);
}

// ================== GLOBAL EXPORTS ==================
window.getOpenShift = getOpenShift;
window.clockIn = clockIn;
window.clockOut = clockOut;
window.startShiftTicker = startShiftTicker;
window.stopShiftTicker = stopShiftTicker;
window.showClockInModal = showClockInModal;
window.showClockOutModal = showClockOutModal;
window.renderMyShifts = renderMyShifts;
window.filterShifts = filterShifts;
window.showShiftDetails = showShiftDetails;