// ================== ALL EMPLOYEES (Admin/Manager) ==================
function renderEmployees(content) {
  if (currentUser.role === 'employee') {
    content.innerHTML = '<div class="glass-card rounded-xl p-8 text-center"><p class="text-red-500 text-lg">⛔ Access denied.</p></div>';
    return;
  }
  
  var isAdmin = currentUser.role === 'admin';
  var employees = appData.users.filter(function(u) { return u.role === 'employee'; });
  if (!isAdmin) {
    employees = employees.filter(function(u) { return u.region === currentUser.region; });
  }
  
  var html = '<div class="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">';
  html += '<h2 class="text-xl font-bold text-gray-800 dark:text-white">Employees (' + employees.length + ')</h2>';
  html += '<button onclick="showAddEmployeeModal()" class="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition">+ Add Employee</button>';
  html += '</div>';
  
  if (employees.length === 0) {
    html += '<div class="glass-card rounded-xl p-8 text-center"><p class="text-gray-500">No employees yet</p></div>';
  } else {
    html += '<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">';
    employees.forEach(function(emp) {
      var assignments = appData.projectAssignments.filter(function(a) { return a.userId === emp.id; });
      var totalHours = appData.timeEntries.filter(function(e) { return e.userId === emp.id && e.status === 'approved'; }).reduce(function(sum, e) { return sum + e.hours; }, 0);
      var currentRate = getCurrentWageRate(emp.id);
      
      html += '<div class="glass-card rounded-xl p-5 shadow-lg hover:shadow-xl transition-shadow">';
      html += '<div class="flex items-center gap-3 mb-4">';
      var colors = ['bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-orange-500', 'bg-pink-500'];
      var colorClass = colors[emp.id % colors.length];
      html += '<div class="w-12 h-12 rounded-full ' + colorClass + ' flex items-center justify-center text-white font-bold text-lg">' + getInitials(emp.name) + '</div>';
      html += '<div class="flex-1"><h3 class="font-semibold text-gray-800 dark:text-white">' + emp.name + '</h3>';
      html += '<p class="text-sm text-gray-500">@' + emp.username + '</p></div></div>';
      html += '<div class="space-y-2 text-sm mb-4">';
      html += '<div class="flex justify-between"><span class="text-gray-500">Region:</span><span class="font-medium">' + getRegionName(emp.region) + '</span></div>';
      html += '<div class="flex justify-between"><span class="text-gray-500">Projects:</span><span class="font-medium">' + assignments.length + '</span></div>';
      html += '<div class="flex justify-between"><span class="text-gray-500">Total Hours:</span><span class="font-medium">' + totalHours.toFixed(1) + 'h</span></div>';
      if (currentRate) {
        html += '<div class="flex justify-between"><span class="text-gray-500">Wage Rate:</span><span class="font-medium text-green-600 dark:text-green-400">$' + currentRate.toFixed(2) + '/h</span></div>';
      } else {
        html += '<div class="flex justify-between"><span class="text-gray-500">Wage Rate:</span><span class="font-medium text-orange-600 dark:text-orange-400">Not Set</span></div>';
      }
      if (emp.quickbooksId) html += '<div class="flex justify-between"><span class="text-gray-500">QB ID:</span><span class="font-mono text-xs">' + emp.quickbooksId + '</span></div>';
      html += '</div>';
      html += '<div class="pt-4 border-t border-gray-200 dark:border-slate-700 flex gap-2">';
      html += '<button onclick="editEmployee(' + emp.id + ')" class="flex-1 px-3 py-2 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 transition">Edit</button>';
      html += '<button onclick="viewEmployeeDetails(' + emp.id + ')" class="flex-1 px-3 py-2 border border-gray-300 dark:border-slate-600 rounded text-sm hover:bg-gray-50 dark:hover:bg-slate-800 transition">Details</button>';
      html += '</div></div>';
    });
    html += '</div>';
  }
  
  content.innerHTML = html;
}

// ================== EMPLOYEE FUNCTIONS ==================

