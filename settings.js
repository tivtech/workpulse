// ================== SETTINGS & EXPORT ==================

function renderSettings(content) {
  var html = '<div class="max-w-2xl mx-auto">';
  html += '<h2 class="text-2xl font-bold text-gray-800 dark:text-white mb-6">Settings</h2>';
  
  html += '<div class="glass-card rounded-xl p-6 shadow-lg mb-6">';
  html += '<h3 class="font-semibold text-gray-800 dark:text-white mb-4">Appearance</h3>';
  html += '<div class="flex justify-between items-center">';
  html += '<div><p class="font-medium">Dark Mode</p><p class="text-sm text-gray-500">Toggle dark theme</p></div>';
  html += '<button id="themeToggleBtn" onclick="document.getElementById(\'themeToggle\').click()" class="px-4 py-2 bg-gray-200 dark:bg-slate-700 rounded-lg hover:bg-gray-300 dark:hover:bg-slate-600 transition">Toggle</button>';
  html += '</div></div>';
  
  html += '<div class="glass-card rounded-xl p-6 shadow-lg mb-6">';
  html += '<h3 class="font-semibold text-gray-800 dark:text-white mb-4">Database</h3>';
  html += '<div class="flex justify-between items-center mb-3">';
  html += '<div><p class="font-medium">Connection Status</p><p class="text-sm text-gray-500">Google Sheets sync</p></div>';
  html += '<span class="' + (dbConnectionStatus ? 'text-green-600' : 'text-red-600') + ' font-medium">' + (dbConnectionStatus ? '✓ Connected' : '✕ Disconnected') + '</span>';
  html += '</div>';
  html += '<button onclick="testDBConnection()" class="w-full px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition">Test Connection</button>';
  html += '</div>';
  
  html += '<div class="glass-card rounded-xl p-6 shadow-lg">';
  html += '<h3 class="font-semibold text-gray-800 dark:text-white mb-4">About</h3>';
  html += '<p class="text-sm text-gray-600 dark:text-gray-400 mb-2">Structured WorkForce v2.0</p>';
  html += '<p class="text-sm text-gray-600 dark:text-gray-400">© 2026 TivTech Soltuions Inc. - All rights reserved</p>';
  html += '</div>';
  
  html += '</div>';
  content.innerHTML = html;
}

function renderExport(content) {
  if (currentUser.role === 'employee') {
    content.innerHTML = '<div class="glass-card rounded-xl p-8 text-center"><p class="text-red-500 text-lg">⛔ Access denied.</p></div>';
    return;
  }
  
  var html = '<div class="max-w-4xl mx-auto">';
  html += '<h2 class="text-2xl font-bold text-gray-800 dark:text-white mb-6">Export Data</h2>';
  
  html += '<div class="grid grid-cols-1 md:grid-cols-2 gap-6">';
  
  html += '<div class="glass-card rounded-xl p-6 shadow-lg">';
  html += '<div class="text-3xl mb-4">📊</div>';
  html += '<h3 class="font-semibold text-gray-800 dark:text-white mb-2">Time Entries</h3>';
  html += '<p class="text-sm text-gray-600 dark:text-gray-400 mb-4">Export all approved time entries with wage rates</p>';
  html += '<button onclick="exportCSV()" class="w-full px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition">Download CSV</button>';
  html += '</div>';
  
  html += '<div class="glass-card rounded-xl p-6 shadow-lg">';
  html += '<div class="text-3xl mb-4">💼</div>';
  html += '<h3 class="font-semibold text-gray-800 dark:text-white mb-2">QuickBooks Export</h3>';
  html += '<p class="text-sm text-gray-600 dark:text-gray-400 mb-4">Export for QuickBooks import with QB IDs</p>';
  html += '<button onclick="exportQuickbooksCSV()" class="w-full px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition">Download QB CSV</button>';
  html += '</div>';
  
  html += '<div class="glass-card rounded-xl p-6 shadow-lg">';
  html += '<div class="text-3xl mb-4">💾</div>';
  html += '<h3 class="font-semibold text-gray-800 dark:text-white mb-2">Full Backup</h3>';
  html += '<p class="text-sm text-gray-600 dark:text-gray-400 mb-4">Export all data as JSON backup</p>';
  html += '<button onclick="exportAllData()" class="w-full px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition">Download JSON</button>';
  html += '</div>';
  
  html += '<div class="glass-card rounded-xl p-6 shadow-lg">';
  html += '<div class="text-3xl mb-4">📈</div>';
  html += '<h3 class="font-semibold text-gray-800 dark:text-white mb-2">Custom Reports</h3>';
  html += '<p class="text-sm text-gray-600 dark:text-gray-400 mb-4">Generate filtered reports with date ranges</p>';
  html += '<button onclick="navigateTo(\'reports\')" class="w-full px-4 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition">Go to Reports</button>';
  html += '</div>';
  
  html += '</div></div>';
  content.innerHTML = html;
}

