// ================== REPORTS PAGE - COMPLETE IMPLEMENTATION WITH FILTERS ==================

function renderReports(content) {
  if (currentUser.role === 'employee') {
    content.innerHTML = '<div class="glass-card rounded-xl p-8 text-center"><p class="text-red-500 text-lg">⛔ Access denied. Managers and Admins only.</p></div>';
    return;
  }
  
  var isAdmin = currentUser.role === 'admin';
  var reportType = window.currentReportType || 'summary';
  
  var html = '<div class="mb-6">';
  html += '<div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">';
  html += '<div><h2 class="text-2xl font-bold text-gray-800 dark:text-white">Reports & Analytics</h2>';
  html += '<p class="text-gray-600 dark:text-gray-400">Comprehensive workforce analysis and data insights</p></div>';
  html += '<div class="flex gap-2">';
  html += '<button onclick="showFilterModal()" class="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition font-medium shadow-md">🔍 Filters</button>';
  html += '<button onclick="showExportOptions()" class="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition font-medium shadow-md">📥 Export</button>';
  html += '</div></div></div>';
  
  // Active Filters Display
  var activeFilters = getActiveFilters();
  if (activeFilters.length > 0) {
    html += '<div class="glass-card rounded-xl p-4 mb-6 bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800">';
    html += '<div class="flex flex-wrap items-center gap-2">';
    html += '<span class="text-sm font-medium text-purple-700 dark:text-purple-300">Active Filters:</span>';
    activeFilters.forEach(function(filter) {
      html += '<span class="inline-flex items-center gap-2 px-3 py-1 bg-purple-200 dark:bg-purple-800 text-purple-800 dark:text-purple-200 rounded-full text-xs font-medium">';
      html += filter.label;
      html += '<button onclick="removeFilter(\'' + filter.type + '\', \'' + filter.value + '\')" class="hover:text-purple-900 dark:hover:text-purple-100">&times;</button>';
      html += '</span>';
    });
    html += '<button onclick="clearAllFilters()" class="px-3 py-1 bg-red-500 text-white rounded-full text-xs font-medium hover:bg-red-600 transition">Clear All</button>';
    html += '</div></div>';
  }
  
  // Report Type Tabs
  html += '<div class="glass-card rounded-xl p-4 mb-6 shadow-lg">';
  html += '<div class="flex flex-wrap gap-2">';
  html += '<button onclick="switchReportType(\'summary\')" class="px-4 py-2 rounded-lg font-medium transition ' + (reportType === 'summary' ? 'bg-blue-500 text-white shadow-md' : 'bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-gray-300') + '">📊 Summary</button>';
  html += '<button onclick="switchReportType(\'timesheet\')" class="px-4 py-2 rounded-lg font-medium transition ' + (reportType === 'timesheet' ? 'bg-blue-500 text-white shadow-md' : 'bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-gray-300') + '">⏱️ Timesheets</button>';
  html += '<button onclick="switchReportType(\'project\')" class="px-4 py-2 rounded-lg font-medium transition ' + (reportType === 'project' ? 'bg-blue-500 text-white shadow-md' : 'bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-gray-300') + '">📁 Projects</button>';
  html += '<button onclick="switchReportType(\'employee\')" class="px-4 py-2 rounded-lg font-medium transition ' + (reportType === 'employee' ? 'bg-blue-500 text-white shadow-md' : 'bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-gray-300') + '">👤 Employees</button>';
  html += '<button onclick="switchReportType(\'payroll\')" class="px-4 py-2 rounded-lg font-medium transition ' + (reportType === 'payroll' ? 'bg-blue-500 text-white shadow-md' : 'bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-gray-300') + '">💰 Payroll</button>';
  html += '<button onclick="switchReportType(\'analytics\')" class="px-4 py-2 rounded-lg font-medium transition ' + (reportType === 'analytics' ? 'bg-blue-500 text-white shadow-md' : 'bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-gray-300') + '">📈 Analytics</button>';
  html += '</div></div>';
  
  // Render appropriate report
  if (reportType === 'summary') {
    html += renderSummaryReport(isAdmin);
  } else if (reportType === 'timesheet') {
    html += renderTimesheetReport(isAdmin);
  } else if (reportType === 'project') {
    html += renderProjectReport(isAdmin);
  } else if (reportType === 'employee') {
    html += renderEmployeeReport(isAdmin);
  } else if (reportType === 'payroll') {
    html += renderPayrollReport(isAdmin);
  } else if (reportType === 'analytics') {
    html += renderAnalyticsReport(isAdmin);
  }
  
  content.innerHTML = html;
}

// ================== FILTER FUNCTIONS ==================