function showAddEmployeeModal() {
  var isAdmin = currentUser.role === 'admin';
  var today = new Date().toISOString().split('T')[0];
  
  var modal = document.createElement('div');
  modal.id = 'addEmployeeModal';
  modal.className = 'fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4';
  modal.innerHTML = '<div class="glass-card rounded-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">' +
    '<h3 class="text-xl font-bold text-gray-800 dark:text-white mb-4">Add New Employee</h3>' +
    '<form id="addEmployeeForm" class="space-y-4">' +
    
    '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Full Name *</label>' +
    '<input type="text" id="newEmpName" required class="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white" placeholder="John Doe"></div>' +
    
    '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Username *</label>' +
    '<input type="text" id="newEmpUsername" required class="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white" placeholder="jdoe"></div>' +
    
    '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Password *</label>' +
    '<input type="password" id="newEmpPassword" required minlength="4" value="password123" class="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white"></div>' +
    
    '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Region *</label>' +
    '<select id="newEmpRegion" required class="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white">' +
    '<option value="">Select Region</option>' +
    '<option value="hamilton-burlington"' + (!isAdmin && currentUser.region === 'hamilton-burlington' ? ' selected' : '') + '>Hamilton/Burlington</option>' +
    '<option value="brantford"' + (!isAdmin && currentUser.region === 'brantford' ? ' selected' : '') + '>Brantford</option>' +
    '<option value="niagara"' + (!isAdmin && currentUser.region === 'niagara' ? ' selected' : '') + '>Niagara</option>' +
    '</select></div>' +
    
    '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">QuickBooks ID</label>' +
    '<input type="text" id="newEmpQBId" class="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white" placeholder="QB-EMP-001"></div>' +
    
    '<div class="border-t border-gray-200 dark:border-slate-700 pt-4 mt-4">' +
    '<h4 class="font-medium text-gray-800 dark:text-white mb-3">Wage Rate (Optional)</h4>' +
    '<div class="grid grid-cols-2 gap-3">' +
    '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Hourly Rate</label>' +
    '<div class="relative"><span class="absolute left-3 top-3 text-gray-500">$</span>' +
    '<input type="number" id="newEmpWageRate" step="0.01" min="0" placeholder="25.00" class="w-full pl-7 pr-4 py-3 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white"></div></div>' +
    '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Effective Date</label>' +
    '<input type="date" id="newEmpWageDate" value="' + today + '" class="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white"></div>' +
    '</div></div>' +
    
    '<div class="flex gap-3 pt-4">' +
    '<button type="button" onclick="closeModal(\'addEmployeeModal\')" class="flex-1 py-3 border border-gray-300 dark:border-slate-600 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-800 transition">Cancel</button>' +
    '<button type="submit" class="flex-1 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition">Add Employee</button>' +
    '</div></form></div>';
  document.body.appendChild(modal);
  
  if (!isAdmin) {
    document.getElementById('newEmpRegion').value = currentUser.region;
  }
  
  document.getElementById('addEmployeeForm').addEventListener('submit', function(e) {
    e.preventDefault();
    submitNewEmployee();
  });
}

function submitNewEmployee() {
  var name = document.getElementById('newEmpName').value.trim();
  var username = document.getElementById('newEmpUsername').value.trim().toLowerCase();
  var password = document.getElementById('newEmpPassword').value;
  var region = document.getElementById('newEmpRegion').value;
  var qbId = document.getElementById('newEmpQBId').value.trim();
  var wageRate = document.getElementById('newEmpWageRate').value;
  var wageDate = document.getElementById('newEmpWageDate').value;
  
  if (!name || !username || !password || !region) {
    showToast('Please fill all required fields', 'error');
    return;
  }
  
  if (currentUser.role === 'manager' && region !== currentUser.region) {
    showToast('You can only add employees to your region', 'error');
    return;
  }
  
  var existingUser = appData.users.find(function(u) { return u.username.toLowerCase() === username; });
  if (existingUser) {
    showToast('Username already exists', 'error');
    return;
  }
  
  var newEmployee = {
    id: Date.now(),
    username: username,
    password: password,
    name: name,
    role: 'employee',
    region: region,
    quickbooksId: qbId
  };
  
  appData.users.push(newEmployee);
  saveData(appData);
  
  if (wageRate && parseFloat(wageRate) > 0) {
    var wageRateObj = {
      userId: newEmployee.id,
      rate: parseFloat(wageRate),
      effectiveISO: new Date(wageDate).toISOString(),
      note: 'Initial rate'
    };
    
    if (!appData.wageRates) appData.wageRates = [];
    appData.wageRates.push(wageRateObj);
    saveData(appData);
    
    if (USE_GOOGLE_SHEETS) {
      callGoogleAPI('addWageRate', { payload: JSON.stringify(wageRateObj) }).catch(function(err) { console.warn(err); });
    }
  }
  
  if (USE_GOOGLE_SHEETS) {
    callGoogleAPI('addUser', { payload: JSON.stringify(newEmployee) })
      .then(function(result) {
        showToast(result && result.ok ? 'Employee added successfully!' : 'Employee added locally', result && result.ok ? 'success' : 'warning');
      })
      .catch(function() { 
        showToast('Employee added locally', 'warning'); 
      });
  } else {
    showToast('Employee added successfully!', 'success');
  }
  
  closeModal('addEmployeeModal');
  renderPage(currentPage);
}