// Export functions (stub implementations)
function exportCSV() {
  var entries = appData.timeEntries.filter(function(e) { return e.status === 'approved'; });
  
  if (entries.length === 0) {
    showToast('No approved entries to export', 'warning');
    return;
  }
  
  var csv = 'Date,Employee,Project,Hours,Wage Rate,Total Cost,Notes\n';
  
  entries.forEach(function(entry) {
    var user = appData.users.find(function(u) { return u.id === entry.userId; });
    var project = appData.projects.find(function(p) { return p.id === entry.projectId; });
    var cost = entry.hours * entry.wageRate;
    
    csv += entry.date + ',';
    csv += '"' + (user ? user.name : 'Unknown') + '",';
    csv += '"' + (project ? project.name : 'Unknown') + '",';
    csv += entry.hours + ',';
    csv += entry.wageRate.toFixed(2) + ',';
    csv += cost.toFixed(2) + ',';
    csv += '"' + (entry.notes || '') + '"\n';
  });
  
  var blob = new Blob([csv], { type: 'text/csv' });
  var url = window.URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url;
  a.download = 'workpulse-time-entries-' + new Date().toISOString().split('T')[0] + '.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(url);
  
  showToast('CSV exported successfully!', 'success');
}

function exportQuickbooksCSV() {
  var entries = appData.timeEntries.filter(function(e) { return e.status === 'approved'; });
  
  if (entries.length === 0) {
    showToast('No approved entries to export', 'warning');
    return;
  }
  
  var csv = 'Date,Employee ID,Employee Name,Service Item,Hours,Rate,Amount,Memo\n';
  
  entries.forEach(function(entry) {
    var user = appData.users.find(function(u) { return u.id === entry.userId; });
    var project = appData.projects.find(function(p) { return p.id === entry.projectId; });
    var cost = entry.hours * entry.wageRate;
    
    csv += entry.date + ',';
    csv += (user && user.quickbooksId ? user.quickbooksId : '') + ',';
    csv += '"' + (user ? user.name : 'Unknown') + '",';
    csv += '"' + (project ? project.name : 'General Labor') + '",';
    csv += entry.hours + ',';
    csv += entry.wageRate.toFixed(2) + ',';
    csv += cost.toFixed(2) + ',';
    csv += '"' + (entry.notes || '') + '"\n';
  });
  
  var blob = new Blob([csv], { type: 'text/csv' });
  var url = window.URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url;
  a.download = 'workpulse-quickbooks-' + new Date().toISOString().split('T')[0] + '.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(url);
  
  showToast('QuickBooks CSV exported successfully!', 'success');
}

function exportAllData() {
  var dataStr = JSON.stringify(appData, null, 2);
  var blob = new Blob([dataStr], { type: 'application/json' });
  var url = window.URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url;
  a.download = 'workpulse-backup-' + new Date().toISOString().split('T')[0] + '.json';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(url);
  
  showToast('Full backup exported successfully!', 'success');
}

// Export functions
window.exportCSV = exportCSV;
window.exportQuickbooksCSV = exportQuickbooksCSV;
window.exportAllData = exportAllData;