function getActiveFilters() {
  var filters = [];
  
  if (window.reportFilters) {
    if (window.reportFilters.employees && window.reportFilters.employees.length > 0) {
      window.reportFilters.employees.forEach(function(empId) {
        var user = appData.users.find(function(u) { return u.id === empId; });
        if (user) {
          filters.push({ type: 'employee', value: empId, label: '👤 ' + user.name });
        }
      });
    }
    
    if (window.reportFilters.projects && window.reportFilters.projects.length > 0) {
      window.reportFilters.projects.forEach(function(projId) {
        var project = appData.projects.find(function(p) { return p.id === projId; });
        if (project) {
          filters.push({ type: 'project', value: projId, label: '📁 ' + project.name });
        }
      });
    }
    
    if (window.reportFilters.status) {
      filters.push({ type: 'status', value: window.reportFilters.status, label: '📋 Status: ' + window.reportFilters.status });
    }
    
    if (window.reportFilters.dateRange && window.reportFilters.dateRange.start) {
      filters.push({ type: 'dateRange', value: 'date', label: '📅 ' + window.reportFilters.dateRange.start + ' to ' + window.reportFilters.dateRange.end });
    }
  }
  
  return filters;
}

function removeFilter(type, value) {
  if (!window.reportFilters) return;
  
  if (type === 'employee') {
    window.reportFilters.employees = window.reportFilters.employees.filter(function(id) { return id !== parseInt(value); });
  } else if (type === 'project') {
    window.reportFilters.projects = window.reportFilters.projects.filter(function(id) { return id !== parseInt(value); });
  } else if (type === 'status') {
    delete window.reportFilters.status;
  } else if (type === 'dateRange') {
    delete window.reportFilters.dateRange;
  }
  
  renderPage('reports');
}

function clearAllFilters() {
  window.reportFilters = { employees: [], projects: [] };
  window.reportSearchQuery = '';
  renderPage('reports');
}

function applyFilters(entries) {
  if (!window.reportFilters) return entries;
  
  var filtered = entries;
  
  // Filter by employees
  if (window.reportFilters.employees && window.reportFilters.employees.length > 0) {
    filtered = filtered.filter(function(e) {
      return window.reportFilters.employees.indexOf(e.userId) !== -1;
    });
  }
  
  // Filter by projects
  if (window.reportFilters.projects && window.reportFilters.projects.length > 0) {
    filtered = filtered.filter(function(e) {
      return window.reportFilters.projects.indexOf(e.projectId) !== -1;
    });
  }
  
  // Filter by status
  if (window.reportFilters.status) {
    filtered = filtered.filter(function(e) {
      return e.status === window.reportFilters.status;
    });
  }
  
  // Filter by date range
  if (window.reportFilters.dateRange && window.reportFilters.dateRange.start) {
    filtered = filtered.filter(function(e) {
      var entryDate = new Date(e.date);
      return entryDate >= new Date(window.reportFilters.dateRange.start) && 
             entryDate <= new Date(window.reportFilters.dateRange.end);
    });
  }
  
  return filtered;
}