function editEmployee(userId) {
  var employee = appData.users.find(function(u) { return u.id === userId; });
  if (!employee) {
    showToast('Employee not found', 'error');
    return;
  }
  
  if (currentUser.role === 'manager' && employee.region !== currentUser.region) {
    showToast('You can only edit employees in your region', 'error');
    return;
  }
  
  var currentRate = getCurrentWageRate(employee.id);
  var today = new Date().toISOString().split('T')[0];
  
  var modal = document.createElement('div');
  modal.id = 'editEmployeeModal';
  modal.className = 'fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4';
  modal.innerHTML = '<div class="glass-card rounded-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">' +
    '<h3 class="text-xl font-bold text-gray-800 dark:text-white mb-4">Edit Employee</h3>' +
    '<form id="editEmployeeForm" class="space-y-4">' +
    '<input type="hidden" id="editEmpId" value="' + employee.id + '">' +
    
    '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Full Name *</label>' +
    '<input type="text" id="editEmpName" required value="' + employee.name + '" class="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white"></div>' +
    
    '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Username *</label>' +
    '<input type="text" id="editEmpUsername" required value="' + employee.username + '" class="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white"></div>' +
    
    '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Region *</label>' +
    '<select id="editEmpRegion" required class="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white">' +
    '<option value="hamilton-burlington"' + (employee.region === 'hamilton-burlington' ? ' selected' : '') + '>Hamilton/Burlington</option>' +
    '<option value="brantford"' + (employee.region === 'brantford' ? ' selected' : '') + '>Brantford</option>' +
    '<option value="niagara"' + (employee.region === 'niagara' ? ' selected' : '') + '>Niagara</option>' +
    '</select></div>' +
    
    '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">QuickBooks ID</label>' +
    '<input type="text" id="editEmpQBId" value="' + (employee.quickbooksId || '') + '" class="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white" placeholder="QB-EMP-001"></div>' +
    
    '<div class="border-t border-gray-200 dark:border-slate-700 pt-4 mt-4">' +
    '<h4 class="font-medium text-gray-800 dark:text-white mb-2">Current Wage Rate</h4>' +
    (currentRate ? 
      '<p class="text-green-600 dark:text-green-400 text-lg font-bold mb-3">$' + currentRate.toFixed(2) + '/hour</p>' :
      '<p class="text-orange-600 dark:text-orange-400 mb-3">No wage rate set</p>') +
    '<h4 class="font-medium text-gray-800 dark:text-white mb-3">Update Wage Rate</h4>' +
    '<div class="grid grid-cols-2 gap-3">' +
    '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">New Rate</label>' +
    '<div class="relative"><span class="absolute left-3 top-3 text-gray-500">$</span>' +
    '<input type="number" id="editEmpWageRate" step="0.01" min="0" placeholder="' + (currentRate ? currentRate.toFixed(2) : '25.00') + '" class="w-full pl-7 pr-4 py-3 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white"></div></div>' +
    '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Effective Date</label>' +
    '<input type="date" id="editEmpWageDate" value="' + today + '" class="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white"></div>' +
    '</div>' +
    '<p class="text-xs text-gray-500 mt-2">💡 Leave empty to keep current rate. Historical rates are preserved.</p>' +
    '</div>' +
    
    '<div class="p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">' +
    '<p class="text-xs text-yellow-800 dark:text-yellow-300">💡 Use User Management page to reset password</p></div>' +
    
    '<div class="flex gap-3 pt-4">' +
    '<button type="button" onclick="closeModal(\'editEmployeeModal\')" class="flex-1 py-3 border border-gray-300 dark:border-slate-600 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-800 transition">Cancel</button>' +
    '<button type="submit" class="flex-1 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition">Save Changes</button>' +
    '</div></form></div>';
  document.body.appendChild(modal);
  
  document.getElementById('editEmployeeForm').addEventListener('submit', function(e) {
    e.preventDefault();
    submitEditEmployee();
  });
}

