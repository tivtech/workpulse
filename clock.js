// ================== CLOCK IN/OUT PAGE ==================

function renderClock(content) {
  if (currentUser.role !== 'employee') {
    content.innerHTML = '<div class="glass-card rounded-xl p-8 text-center"><p class="text-red-500 text-lg">⛔ This page is for employees only.</p></div>';
    return;
  }
  
  var openShift = getOpenShift();
  
  var html = '<div class="max-w-2xl mx-auto">';
  html += '<h2 class="text-2xl font-bold text-gray-800 dark:text-white mb-6">Clock In/Out</h2>';
  
  if (openShift) {
    // Currently clocked in
    var elapsed = Date.now() - new Date(openShift.startISO).getTime();
    var hours = Math.floor(elapsed / 3600000);
    var minutes = Math.floor((elapsed % 3600000) / 60000);
    var project = openShift.projectId ? appData.projects.find(function(p) { return p.id === openShift.projectId; }) : null;
    
    html += '<div class="glass-card rounded-xl p-8 shadow-lg mb-6 bg-green-50 dark:bg-green-900/20 border-2 border-green-500">';
    html += '<div class="text-center">';
    html += '<div class="text-6xl mb-4">🟢</div>';
    html += '<h3 class="text-2xl font-bold text-gray-800 dark:text-white mb-2">Currently Clocked In</h3>';
    html += '<p class="text-gray-600 dark:text-gray-400 mb-4">' + (project ? project.name : 'No project selected') + '</p>';
    html += '<div id="clockTimer" class="text-5xl font-mono font-bold text-green-600 dark:text-green-400 mb-6">' + pad(hours) + ':' + pad(minutes) + ':00</div>';
    html += '<p class="text-sm text-gray-500 mb-6">Started at ' + new Date(openShift.startISO).toLocaleTimeString() + '</p>';
    html += '<button onclick="showClockOutModal()" class="px-8 py-4 bg-red-500 text-white text-lg font-semibold rounded-lg hover:bg-red-600 transition shadow-lg">Clock Out</button>';
    html += '</div></div>';
    
    // Start live timer
    setTimeout(function() {
      var timer = document.getElementById('clockTimer');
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
    
  } else {
    // Not clocked in
    html += '<div class="glass-card rounded-xl p-8 shadow-lg mb-6 text-center">';
    html += '<div class="text-6xl mb-4">⚪</div>';
    html += '<h3 class="text-2xl font-bold text-gray-800 dark:text-white mb-2">Not Currently Working</h3>';
    html += '<p class="text-gray-600 dark:text-gray-400 mb-6">Click below to clock in and start tracking your time</p>';
    html += '<button onclick="showClockInModal()" class="px-8 py-4 bg-green-500 text-white text-lg font-semibold rounded-lg hover:bg-green-600 transition shadow-lg">Clock In</button>';
    html += '</div>';
  }
  
  // Recent Shifts
  var myShifts = appData.shifts.filter(function(s) { return s.userId === currentUser.id && s.status === 'closed'; }).sort(function(a, b) { return new Date(b.startISO) - new Date(a.startISO); }).slice(0, 5);
  
  if (myShifts.length > 0) {
    html += '<div class="glass-card rounded-xl p-6 shadow-lg">';
    html += '<h3 class="font-semibold text-gray-800 dark:text-white mb-4">Recent Shifts</h3>';
    html += '<div class="space-y-3">';
    
    myShifts.forEach(function(shift) {
      var project = shift.projectId ? appData.projects.find(function(p) { return p.id === shift.projectId; }) : null;
      var duration = new Date(shift.endISO) - new Date(shift.startISO);
      var shiftHours = Math.floor(duration / 3600000);
      var shiftMins = Math.floor((duration % 3600000) / 60000);
      
      html += '<div class="flex justify-between items-center p-3 bg-gray-50 dark:bg-slate-800 rounded-lg">';
      html += '<div><p class="font-medium text-gray-800 dark:text-white">' + (project ? project.name : 'No project') + '</p>';
      html += '<p class="text-xs text-gray-500">' + new Date(shift.startISO).toLocaleDateString() + ' • ' + new Date(shift.startISO).toLocaleTimeString() + '</p></div>';
      html += '<div class="text-right"><p class="font-semibold text-gray-800 dark:text-white">' + shiftHours + 'h ' + shiftMins + 'm</p>';
      if (shift.breakMinutes > 0) html += '<p class="text-xs text-gray-500">Break: ' + shift.breakMinutes + 'm</p>';
      html += '</div></div>';
    });
    
    html += '</div></div>';
  }
  
  html += '</div>';
  content.innerHTML = html;
}

window.renderClock = renderClock;