function showFilterModal() {
  var isAdmin = currentUser.role === 'admin';
  var users = isAdmin ? appData.users : appData.users.filter(function(u) { return u.region === currentUser.region; });
  var projects = isAdmin ? appData.projects : appData.projects.filter(function(p) { return p.region === currentUser.region; });
  
  // Initialize filters if not exists
  if (!window.reportFilters) {
    window.reportFilters = { employees: [], projects: [] };
  }
  
  var modal = document.createElement('div');
  modal.id = 'filterModal';
  modal.className = 'fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4';
  modal.onclick = function(e) { if (e.target === modal) closeModal('filterModal'); };
  
  var html = '<div class="glass-card rounded-xl p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto" onclick="event.stopPropagation()">';
  html += '<div class="flex justify-between items-center mb-6">';
  html += '<h3 class="text-xl font-bold text-gray-800 dark:text-white">Advanced Filters</h3>';
  html += '<button onclick="closeModal(\'filterModal\')" class="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 text-2xl">&times;</button>';
  html += '</div>';
  
  // Date Range Filter
  html += '<div class="mb-6">';
  html += '<h4 class="font-semibold text-gray-800 dark:text-white mb-3">Date Range</h4>';
  html += '<div class="grid grid-cols-1 md:grid-cols-2 gap-4">';
  html += '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Start Date</label>';
  html += '<input type="date" id="filterStartDate" value="' + (window.reportFilters.dateRange ? window.reportFilters.dateRange.start : '') + '" class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white"></div>';
  html += '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">End Date</label>';
  html += '<input type="date" id="filterEndDate" value="' + (window.reportFilters.dateRange ? window.reportFilters.dateRange.end : '') + '" class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white"></div>';
  html += '</div></div>';
  
  // Employee Filter
  html += '<div class="mb-6">';
  html += '<h4 class="font-semibold text-gray-800 dark:text-white mb-3">Filter by Employees</h4>';
  html += '<div class="mb-3">';
  html += '<input type="text" id="employeeSearch" placeholder="Search employees..." class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white" onkeyup="filterEmployeeList(this.value)">';
  html += '</div>';
  html += '<div id="employeeFilterList" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 max-h-60 overflow-y-auto p-2 bg-gray-50 dark:bg-slate-800 rounded-lg">';
  
  users.forEach(function(user) {
    var isChecked = window.reportFilters.employees.indexOf(user.id) !== -1;
    html += '<label class="flex items-center gap-2 p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded cursor-pointer transition employee-filter-item" data-name="' + user.name.toLowerCase() + '">';
    html += '<input type="checkbox" value="' + user.id + '" ' + (isChecked ? 'checked' : '') + ' onchange="toggleEmployeeFilter(' + user.id + ')" class="rounded">';
    html += '<div class="flex items-center gap-2 flex-1 min-w-0">';
    html += '<div class="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-white flex items-center justify-center font-bold text-xs flex-shrink-0">' + getInitials(user.name) + '</div>';
    html += '<span class="text-sm text-gray-800 dark:text-white truncate">' + user.name + '</span>';
    html += '</div></label>';
  });
  
  html += '</div></div>';
  
  // Project Filter
  html += '<div class="mb-6">';
  html += '<h4 class="font-semibold text-gray-800 dark:text-white mb-3">Filter by Projects</h4>';
  html += '<div class="mb-3">';
  html += '<input type="text" id="projectSearch" placeholder="Search projects..." class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white" onkeyup="filterProjectList(this.value)">';
  html += '</div>';
  html += '<div id="projectFilterList" class="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-60 overflow-y-auto p-2 bg-gray-50 dark:bg-slate-800 rounded-lg">';
  
  projects.forEach(function(project) {
    var isChecked = window.reportFilters.projects.indexOf(project.id) !== -1;
    var typeInfo = getProjectTypeInfo(project.type);
    html += '<label class="flex items-center gap-2 p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded cursor-pointer transition project-filter-item" data-name="' + project.name.toLowerCase() + '">';
    html += '<input type="checkbox" value="' + project.id + '" ' + (isChecked ? 'checked' : '') + ' onchange="toggleProjectFilter(' + project.id + ')" class="rounded">';
    html += '<div class="flex items-center gap-2 flex-1 min-w-0">';
    html += '<span class="text-xl flex-shrink-0">' + typeInfo.icon + '</span>';
    html += '<span class="text-sm text-gray-800 dark:text-white truncate">' + project.name + '</span>';
    html += '</div></label>';
  });
  
  html += '</div></div>';
  
  // Status Filter
  html += '<div class="mb-6">';
  html += '<h4 class="font-semibold text-gray-800 dark:text-white mb-3">Filter by Status</h4>';
  html += '<select id="filterStatus" class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white">';
  html += '<option value="">All Statuses</option>';
  html += '<option value="approved"' + (window.reportFilters.status === 'approved' ? ' selected' : '') + '>Approved</option>';
  html += '<option value="pending"' + (window.reportFilters.status === 'pending' ? ' selected' : '') + '>Pending</option>';
  html += '<option value="rejected"' + (window.reportFilters.status === 'rejected' ? ' selected' : '') + '>Rejected</option>';
  html += '</select></div>';
  
  // Action Buttons
  html += '<div class="flex gap-3">';
  html += '<button onclick="clearAllFilters(); closeModal(\'filterModal\')" class="px-4 py-2 border border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-800 transition font-medium">Clear All</button>';
  html += '<button onclick="applyFilterChanges()" class="flex-1 px-4 py-3 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition font-medium">Apply Filters</button>';
  html += '</div>';
  
  html += '</div>';
  
  modal.innerHTML = html;
  document.body.appendChild(modal);
}

function toggleEmployeeFilter(userId) {
  if (!window.reportFilters) window.reportFilters = { employees: [], projects: [] };
  
  var index = window.reportFilters.employees.indexOf(userId);
  if (index === -1) {
    window.reportFilters.employees.push(userId);
  } else {
    window.reportFilters.employees.splice(index, 1);
  }
}

function toggleProjectFilter(projectId) {
  if (!window.reportFilters) window.reportFilters = { employees: [], projects: [] };
  
  var index = window.reportFilters.projects.indexOf(projectId);
  if (index === -1) {
    window.reportFilters.projects.push(projectId);
  } else {
    window.reportFilters.projects.splice(index, 1);
  }
}

function filterEmployeeList(query) {
  var items = document.querySelectorAll('.employee-filter-item');
  items.forEach(function(item) {
    var name = item.getAttribute('data-name');
    if (name.includes(query.toLowerCase())) {
      item.style.display = 'flex';
    } else {
      item.style.display = 'none';
    }
  });
}

function filterProjectList(query) {
  var items = document.querySelectorAll('.project-filter-item');
  items.forEach(function(item) {
    var name = item.getAttribute('data-name');
    if (name.includes(query.toLowerCase())) {
      item.style.display = 'flex';
    } else {
      item.style.display = 'none';
    }
  });
}