function submitEditEmployee() {
  var userId = parseInt(document.getElementById('editEmpId').value);
  var name = document.getElementById('editEmpName').value.trim();
  var username = document.getElementById('editEmpUsername').value.trim().toLowerCase();
  var region = document.getElementById('editEmpRegion').value;
  var qbId = document.getElementById('editEmpQBId').value.trim();
  var wageRate = document.getElementById('editEmpWageRate').value;
  var wageDate = document.getElementById('editEmpWageDate').value;
  
  if (!name || !username || !region) {
    showToast('Please fill all required fields', 'error');
    return;
  }
  
  var existingUser = appData.users.find(function(u) { 
    return u.username.toLowerCase() === username && u.id !== userId; 
  });
  if (existingUser) {
    showToast('Username already exists', 'error');
    return;
  }
  
  var empIndex = appData.users.findIndex(function(u) { return u.id === userId; });
  if (empIndex === -1) {
    showToast('Employee not found', 'error');
    return;
  }
  
  appData.users[empIndex].name = name;
  appData.users[empIndex].username = username;
  appData.users[empIndex].region = region;
  appData.users[empIndex].quickbooksId = qbId;
  
  saveData(appData);
  
  if (wageRate && parseFloat(wageRate) > 0) {
    var wageRateObj = {
      userId: userId,
      rate: parseFloat(wageRate),
      effectiveISO: new Date(wageDate).toISOString(),
      note: 'Updated by ' + currentUser.name
    };
    
    if (!appData.wageRates) appData.wageRates = [];
    appData.wageRates.push(wageRateObj);
    saveData(appData);
    
    if (USE_GOOGLE_SHEETS) {
      callGoogleAPI('addWageRate', { payload: JSON.stringify(wageRateObj) }).catch(function(err) { console.warn(err); });
    }
  }
  
  if (USE_GOOGLE_SHEETS) {
    callGoogleAPI('updateUser', { payload: JSON.stringify(appData.users[empIndex]) })
      .then(function(result) {
        showToast(result && result.ok ? 'Employee updated successfully!' : 'Employee updated locally', result && result.ok ? 'success' : 'warning');
      })
      .catch(function() { 
        showToast('Employee updated locally', 'warning'); 
      });
  } else {
    showToast('Employee updated successfully!', 'success');
  }
  
  closeModal('editEmployeeModal');
  renderPage(currentPage);
}

