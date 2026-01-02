// ================== DASHBOARD ==================

function renderDashboard(content) {
  // Safety check for appData
  if (!appData || !appData.users || !appData.projects || !appData.timeEntries) {
    content.innerHTML = '<div class="glass-card rounded-xl p-8 text-center"><p class="text-gray-500">Loading dashboard...</p></div>';
    return;
  }
  
  var html = '<div class="mb-6">';
  html += '<h2 class="text-2xl font-bold text-gray-800 dark:text-white">Dashboard</h2>';
  html += '<p class="text-gray-600 dark:text-gray-400">Welcome back, ' + currentUser.name + '!</p>';
  html += '</div>';
  
  // Stats Cards
  html += '<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">';
  
  if (currentUser.role === 'employee') {
    // Employee Stats
    var myEntries = appData.timeEntries.filter(function(e) { return e.userId === currentUser.id; });
    var pendingHours = myEntries.filter(function(e) { return e.status === 'pending'; }).reduce(function(sum, e) { return sum + e.hours; }, 0);
    var approvedHours = myEntries.filter(function(e) { return e.status === 'approved'; }).reduce(function(sum, e) { return sum + e.hours; }, 0);
    var myProjects = appData.projectAssignments ? appData.projectAssignments.filter(function(a) { return a.userId === currentUser.id; }).length : 0;
    var openShift = getOpenShift();
    
    html += '<div class="glass-card rounded-xl p-6 border-l-4 border-blue-500"><p class="text-sm text-gray-500 mb-2">Pending Hours</p><p class="text-3xl font-bold text-gray-800 dark:text-white">' + pendingHours.toFixed(1) + '</p></div>';
    html += '<div class="glass-card rounded-xl p-6 border-l-4 border-green-500"><p class="text-sm text-gray-500 mb-2">Approved Hours</p><p class="text-3xl font-bold text-gray-800 dark:text-white">' + approvedHours.toFixed(1) + '</p></div>';
    html += '<div class="glass-card rounded-xl p-6 border-l-4 border-purple-500"><p class="text-sm text-gray-500 mb-2">Active Projects</p><p class="text-3xl font-bold text-gray-800 dark:text-white">' + myProjects + '</p></div>';
    html += '<div class="glass-card rounded-xl p-6 border-l-4 border-' + (openShift ? 'orange' : 'gray') + '-500"><p class="text-sm text-gray-500 mb-2">Shift Status</p><p class="text-xl font-bold text-gray-800 dark:text-white">' + (openShift ? '🟢 Clocked In' : '⚪ Not Working') + '</p></div>';
    
  } else {
    // Manager/Admin Stats
    var isAdmin = currentUser.role === 'admin';
    var entries = isAdmin ? appData.timeEntries : appData.timeEntries.filter(function(e) {
      var user = appData.users.find(function(u) { return u.id === e.userId; });
      return user && user.region === currentUser.region;
    });
    
    var pending = entries.filter(function(e) { return e.status === 'pending'; }).length;
    var totalProjects = isAdmin ? appData.projects.length : appData.projects.filter(function(p) { return p.region === currentUser.region; }).length;
    var activeProjects = isAdmin ? appData.projects.filter(function(p) { return p.status === 'in-progress'; }).length : appData.projects.filter(function(p) { return p.region === currentUser.region && p.status === 'in-progress'; }).length;
    var totalUsers = isAdmin ? appData.users.length : appData.users.filter(function(u) { return u.region === currentUser.region; }).length;
    
    html += '<div class="glass-card rounded-xl p-6 border-l-4 border-orange-500"><p class="text-sm text-gray-500 mb-2">Pending Approvals</p><p class="text-3xl font-bold text-gray-800 dark:text-white">' + pending + '</p></div>';
    html += '<div class="glass-card rounded-xl p-6 border-l-4 border-blue-500"><p class="text-sm text-gray-500 mb-2">Total Projects</p><p class="text-3xl font-bold text-gray-800 dark:text-white">' + totalProjects + '</p></div>';
    html += '<div class="glass-card rounded-xl p-6 border-l-4 border-green-500"><p class="text-sm text-gray-500 mb-2">Active Projects</p><p class="text-3xl font-bold text-gray-800 dark:text-white">' + activeProjects + '</p></div>';
    html += '<div class="glass-card rounded-xl p-6 border-l-4 border-purple-500"><p class="text-sm text-gray-500 mb-2">Total ' + (isAdmin ? 'Users' : 'Team Members') + '</p><p class="text-3xl font-bold text-gray-800 dark:text-white">' + totalUsers + '</p></div>';
  }
  
  html += '</div>';
  
  // Quick Actions
  html += '<div class="glass-card rounded-xl p-6 shadow-lg mb-6">';
  html += '<h3 class="font-semibold text-gray-800 dark:text-white mb-4">Quick Actions</h3>';
  html += '<div class="grid grid-cols-2 md:grid-cols-4 gap-3">';
  
  if (currentUser.role === 'employee') {
    var openShift = getOpenShift();
    if (openShift) {
      html += '<button onclick="showClockOutModal()" class="px-4 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 transition text-sm font-medium">⏱️ Clock Out</button>';
    } else {
      html += '<button onclick="showClockInModal()" class="px-4 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition text-sm font-medium">⏱️ Clock In</button>';
    }
    html += '<button onclick="navigateTo(\'my-hours\')" class="px-4 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition text-sm font-medium">📋 My Hours</button>';
    html += '<button onclick="navigateTo(\'my-projects\')" class="px-4 py-3 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition text-sm font-medium">📁 Projects</button>';
    html += '<button onclick="navigateTo(\'settings\')" class="px-4 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition text-sm font-medium">⚙️ Settings</button>';
  } else {
    html += '<button onclick="navigateTo(\'approve-hours\')" class="px-4 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition text-sm font-medium">✅ Approve Hours</button>';
    html += '<button onclick="navigateTo(\'log-hours\')" class="px-4 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition text-sm font-medium">➕ Log Hours</button>';
    html += '<button onclick="navigateTo(\'' + (currentUser.role === 'admin' ? 'all-projects' : 'manage-projects') + '\')" class="px-4 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition text-sm font-medium">📁 Projects</button>';
    html += '<button onclick="navigateTo(\'export-data\')" class="px-4 py-3 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition text-sm font-medium">💾 Export</button>';
  }
  
  html += '</div></div>';
  
  // Recent Activity
  html += '<div class="glass-card rounded-xl p-6 shadow-lg">';
  html += '<h3 class="font-semibold text-gray-800 dark:text-white mb-4">Recent Activity</h3>';
  html += '<p class="text-center text-gray-500 py-8">Activity feed coming soon...</p>';
  html += '</div>';
  
  content.innerHTML = html;
}

window.renderDashboard = renderDashboard;