function applyFilterChanges() {
  // Apply date range
  var startDate = document.getElementById('filterStartDate').value;
  var endDate = document.getElementById('filterEndDate').value;
  
  if (startDate && endDate) {
    window.reportFilters.dateRange = { start: startDate, end: endDate };
  } else {
    delete window.reportFilters.dateRange;
  }
  
  // Apply status filter
  var status = document.getElementById('filterStatus').value;
  if (status) {
    window.reportFilters.status = status;
  } else {
    delete window.reportFilters.status;
  }
  
  closeModal('filterModal');
  renderPage('reports');
}

// ================== SUMMARY REPORT ==================
function renderSummaryReport(isAdmin) {
  var allEntries = isAdmin ? appData.timeEntries : appData.timeEntries.filter(function(e) {
    var user = appData.users.find(function(u) { return u.id === e.userId; });
    return user && user.region === currentUser.region;
  });
  
  var entries = applyFilters(allEntries);
  
  // Apply search filter
  var searchQuery = window.reportSearchQuery || '';
  if (searchQuery) {
    entries = entries.filter(function(e) {
      var user = appData.users.find(function(u) { return u.id === e.userId; });
      var project = appData.projects.find(function(p) { return p.id === e.projectId; });
      return (user && user.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
             (project && project.name.toLowerCase().includes(searchQuery.toLowerCase()));
    });
  }
  
  var projects = isAdmin ? appData.projects : appData.projects.filter(function(p) { return p.region === currentUser.region; });
  var users = isAdmin ? appData.users : appData.users.filter(function(u) { return u.region === currentUser.region; });
  
  var totalHours = entries.filter(function(e) { return e.status === 'approved'; }).reduce(function(sum, e) { return sum + e.hours; }, 0);
  var totalCost = entries.filter(function(e) { return e.status === 'approved'; }).reduce(function(sum, e) { return sum + (e.hours * e.wageRate); }, 0);
  var pendingHours = entries.filter(function(e) { return e.status === 'pending'; }).reduce(function(sum, e) { return sum + e.hours; }, 0);
  var pendingCost = entries.filter(function(e) { return e.status === 'pending'; }).reduce(function(sum, e) { return sum + (e.hours * e.wageRate); }, 0);
  var activeProjects = projects.filter(function(p) { return p.status === 'in-progress'; }).length;
  var activeEmployees = users.filter(function(u) { return u.role === 'employee'; }).length;
  
  var html = '<div class="space-y-6" id="reportContent">';
  
  if (entries.length < allEntries.length) {
    html += '<div class="glass-card rounded-xl p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">';
    html += '<p class="text-sm text-blue-800 dark:text-blue-300"><strong>Filtered Results:</strong> Showing ' + entries.length + ' of ' + allEntries.length + ' entries</p>';
    html += '</div>';
  }
  
  // Summary Cards
  html += '<div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">';
  html += '<div class="glass-card rounded-xl p-4 border-l-4 border-blue-500"><p class="text-xs text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wide">Total Hours</p><p class="text-2xl font-bold text-blue-600 dark:text-blue-400">' + totalHours.toFixed(1) + '</p><p class="text-xs text-gray-500 dark:text-gray-400 mt-1">Approved</p></div>';
  html += '<div class="glass-card rounded-xl p-4 border-l-4 border-green-500"><p class="text-xs text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wide">Total Cost</p><p class="text-2xl font-bold text-green-600 dark:text-green-400">$' + totalCost.toFixed(0) + '</p><p class="text-xs text-gray-500 dark:text-gray-400 mt-1">Approved</p></div>';
  html += '<div class="glass-card rounded-xl p-4 border-l-4 border-orange-500"><p class="text-xs text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wide">Pending</p><p class="text-2xl font-bold text-orange-600 dark:text-orange-400">' + pendingHours.toFixed(1) + 'h</p><p class="text-xs text-gray-500 dark:text-gray-400 mt-1">$' + pendingCost.toFixed(0) + '</p></div>';
  html += '<div class="glass-card rounded-xl p-4 border-l-4 border-purple-500"><p class="text-xs text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wide">Projects</p><p class="text-2xl font-bold text-purple-600 dark:text-purple-400">' + activeProjects + '</p><p class="text-xs text-gray-500 dark:text-gray-400 mt-1">Active</p></div>';
  html += '<div class="glass-card rounded-xl p-4 border-l-4 border-indigo-500"><p class="text-xs text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wide">Employees</p><p class="text-2xl font-bold text-indigo-600 dark:text-indigo-400">' + activeEmployees + '</p><p class="text-xs text-gray-500 dark:text-gray-400 mt-1">Active</p></div>';
  html += '<div class="glass-card rounded-xl p-4 border-l-4 border-gray-500"><p class="text-xs text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wide">Avg Rate</p><p class="text-2xl font-bold text-gray-600 dark:text-gray-400">$' + (totalHours > 0 ? (totalCost / totalHours).toFixed(2) : '0.00') + '</p><p class="text-xs text-gray-500 dark:text-gray-400 mt-1">Per Hour</p></div>';
  html += '</div>';
  
  // Detailed Table View
  html += '<div class="glass-card rounded-xl shadow-lg overflow-hidden">';
  html += '<div class="p-4 bg-gray-50 dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">';
  html += '<div><h3 class="font-semibold text-lg text-gray-800 dark:text-white">Detailed Time Entries</h3>';
  html += '<p class="text-sm text-gray-600 dark:text-gray-400">Showing ' + entries.length + ' entries</p></div>';
  html += '<div class="flex gap-2 w-full sm:w-auto">';
  html += '<input type="text" id="tableSearchInput" value="' + searchQuery + '" placeholder="Search..." class="flex-1 sm:w-64 px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white text-sm" onkeyup="updateTableSearch(this.value)">';
  html += '<button onclick="exportReportToCSV()" class="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition font-medium text-sm whitespace-nowrap">📥 CSV</button>';
  html += '</div></div>';
  
  if (entries.length === 0) {
    html += '<div class="p-8 text-center text-gray-500 dark:text-gray-400">No time entries found</div>';
  } else {
    html += '<div class="overflow-x-auto">';
    html += '<table class="w-full">';
    html += '<thead class="bg-gray-100 dark:bg-slate-800">';
    html += '<tr>';
    html += '<th class="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer hover:bg-gray-200 dark:hover:bg-slate-700" onclick="sortReportTable(\'date\')">Date <span class="ml-1">⇅</span></th>';
    html += '<th class="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer hover:bg-gray-200 dark:hover:bg-slate-700" onclick="sortReportTable(\'employee\')">Employee <span class="ml-1">⇅</span></th>';
    html += '<th class="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer hover:bg-gray-200 dark:hover:bg-slate-700" onclick="sortReportTable(\'project\')">Project <span class="ml-1">⇅</span></th>';
    if (isAdmin) {
      html += '<th class="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Region</th>';
    }
    html += '<th class="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer hover:bg-gray-200 dark:hover:bg-slate-700" onclick="sortReportTable(\'hours\')">Hours <span class="ml-1">⇅</span></th>';
    html += '<th class="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer hover:bg-gray-200 dark:hover:bg-slate-700" onclick="sortReportTable(\'rate\')">Rate <span class="ml-1">⇅</span></th>';
    html += '<th class="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer hover:bg-gray-200 dark:hover:bg-slate-700" onclick="sortReportTable(\'cost\')">Cost <span class="ml-1">⇅</span></th>';
    html += '<th class="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>';
    html += '<th class="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Notes</th>';
    html += '</tr>';
    html += '</thead>';
    html += '<tbody class="divide-y divide-gray-100 dark:divide-slate-700">';
    
    // Sort entries by date (most recent first)
    var sortedEntries = entries.slice().sort(function(a, b) {
      return new Date(b.date) - new Date(a.date);
    });
    
    sortedEntries.forEach(function(entry) {
      var user = appData.users.find(function(u) { return u.id === entry.userId; });
      var project = appData.projects.find(function(p) { return p.id === entry.projectId; });
      var cost = entry.hours * entry.wageRate;
      
      var statusColors = {
        'pending': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
        'approved': 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
        'rejected': 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
      };
      
      html += '<tr class="hover:bg-gray-50 dark:hover:bg-slate-800/50 transition">';
      html += '<td class="px-4 py-3 text-sm text-gray-700 dark:text-gray-300 whitespace-nowrap">' + new Date(entry.date).toLocaleDateString() + '</td>';
      html += '<td class="px-4 py-3 text-sm font-medium text-gray-800 dark:text-white">' + (user ? user.name : 'Unknown') + '</td>';
      html += '<td class="px-4 py-3 text-sm text-gray-700 dark:text-gray-300"><div class="max-w-[200px] truncate" title="' + (project ? project.name : 'Unknown') + '">' + (project ? project.name : 'Unknown') + '</div></td>';
      
      if (isAdmin) {
        html += '<td class="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">' + (user ? getRegionName(user.region) : '-') + '</td>';
      }
      
      html += '<td class="px-4 py-3 text-sm font-semibold text-gray-800 dark:text-white">' + entry.hours.toFixed(2) + '</td>';
      html += '<td class="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">$' + entry.wageRate.toFixed(2) + '</td>';
      html += '<td class="px-4 py-3 text-sm font-semibold text-gray-800 dark:text-white">$' + cost.toFixed(2) + '</td>';
      html += '<td class="px-4 py-3"><span class="' + statusColors[entry.status] + ' px-2 py-1 rounded-full text-xs font-medium uppercase">' + entry.status + '</span></td>';
      html += '<td class="px-4 py-3 text-sm text-gray-600 dark:text-gray-400"><div class="max-w-[200px] truncate" title="' + (entry.notes || '-') + '">' + (entry.notes || '-') + '</div></td>';
      html += '</tr>';
    });
    
    html += '</tbody>';
    
    // Table Footer with Totals
    html += '<tfoot class="bg-gray-100 dark:bg-slate-800 border-t-2 border-gray-300 dark:border-slate-600">';
    html += '<tr>';
    html += '<td colspan="' + (isAdmin ? '4' : '3') + '" class="px-4 py-3 text-sm font-bold text-gray-800 dark:text-white text-right">TOTALS:</td>';
    html += '<td class="px-4 py-3 text-sm font-bold text-gray-800 dark:text-white">' + entries.reduce(function(sum, e) { return sum + e.hours; }, 0).toFixed(2) + '</td>';
    html += '<td class="px-4 py-3"></td>';
    html += '<td class="px-4 py-3 text-sm font-bold text-gray-800 dark:text-white">$' + entries.reduce(function(sum, e) { return sum + (e.hours * e.wageRate); }, 0).toFixed(2) + '</td>';
    html += '<td colspan="2"></td>';
    html += '</tr>';
    html += '</tfoot>';
    
    html += '</table>';
    html += '</div>';
  }
  
  html += '</div>';
  
  html += '</div>';
  return html;
}

// Update table search
function updateTableSearch(query) {
  window.reportSearchQuery = query;
  refreshCurrentPage();
}

// Sort table function
function sortReportTable(column) {
  showToast('Sorting by ' + column, 'info');
  // Store sort preferences for future implementation
  window.reportSortColumn = column;
  window.reportSortDirection = window.reportSortDirection === 'asc' ? 'desc' : 'asc';
}

// Export table to CSV
function exportReportToCSV() {
  var isAdmin = currentUser.role === 'admin';
  
  var allEntries = isAdmin ? appData.timeEntries : appData.timeEntries.filter(function(e) {
    var user = appData.users.find(function(u) { return u.id === e.userId; });
    return user && user.region === currentUser.region;
  });
  
  var entries = applyFilters(allEntries);
  
  var searchQuery = window.reportSearchQuery || '';
  if (searchQuery) {
    entries = entries.filter(function(e) {
      var user = appData.users.find(function(u) { return u.id === e.userId; });
      var project = appData.projects.find(function(p) { return p.id === e.projectId; });
      return (user && user.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
             (project && project.name.toLowerCase().includes(searchQuery.toLowerCase()));
    });
  }
  
  // Create CSV content
  var csv = 'Date,Employee,Project,Region,Hours,Rate,Cost,Status,Notes\n';
  
  entries.forEach(function(entry) {
    var user = appData.users.find(function(u) { return u.id === entry.userId; });
    var project = appData.projects.find(function(p) { return p.id === entry.projectId; });
    var cost = entry.hours * entry.wageRate;
    
    var row = [
      new Date(entry.date).toLocaleDateString(),
      user ? '"' + user.name + '"' : 'Unknown',
      project ? '"' + project.name + '"' : 'Unknown',
      user ? getRegionName(user.region) : '-',
      entry.hours.toFixed(2),
      entry.wageRate.toFixed(2),
      cost.toFixed(2),
      entry.status,
      '"' + (entry.notes || '').replace(/"/g, '""') + '"'
    ];
    
    csv += row.join(',') + '\n';
  });
  
  // Download CSV
  var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  var url = window.URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url;
  a.download = 'time_report_' + new Date().toISOString().split('T')[0] + '.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(url);
  
  showToast('Report exported successfully!', 'success');
}

// ================== TIMESHEET REPORT ==================
function renderTimesheetReport(isAdmin) {
  var startDate = window.timesheetStartDate || getFirstDayOfMonth();
  var endDate = window.timesheetEndDate || getLastDayOfMonth();
  
  var allEntries = isAdmin ? appData.timeEntries : appData.timeEntries.filter(function(e) {
    var user = appData.users.find(function(u) { return u.id === e.userId; });
    return user && user.region === currentUser.region;
  });
  
  allEntries = allEntries.filter(function(e) {
    var entryDate = new Date(e.date);
    return entryDate >= new Date(startDate) && entryDate <= new Date(endDate);
  });
  
  var entries = applyFilters(allEntries);
  var totalHours = entries.filter(function(e) { return e.status === 'approved'; }).reduce(function(sum, e) { return sum + e.hours; }, 0);
  var totalCost = entries.filter(function(e) { return e.status === 'approved'; }).reduce(function(sum, e) { return sum + (e.hours * e.wageRate); }, 0);
  
  var html = '<div class="space-y-6" id="reportContent">';
  
  if (entries.length < allEntries.length) {
    html += '<div class="glass-card rounded-xl p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">';
    html += '<p class="text-sm text-blue-800 dark:text-blue-300"><strong>Filtered Results:</strong> Showing ' + entries.length + ' of ' + allEntries.length + ' entries</p>';
    html += '</div>';
  }
  
  html += '<div class="glass-card rounded-xl p-6 shadow-lg">';
  html += '<h3 class="font-semibold text-lg text-gray-800 dark:text-white mb-4">Date Range Selection</h3>';
  html += '<div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">';
  html += '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Start Date</label>';
  html += '<input type="date" id="timesheetStartDate" value="' + startDate + '" onchange="updateTimesheetDateRange()" class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white"></div>';
  html += '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">End Date</label>';
  html += '<input type="date" id="timesheetEndDate" value="' + endDate + '" onchange="updateTimesheetDateRange()" class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white"></div>';
  html += '<div class="flex items-end"><button onclick="setQuickDateRange(\'thisWeek\')" class="w-full px-4 py-2 bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-slate-600 transition font-medium">This Week</button></div>';
  html += '<div class="flex items-end"><button onclick="exportToPDF()" class="w-full px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition font-medium shadow-md">📄 Export PDF</button></div>';
  html += '</div></div>';
  
  html += '<div class="glass-card rounded-xl p-4"><p class="text-center text-lg"><strong>Total Hours:</strong> ' + totalHours.toFixed(1) + ' | <strong>Total Cost:</strong> $' + totalCost.toFixed(0) + '</p></div>';
  
  html += '</div>';
  return html;
}

// ================== PROJECT REPORT ==================
function renderProjectReport(isAdmin) {
  var projects = isAdmin ? appData.projects : appData.projects.filter(function(p) { return p.region === currentUser.region; });
  
  var html = '<div class="space-y-6" id="reportContent">';
  html += '<div class="glass-card rounded-xl p-6"><h3 class="text-xl font-bold text-gray-800 dark:text-white">Project Report</h3>';
  html += '<p class="text-gray-600 dark:text-gray-400 mt-2">Total Projects: ' + projects.length + '</p></div>';
  html += '</div>';
  return html;
}

// ================== EMPLOYEE REPORT ==================
function renderEmployeeReport(isAdmin) {
  var users = isAdmin ? appData.users : appData.users.filter(function(u) { return u.region === currentUser.region; });
  
  var html = '<div class="space-y-6" id="reportContent">';
  html += '<div class="glass-card rounded-xl p-6"><h3 class="text-xl font-bold text-gray-800 dark:text-white">Employee Report</h3>';
  html += '<p class="text-gray-600 dark:text-gray-400 mt-2">Total Users: ' + users.length + '</p></div>';
  html += '</div>';
  return html;
}

// ================== PAYROLL REPORT ==================
function renderPayrollReport(isAdmin) {
  var startDate = window.payrollStartDate || getFirstDayOfMonth();
  var endDate = window.payrollEndDate || getLastDayOfMonth();
  
  var html = '<div class="space-y-6" id="reportContent">';
  html += '<div class="glass-card rounded-xl p-6"><h3 class="text-xl font-bold text-gray-800 dark:text-white">Payroll Report</h3>';
  html += '<p class="text-gray-600 dark:text-gray-400 mt-2">Period: ' + startDate + ' to ' + endDate + '</p></div>';
  html += '</div>';
  return html;
}

// ================== ANALYTICS REPORT ==================
function renderAnalyticsReport(isAdmin) {
  var html = '<div class="space-y-6" id="reportContent">';
  html += '<div class="glass-card rounded-xl p-6"><h3 class="text-xl font-bold text-gray-800 dark:text-white">Analytics Report</h3>';
  html += '<p class="text-gray-600 dark:text-gray-400 mt-2">Coming soon...</p></div>';
  html += '</div>';
  return html;
}

// ================== PDF EXPORT ==================
function exportToPDF() {
  showToast('Generating PDF...', 'info');
  
  var reportContent = document.getElementById('reportContent');
  if (!reportContent) {
    showToast('No report content to export', 'error');
    return;
  }
  
  var printWindow = window.open('', '', 'height=800,width=1000');
  var reportType = window.currentReportType || 'summary';
  var reportTitle = {
    'summary': 'Summary Report',
    'timesheet': 'Timesheet Report',
    'project': 'Project Report',
    'employee': 'Employee Report',
    'payroll': 'Payroll Report',
    'analytics': 'Analytics Report'
  }[reportType];
  
  var today = new Date().toLocaleDateString();
  
  printWindow.document.write('<html><head><title>' + reportTitle + ' - WorkPulse</title>');
  printWindow.document.write('<style>');
  printWindow.document.write('* { margin: 0; padding: 0; box-sizing: border-box; }');
  printWindow.document.write('body { font-family: Arial, sans-serif; padding: 20px; color: #333; }');
  printWindow.document.write('.header { text-align: center; margin-bottom: 30px; border-bottom: 3px solid #3b82f6; padding-bottom: 20px; }');
  printWindow.document.write('.header h1 { font-size: 28px; color: #1e40af; margin-bottom: 5px; }');
  printWindow.document.write('.no-print { display: none !important; }');
  printWindow.document.write('table { width: 100%; border-collapse: collapse; margin: 20px 0; }');
  printWindow.document.write('th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }');
  printWindow.document.write('th { background-color: #f3f4f6; font-weight: bold; }');
  printWindow.document.write('</style></head><body>');
  
  printWindow.document.write('<div class="header">');
  printWindow.document.write('<h1>⏱️ WorkPulse - ' + reportTitle + '</h1>');
  printWindow.document.write('<p>Generated on ' + today + ' by ' + currentUser.name + '</p>');
  printWindow.document.write('</div>');
  
  printWindow.document.write('<div class="content">');
  printWindow.document.write(reportContent.innerHTML);
  printWindow.document.write('</div>');
  
  printWindow.document.write('</body></html>');
  printWindow.document.close();
  
  printWindow.onload = function() {
    setTimeout(function() {
      printWindow.print();
      showToast('PDF export dialog opened', 'success');
    }, 250);
  };
}

// ================== HELPER FUNCTIONS ==================
function getFirstDayOfMonth() {
  var date = new Date();
  date.setDate(1);
  return date.toISOString().split('T')[0];
}

function getLastDayOfMonth() {
  var date = new Date();
  date.setMonth(date.getMonth() + 1);
  date.setDate(0);
  return date.toISOString().split('T')[0];
}

function switchReportType(type) {
  window.currentReportType = type;
  renderPage('reports');
}

function updateTimesheetDateRange() {
  window.timesheetStartDate = document.getElementById('timesheetStartDate').value;
  window.timesheetEndDate = document.getElementById('timesheetEndDate').value;
  renderPage('reports');
}

function updatePayrollDateRange() {
  window.payrollStartDate = document.getElementById('payrollStartDate').value;
  window.payrollEndDate = document.getElementById('payrollEndDate').value;
  renderPage('reports');
}

function setQuickDateRange(range) {
  var today = new Date();
  var startDate, endDate;
  
  if (range === 'thisWeek') {
    var day = today.getDay();
    startDate = new Date(today);
    startDate.setDate(today.getDate() - day);
    endDate = new Date(today);
    endDate.setDate(today.getDate() + (6 - day));
  }
  
  window.timesheetStartDate = startDate.toISOString().split('T')[0];
  window.timesheetEndDate = endDate.toISOString().split('T')[0];
  renderPage('reports');
}

function showExportOptions() {
  var modal = document.createElement('div');
  modal.id = 'exportOptionsModal';
  modal.className = 'fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4';
  modal.onclick = function(e) { if (e.target === modal) closeModal('exportOptionsModal'); };
  
  var html = '<div class="glass-card rounded-xl p-6 w-full max-w-md" onclick="event.stopPropagation()">';
  html += '<h3 class="text-xl font-bold text-gray-800 dark:text-white mb-4">Export Data</h3>';
  html += '<div class="space-y-3">';
  html += '<button onclick="exportReportToCSV(); closeModal(\'exportOptionsModal\')" class="w-full px-4 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition font-medium text-left flex items-center gap-3"><span class="text-2xl">📊</span><span>Export Time Entries (CSV)</span></button>';
  html += '<button onclick="exportQuickbooksCSV(); closeModal(\'exportOptionsModal\')" class="w-full px-4 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition font-medium text-left flex items-center gap-3"><span class="text-2xl">💼</span><span>QuickBooks Format (CSV)</span></button>';
  html += '<button onclick="exportToPDF(); closeModal(\'exportOptionsModal\')" class="w-full px-4 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 transition font-medium text-left flex items-center gap-3"><span class="text-2xl">📄</span><span>Export as PDF</span></button>';
  html += '<button onclick="exportAllData(); closeModal(\'exportOptionsModal\')" class="w-full px-4 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition font-medium text-left flex items-center gap-3"><span class="text-2xl">💾</span><span>Full Backup (JSON)</span></button>';
  html += '</div>';
  html += '<button onclick="closeModal(\'exportOptionsModal\')" class="w-full mt-4 px-4 py-2 border border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-800 transition font-medium">Cancel</button>';
  html += '</div>';
  
  modal.innerHTML = html;
  document.body.appendChild(modal);
}

// ================== EXPORT FUNCTIONS ==================
window.renderReports = renderReports;
window.switchReportType = switchReportType;
window.showFilterModal = showFilterModal;
window.toggleEmployeeFilter = toggleEmployeeFilter;
window.toggleProjectFilter = toggleProjectFilter;
window.filterEmployeeList = filterEmployeeList;
window.filterProjectList = filterProjectList;
window.applyFilterChanges = applyFilterChanges;
window.removeFilter = removeFilter;
window.clearAllFilters = clearAllFilters;
window.updateTimesheetDateRange = updateTimesheetDateRange;
window.updatePayrollDateRange = updatePayrollDateRange;
window.setQuickDateRange = setQuickDateRange;
window.showExportOptions = showExportOptions;
window.exportToPDF = exportToPDF;
window.updateTableSearch = updateTableSearch;
window.sortReportTable = sortReportTable;
window.exportReportToCSV = exportReportToCSV;

console.log('Reports module loaded');