function viewEmployeeDetails(userId) {
  var employee = appData.users.find(function(u) { return u.id === userId; });
  if (!employee) {
    showToast('Employee not found', 'error');
    return;
  }
  
  var assignments = appData.projectAssignments.filter(function(a) { return a.userId === userId; });
  var timeEntries = appData.timeEntries.filter(function(e) { return e.userId === userId; });
  var approvedEntries = timeEntries.filter(function(e) { return e.status === 'approved'; });
  var pendingEntries = timeEntries.filter(function(e) { return e.status === 'pending'; });
  var totalHours = approvedEntries.reduce(function(sum, e) { return sum + e.hours; }, 0);
  var totalEarnings = 0;
  approvedEntries.forEach(function(e) { totalEarnings += e.hours * getEntryWageRate(e); });
  var currentRate = getCurrentWageRate(userId);
  var wageHistory = (appData.wageRates || []).filter(function(r) { return r.userId === userId; }).sort(function(a, b) { return new Date(b.effectiveISO) - new Date(a.effectiveISO); });
  
  var modal = document.createElement('div');
  modal.id = 'employeeDetailsModal';
  modal.className = 'fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4';
  
  var html = '<div class="glass-card rounded-xl p-6 w-full max-w-3xl max-h-[90vh] overflow-y-auto">';
  html += '<div class="flex justify-between items-start mb-6">';
  html += '<div class="flex items-center gap-4">';
  var colors = ['bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-orange-500', 'bg-pink-500'];
  var colorClass = colors[employee.id % colors.length];
  html += '<div class="w-16 h-16 rounded-full ' + colorClass + ' flex items-center justify-center text-white font-bold text-2xl">' + getInitials(employee.name) + '</div>';
  html += '<div><h3 class="text-2xl font-bold text-gray-800 dark:text-white">' + employee.name + '</h3>';
  html += '<p class="text-gray-500">@' + employee.username + ' • ' + getRegionName(employee.region) + '</p></div></div>';
  html += '<button onclick="closeModal(\'employeeDetailsModal\')" class="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 text-2xl">×</button>';
  html += '</div>';
  
  html += '<div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">';
  html += '<div class="glass-card rounded-lg p-4 border-l-4 border-blue-500"><p class="text-sm text-gray-500">Total Hours</p><p class="text-2xl font-bold">' + totalHours.toFixed(1) + 'h</p></div>';
  html += '<div class="glass-card rounded-lg p-4 border-l-4 border-green-500"><p class="text-sm text-gray-500">Earnings</p><p class="text-2xl font-bold text-green-600">$' + totalEarnings.toFixed(0) + '</p></div>';
  html += '<div class="glass-card rounded-lg p-4 border-l-4 border-orange-500"><p class="text-sm text-gray-500">Pending</p><p class="text-2xl font-bold">' + pendingEntries.length + '</p></div>';
  html += '<div class="glass-card rounded-lg p-4 border-l-4 border-purple-500"><p class="text-sm text-gray-500">Projects</p><p class="text-2xl font-bold">' + assignments.length + '</p></div>';
  html += '</div>';
  
  html += '<div class="glass-card rounded-lg p-4 mb-4">';
  html += '<h4 class="font-semibold text-gray-800 dark:text-white mb-2">💰 Current Wage Rate</h4>';
  if (currentRate) {
    html += '<p class="text-2xl font-bold text-green-600 dark:text-green-400">$' + currentRate.toFixed(2) + '/hour</p>';
  } else {
    html += '<p class="text-orange-600 dark:text-orange-400">No wage rate set</p>';
  }
  html += '</div>';
  
  if (wageHistory.length > 0) {
    html += '<div class="glass-card rounded-lg p-4 mb-4">';
    html += '<h4 class="font-semibold text-gray-800 dark:text-white mb-3">📊 Wage History</h4>';
    html += '<div class="space-y-2">';
    wageHistory.forEach(function(rate) {
      html += '<div class="flex justify-between items-center text-sm">';
      html += '<span class="text-gray-600 dark:text-gray-400">' + new Date(rate.effectiveISO).toLocaleDateString() + '</span>';
      html += '<span class="font-bold text-green-600">$' + rate.rate.toFixed(2) + '/h</span>';
      if (rate.note) html += '<span class="text-gray-500 text-xs">' + rate.note + '</span>';
      html += '</div>';
    });
    html += '</div></div>';
  }
  
  if (assignments.length > 0) {
    html += '<div class="glass-card rounded-lg p-4 mb-4">';
    html += '<h4 class="font-semibold text-gray-800 dark:text-white mb-3">📁 Assigned Projects</h4>';
    html += '<div class="space-y-2">';
    assignments.forEach(function(a) {
      var proj = appData.projects.find(function(p) { return p.id === a.projectId; });
      if (proj) {
        var typeInfo = getProjectTypeInfo(proj.type);
        var statusInfo = getProjectStatusInfo(proj.status);
        html += '<div class="flex justify-between items-center text-sm">';
        html += '<div class="flex items-center gap-2"><span>' + typeInfo.icon + '</span><span class="font-medium">' + proj.name + '</span></div>';
        html += '<span class="' + statusInfo.color + ' px-2 py-1 rounded-full text-xs font-medium">' + statusInfo.label + '</span>';
        html += '</div>';
      }
    });
    html += '</div></div>';
  }
  
  if (employee.quickbooksId) {
    html += '<div class="glass-card rounded-lg p-4">';
    html += '<h4 class="font-semibold text-gray-800 dark:text-white mb-2">🔗 QuickBooks</h4>';
    html += '<p class="font-mono text-blue-600">' + employee.quickbooksId + '</p>';
    html += '</div>';
  }
  
  html += '<div class="mt-6 flex gap-3">';
  html += '<button onclick="editEmployee(' + userId + '); closeModal(\'employeeDetailsModal\');" class="flex-1 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition">Edit Employee</button>';
  html += '<button onclick="closeModal(\'employeeDetailsModal\')" class="flex-1 py-3 border border-gray-300 dark:border-slate-600 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-800 transition">Close</button>';
  html += '</div>';
  
  html += '</div>';
  modal.innerHTML = html;
  document.body.appendChild(modal);
}

// Export functions
window.showAddEmployeeModal = showAddEmployeeModal;
window.submitNewEmployee = submitNewEmployee;
window.editEmployee = editEmployee;
window.submitEditEmployee = submitEditEmployee;
window.viewEmployeeDetails = viewEmployeeDetails;