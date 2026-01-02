// ================== USER MANAGEMENT ==================
function renderUserManagement(content) {
  if (currentUser.role !== 'admin') {
    content.innerHTML = '<div class="glass-card rounded-xl p-8 text-center"><p class="text-red-500 text-lg">⛔ Admin access required.</p></div>';
    return;
  }
  
  var html = '<div class="mb-6">';
  html += '<div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">';
  html += '<div><h2 class="text-2xl font-bold text-gray-800 dark:text-white">User Management</h2>';
  html += '<p class="text-gray-600 dark:text-gray-400">Manage users, roles, and permissions</p></div>';
  html += '<button onclick="showAddUserModal()" class="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition font-medium shadow-md">+ Add User</button>';
  html += '</div>';
  
  // Statistics
  var admins = appData.users.filter(function(u) { return u.role === 'admin'; }).length;
  var managers = appData.users.filter(function(u) { return u.role === 'manager'; }).length;
  var employees = appData.users.filter(function(u) { return u.role === 'employee'; }).length;
  
  html += '<div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">';
  html += '<div class="glass-card rounded-xl p-4 border-l-4 border-purple-500"><p class="text-sm text-gray-500 dark:text-gray-400 mb-1">Total Users</p><p class="text-3xl font-bold text-gray-800 dark:text-white">' + appData.users.length + '</p></div>';
  html += '<div class="glass-card rounded-xl p-4 border-l-4 border-red-500"><p class="text-sm text-gray-500 dark:text-gray-400 mb-1">Admins</p><p class="text-3xl font-bold text-gray-800 dark:text-white">' + admins + '</p></div>';
  html += '<div class="glass-card rounded-xl p-4 border-l-4 border-orange-500"><p class="text-sm text-gray-500 dark:text-gray-400 mb-1">Managers</p><p class="text-3xl font-bold text-gray-800 dark:text-white">' + managers + '</p></div>';
  html += '<div class="glass-card rounded-xl p-4 border-l-4 border-blue-500"><p class="text-sm text-gray-500 dark:text-gray-400 mb-1">Employees</p><p class="text-3xl font-bold text-gray-800 dark:text-white">' + employees + '</p></div>';
  html += '</div>';
  html += '</div>';
  
  // Users Table
  html += '<div class="glass-card rounded-xl shadow-lg overflow-hidden">';
  html += '<div class="overflow-x-auto"><table class="w-full"><thead class="bg-gray-50 dark:bg-slate-800"><tr>';
  html += '<th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">User</th>';
  html += '<th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Username</th>';
  html += '<th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Role</th>';
  html += '<th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Region</th>';
  html += '<th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">QB ID</th>';
  html += '<th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Current Wage</th>';
  html += '<th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Projects</th>';
  html += '<th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>';
  html += '</tr></thead><tbody class="divide-y divide-gray-100 dark:divide-slate-700">';
  
  appData.users.forEach(function(user) {
    var roleColors = {
      'admin': 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
      'manager': 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300',
      'employee': 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'
    };
    
    var currentWage = getCurrentWageRate(user.id);
    var projectCount = appData.projectAssignments.filter(function(a) { return a.userId === user.id; }).length;
    
    html += '<tr class="hover:bg-gray-50 dark:hover:bg-slate-800/50 transition">';
    html += '<td class="px-6 py-4"><div class="flex items-center gap-3">';
    html += '<div class="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-white flex items-center justify-center font-bold text-sm shadow-md">' + getInitials(user.name) + '</div>';
    html += '<div><div class="font-medium text-gray-900 dark:text-white">' + user.name + '</div>';
    html += '<div class="text-xs text-gray-500 dark:text-gray-400">ID: ' + user.id + '</div></div>';
    html += '</div></td>';
    html += '<td class="px-6 py-4 text-sm font-mono text-gray-700 dark:text-gray-300">' + user.username + '</td>';
    html += '<td class="px-6 py-4"><span class="' + roleColors[user.role] + ' px-3 py-1 rounded-full text-xs font-medium uppercase">' + user.role + '</span></td>';
    html += '<td class="px-6 py-4 text-sm text-gray-700 dark:text-gray-300">' + getRegionName(user.region) + '</td>';
    html += '<td class="px-6 py-4 text-sm font-mono text-gray-700 dark:text-gray-300">' + (user.quickbooksId || '-') + '</td>';
    html += '<td class="px-6 py-4 text-sm font-semibold text-gray-800 dark:text-white">' + (currentWage ? '$' + currentWage.toFixed(2) : '-') + '</td>';
    html += '<td class="px-6 py-4 text-sm font-medium text-gray-800 dark:text-white">' + projectCount + '</td>';
    html += '<td class="px-6 py-4"><div class="flex gap-2">';
    html += '<button onclick="editUser(' + user.id + ')" class="px-3 py-1 bg-blue-500 text-white rounded text-xs hover:bg-blue-600 transition font-medium" title="Edit User">✏️</button>';
    html += '<button onclick="manageWageRates(' + user.id + ')" class="px-3 py-1 bg-green-500 text-white rounded text-xs hover:bg-green-600 transition font-medium" title="Manage Wages">💰</button>';
    html += '<button onclick="viewUserDetails(' + user.id + ')" class="px-3 py-1 bg-purple-500 text-white rounded text-xs hover:bg-purple-600 transition font-medium" title="View Details">👁️</button>';
    html += '</div></td>';
    html += '</tr>';
  });
  
  html += '</tbody></table></div></div>';
  
  content.innerHTML = html;
}

// Add User Modal
function showAddUserModal() {
  var modal = document.createElement('div');
  modal.id = 'addUserModal';
  modal.className = 'fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4';
  modal.onclick = function(e) { if (e.target === modal) closeModal('addUserModal'); };
  
  var html = '<div class="glass-card rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto" onclick="event.stopPropagation()">';
  html += '<h3 class="text-xl font-bold text-gray-800 dark:text-white mb-4">Add New User</h3>';
  html += '<form id="addUserForm" class="space-y-4">';
  
  html += '<div class="grid grid-cols-1 md:grid-cols-2 gap-4">';
  
  html += '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Full Name *</label>';
  html += '<input type="text" id="newUserName" required class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white" placeholder="John Smith"></div>';
  
  html += '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Username *</label>';
  html += '<input type="text" id="newUserUsername" required class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white" placeholder="jsmith"></div>';
  
  html += '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Password *</label>';
  html += '<input type="password" id="newUserPassword" required class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white" placeholder="••••••••"></div>';
  
  html += '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Role *</label>';
  html += '<select id="newUserRole" required class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white">';
  html += '<option value="employee">Employee</option>';
  html += '<option value="manager">Manager</option>';
  html += '<option value="admin">Admin</option>';
  html += '</select></div>';
  
  html += '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Region *</label>';
  html += '<select id="newUserRegion" required class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white">';
  Object.keys(REGIONS).forEach(function(key) {
    if (key !== 'all' || key === 'all') {
      html += '<option value="' + key + '">' + REGIONS[key] + '</option>';
    }
  });
  html += '</select></div>';
  
  html += '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">QuickBooks ID</label>';
  html += '<input type="text" id="newUserQBID" class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white" placeholder="Optional"></div>';
  
  html += '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Email</label>';
  html += '<input type="email" id="newUserEmail" class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white" placeholder="john@example.com"></div>';
  
  html += '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Phone</label>';
  html += '<input type="tel" id="newUserPhone" class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white" placeholder="(555) 123-4567"></div>';
  
  html += '</div>';
  
  html += '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Initial Wage Rate ($/hour)</label>';
  html += '<input type="number" id="newUserWage" step="0.01" min="0" class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white" placeholder="25.00"></div>';
  
  html += '<div class="flex gap-3 pt-4">';
  html += '<button type="button" onclick="closeModal(\'addUserModal\')" class="flex-1 py-3 border border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-800 transition font-medium">Cancel</button>';
  html += '<button type="submit" class="flex-1 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition font-medium">Create User</button>';
  html += '</div></form></div>';
  
  modal.innerHTML = html;
  document.body.appendChild(modal);
  
  document.getElementById('addUserForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    var username = document.getElementById('newUserUsername').value.trim().toLowerCase();
    
    // Check if username already exists
    var exists = appData.users.some(function(u) { return u.username.toLowerCase() === username; });
    if (exists) {
      showToast('Username already exists', 'error');
      return;
    }
    
    var newUser = {
      id: Date.now(),
      name: document.getElementById('newUserName').value.trim(),
      username: username,
      password: document.getElementById('newUserPassword').value,
      role: document.getElementById('newUserRole').value,
      region: document.getElementById('newUserRegion').value,
      quickbooksId: document.getElementById('newUserQBID').value.trim(),
      email: document.getElementById('newUserEmail').value.trim(),
      phone: document.getElementById('newUserPhone').value.trim(),
      createdAt: new Date().toISOString(),
      createdBy: currentUser.id
    };
    
    appData.users.push(newUser);
    
    // Add initial wage rate if provided
    var wage = parseFloat(document.getElementById('newUserWage').value);
    if (wage && wage > 0) {
      var wageRate = {
        id: Date.now() + 1,
        userId: newUser.id,
        rate: wage,
        effectiveISO: new Date().toISOString(),
        notes: 'Initial wage rate',
        createdBy: currentUser.id
      };
      appData.wageRates.push(wageRate);
    }
    
    saveData(appData);
    
    if (USE_GOOGLE_SHEETS && GOOGLE_SHEETS_URL) {
      callGoogleAPI('addUser', { payload: JSON.stringify(newUser) })
        .catch(function(err) { console.warn('Failed to sync user:', err); });
    }
    
    closeModal('addUserModal');
    showToast('User created successfully!', 'success');
    renderPage('user-management');
  });
}

// Edit User Modal
function editUser(userId) {
  var user = appData.users.find(function(u) { return u.id === userId; });
  if (!user) {
    showToast('User not found', 'error');
    return;
  }
  
  var modal = document.createElement('div');
  modal.id = 'editUserModal';
  modal.className = 'fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4';
  modal.onclick = function(e) { if (e.target === modal) closeModal('editUserModal'); };
  
  var html = '<div class="glass-card rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto" onclick="event.stopPropagation()">';
  html += '<h3 class="text-xl font-bold text-gray-800 dark:text-white mb-4">Edit User</h3>';
  html += '<form id="editUserForm" class="space-y-4">';
  
  html += '<div class="grid grid-cols-1 md:grid-cols-2 gap-4">';
  
  html += '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Full Name *</label>';
  html += '<input type="text" id="editUserName" required value="' + user.name + '" class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white"></div>';
  
  html += '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Username *</label>';
  html += '<input type="text" id="editUserUsername" required value="' + user.username + '" class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white"></div>';
  
  html += '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">New Password (leave blank to keep current)</label>';
  html += '<input type="password" id="editUserPassword" class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white" placeholder="••••••••"></div>';
  
  html += '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Role *</label>';
  html += '<select id="editUserRole" required class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white">';
  html += '<option value="employee"' + (user.role === 'employee' ? ' selected' : '') + '>Employee</option>';
  html += '<option value="manager"' + (user.role === 'manager' ? ' selected' : '') + '>Manager</option>';
  html += '<option value="admin"' + (user.role === 'admin' ? ' selected' : '') + '>Admin</option>';
  html += '</select></div>';
  
  html += '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Region *</label>';
  html += '<select id="editUserRegion" required class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white">';
  Object.keys(REGIONS).forEach(function(key) {
    html += '<option value="' + key + '"' + (user.region === key ? ' selected' : '') + '>' + REGIONS[key] + '</option>';
  });
  html += '</select></div>';
  
  html += '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">QuickBooks ID</label>';
  html += '<input type="text" id="editUserQBID" value="' + (user.quickbooksId || '') + '" class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white"></div>';
  
  html += '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Email</label>';
  html += '<input type="email" id="editUserEmail" value="' + (user.email || '') + '" class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white"></div>';
  
  html += '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Phone</label>';
  html += '<input type="tel" id="editUserPhone" value="' + (user.phone || '') + '" class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white"></div>';
  
  html += '</div>';
  
  html += '<div class="flex gap-3 pt-4">';
  if (user.id !== currentUser.id) {
    html += '<button type="button" onclick="deleteUser(' + userId + ')" class="px-4 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 transition font-medium">Delete User</button>';
  }
  html += '<button type="button" onclick="closeModal(\'editUserModal\')" class="flex-1 py-3 border border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-800 transition font-medium">Cancel</button>';
  html += '<button type="submit" class="flex-1 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition font-medium">Save Changes</button>';
  html += '</div></form></div>';
  
  modal.innerHTML = html;
  document.body.appendChild(modal);
  
  document.getElementById('editUserForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    user.name = document.getElementById('editUserName').value.trim();
    user.username = document.getElementById('editUserUsername').value.trim().toLowerCase();
    user.role = document.getElementById('editUserRole').value;
    user.region = document.getElementById('editUserRegion').value;
    user.quickbooksId = document.getElementById('editUserQBID').value.trim();
    user.email = document.getElementById('editUserEmail').value.trim();
    user.phone = document.getElementById('editUserPhone').value.trim();
    
    var newPassword = document.getElementById('editUserPassword').value;
    if (newPassword) {
      user.password = newPassword;
    }
    
    saveData(appData);
    
    if (USE_GOOGLE_SHEETS && GOOGLE_SHEETS_URL) {
      callGoogleAPI('updateUser', { payload: JSON.stringify(user) })
        .catch(function(err) { console.warn('Failed to sync user:', err); });
    }
    
    closeModal('editUserModal');
    showToast('User updated successfully!', 'success');
    renderPage('user-management');
  });
}

// Delete User
function deleteUser(userId) {
  var user = appData.users.find(function(u) { return u.id === userId; });
  if (!user) return;
  
  if (!confirm('Are you sure you want to delete ' + user.name + '? This will also remove all their time entries, assignments, and wage history. This action cannot be undone.')) {
    return;
  }
  
  var index = appData.users.findIndex(function(u) { return u.id === userId; });
  if (index !== -1) {
    appData.users.splice(index, 1);
    
    // Remove related data
    appData.timeEntries = appData.timeEntries.filter(function(e) { return e.userId !== userId; });
    appData.projectAssignments = appData.projectAssignments.filter(function(a) { return a.userId !== userId; });
    appData.wageRates = appData.wageRates.filter(function(w) { return w.userId !== userId; });
    appData.shifts = appData.shifts.filter(function(s) { return s.userId !== userId; });
    
    saveData(appData);
    
    if (USE_GOOGLE_SHEETS && GOOGLE_SHEETS_URL) {
      callGoogleAPI('deleteUser', { userId: userId })
        .catch(function(err) { console.warn('Failed to sync deletion:', err); });
    }
    
    closeModal('editUserModal');
    showToast('User deleted successfully', 'success');
    renderPage('user-management');
  }
}

// Manage Wage Rates
function manageWageRates(userId) {
  var user = appData.users.find(function(u) { return u.id === userId; });
  if (!user) {
    showToast('User not found', 'error');
    return;
  }
  
  var userWageRates = appData.wageRates.filter(function(w) { return w.userId === userId; }).sort(function(a, b) {
    return new Date(b.effectiveISO) - new Date(a.effectiveISO);
  });
  
  var modal = document.createElement('div');
  modal.id = 'wageRatesModal';
  modal.className = 'fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4';
  modal.onclick = function(e) { if (e.target === modal) closeModal('wageRatesModal'); };
  
  var html = '<div class="glass-card rounded-xl p-6 w-full max-w-3xl max-h-[90vh] overflow-y-auto" onclick="event.stopPropagation()">';
  html += '<h3 class="text-xl font-bold text-gray-800 dark:text-white mb-2">Wage Rate History</h3>';
  html += '<p class="text-gray-600 dark:text-gray-400 mb-6">' + user.name + '</p>';
  
  // Current Wage
  var currentWage = getCurrentWageRate(userId);
  if (currentWage) {
    html += '<div class="glass-card bg-green-50 dark:bg-green-900/20 border-2 border-green-500 rounded-xl p-4 mb-6">';
    html += '<p class="text-sm text-green-700 dark:text-green-300 mb-1">Current Wage Rate</p>';
    html += '<p class="text-3xl font-bold text-green-600 dark:text-green-400">$' + currentWage.toFixed(2) + '/hour</p>';
    html += '</div>';
  }
  
  // Add New Wage Rate Form
  html += '<div class="glass-card rounded-xl p-4 mb-6">';
  html += '<h4 class="font-semibold text-gray-800 dark:text-white mb-3">Add New Wage Rate</h4>';
  html += '<form id="addWageRateForm" class="grid grid-cols-1 md:grid-cols-3 gap-3">';
  html += '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Rate ($/hour) *</label>';
  html += '<input type="number" id="newWageRate" step="0.01" min="0" required class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white" placeholder="25.00"></div>';
  html += '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Effective Date *</label>';
  html += '<input type="date" id="newWageEffective" required value="' + new Date().toISOString().split('T')[0] + '" class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white"></div>';
  html += '<div class="flex items-end"><button type="submit" class="w-full px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition font-medium">Add Rate</button></div>';
  html += '</form></div>';
  
  // Wage History
  if (userWageRates.length > 0) {
    html += '<div class="glass-card rounded-xl p-4 mb-6">';
    html += '<h4 class="font-semibold text-gray-800 dark:text-white mb-3">Wage History (' + userWageRates.length + ')</h4>';
    html += '<div class="space-y-2 max-h-60 overflow-y-auto">';
    
    userWageRates.forEach(function(wage, index) {
      var effectiveDate = new Date(wage.effectiveISO);
      var isCurrent = index === 0;
      
      html += '<div class="flex justify-between items-center p-3 bg-gray-50 dark:bg-slate-800 rounded-lg ' + (isCurrent ? 'border-2 border-green-500' : '') + '">';
      html += '<div class="flex-1">';
      html += '<p class="font-semibold text-lg text-gray-800 dark:text-white">$' + wage.rate.toFixed(2) + '/hour</p>';
      html += '<p class="text-xs text-gray-500 dark:text-gray-400">Effective: ' + effectiveDate.toLocaleDateString() + '</p>';
      if (wage.notes) html += '<p class="text-xs text-gray-600 dark:text-gray-400 mt-1">' + wage.notes + '</p>';
      html += '</div>';
      if (isCurrent) {
        html += '<span class="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 px-3 py-1 rounded-full text-xs font-medium">CURRENT</span>';
      }
      html += '</div>';
    });
    
    html += '</div></div>';
  }
  
  html += '<div class="flex gap-3">';
  html += '<button onclick="closeModal(\'wageRatesModal\')" class="flex-1 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition font-medium">Close</button>';
  html += '</div>';
  
  html += '</div>';
  
  modal.innerHTML = html;
  document.body.appendChild(modal);
  
  document.getElementById('addWageRateForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    var rate = parseFloat(document.getElementById('newWageRate').value);
    var effective = document.getElementById('newWageEffective').value;
    
    var wageRate = {
      id: Date.now(),
      userId: userId,
      rate: rate,
      effectiveISO: new Date(effective).toISOString(),
      notes: 'Wage adjustment',
      createdBy: currentUser.id,
      createdAt: new Date().toISOString()
    };
    
    appData.wageRates.push(wageRate);
    saveData(appData);
    
    if (USE_GOOGLE_SHEETS && GOOGLE_SHEETS_URL) {
      callGoogleAPI('addWageRate', { payload: JSON.stringify(wageRate) })
        .catch(function(err) { console.warn('Failed to sync wage rate:', err); });
    }
    
    showToast('Wage rate added successfully!', 'success');
    closeModal('wageRatesModal');
    manageWageRates(userId);
  });
}

// View User Details
function viewUserDetails(userId) {
  var user = appData.users.find(function(u) { return u.id === userId; });
  if (!user) {
    showToast('User not found', 'error');
    return;
  }
  
  var modal = document.createElement('div');
  modal.id = 'userDetailsModal';
  modal.className = 'fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4';
  modal.onclick = function(e) { if (e.target === modal) closeModal('userDetailsModal'); };
  
  var currentWage = getCurrentWageRate(userId);
  var assignments = appData.projectAssignments.filter(function(a) { return a.userId === userId; });
  var timeEntries = appData.timeEntries.filter(function(e) { return e.userId === userId; });
  var totalHours = timeEntries.filter(function(e) { return e.status === 'approved'; }).reduce(function(sum, e) { return sum + e.hours; }, 0);
  var totalEarned = timeEntries.filter(function(e) { return e.status === 'approved'; }).reduce(function(sum, e) { return sum + (e.hours * e.wageRate); }, 0);
  var pendingHours = timeEntries.filter(function(e) { return e.status === 'pending'; }).reduce(function(sum, e) { return sum + e.hours; }, 0);
  
  var html = '<div class="glass-card rounded-xl p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto" onclick="event.stopPropagation()">';
  html += '<div class="flex justify-between items-start mb-6">';
  html += '<div class="flex items-center gap-4">';
  html += '<div class="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-white flex items-center justify-center text-3xl font-bold shadow-lg">' + getInitials(user.name) + '</div>';
  html += '<div><h3 class="text-2xl font-bold text-gray-800 dark:text-white">' + user.name + '</h3>';
  html += '<p class="text-gray-600 dark:text-gray-400 capitalize">' + user.role + ' • ' + getRegionName(user.region) + '</p></div>';
  html += '</div>';
  html += '<button onclick="closeModal(\'userDetailsModal\')" class="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 text-2xl">&times;</button>';
  html += '</div>';
  
  // Stats Cards
  html += '<div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">';
  html += '<div class="glass-card p-4 border-l-4 border-purple-500"><p class="text-sm text-gray-500 dark:text-gray-400 mb-1">Projects</p><p class="text-2xl font-bold text-gray-800 dark:text-white">' + assignments.length + '</p></div>';
  html += '<div class="glass-card p-4 border-l-4 border-green-500"><p class="text-sm text-gray-500 dark:text-gray-400 mb-1">Total Hours</p><p class="text-2xl font-bold text-gray-800 dark:text-white">' + totalHours.toFixed(1) + '</p></div>';
  html += '<div class="glass-card p-4 border-l-4 border-blue-500"><p class="text-sm text-gray-500 dark:text-gray-400 mb-1">Total Earned</p><p class="text-2xl font-bold text-gray-800 dark:text-white">$' + totalEarned.toFixed(0) + '</p></div>';
  html += '<div class="glass-card p-4 border-l-4 border-orange-500"><p class="text-sm text-gray-500 dark:text-gray-400 mb-1">Pending</p><p class="text-2xl font-bold text-gray-800 dark:text-white">' + pendingHours.toFixed(1) + 'h</p></div>';
  html += '</div>';
  
  // User Info
  html += '<div class="glass-card p-6 mb-6">';
  html += '<h4 class="font-semibold text-lg text-gray-800 dark:text-white mb-4">User Information</h4>';
  html += '<div class="grid grid-cols-1 md:grid-cols-2 gap-4">';
  html += '<div><p class="text-sm text-gray-500 dark:text-gray-400 mb-1">Username</p><p class="font-medium text-gray-800 dark:text-white">' + user.username + '</p></div>';
  html += '<div><p class="text-sm text-gray-500 dark:text-gray-400 mb-1">User ID</p><p class="font-medium text-gray-800 dark:text-white">' + user.id + '</p></div>';
  if (user.email) {
    html += '<div><p class="text-sm text-gray-500 dark:text-gray-400 mb-1">Email</p><p class="font-medium text-gray-800 dark:text-white">' + user.email + '</p></div>';
  }
  if (user.phone) {
    html += '<div><p class="text-sm text-gray-500 dark:text-gray-400 mb-1">Phone</p><p class="font-medium text-gray-800 dark:text-white">' + user.phone + '</p></div>';
  }
  if (user.quickbooksId) {
    html += '<div><p class="text-sm text-gray-500 dark:text-gray-400 mb-1">QuickBooks ID</p><p class="font-medium text-gray-800 dark:text-white">' + user.quickbooksId + '</p></div>';
  }
  if (currentWage) {
    html += '<div><p class="text-sm text-gray-500 dark:text-gray-400 mb-1">Current Wage</p><p class="font-medium text-green-600 dark:text-green-400 text-xl">$' + currentWage.toFixed(2) + '/hour</p></div>';
  }
  html += '</div></div>';
  
  // Assigned Projects
  if (assignments.length > 0) {
    html += '<div class="glass-card p-6 mb-6">';
    html += '<h4 class="font-semibold text-lg text-gray-800 dark:text-white mb-4">Assigned Projects (' + assignments.length + ')</h4>';
    html += '<div class="grid grid-cols-1 md:grid-cols-2 gap-3">';
    
    assignments.forEach(function(assignment) {
      var project = appData.projects.find(function(p) { return p.id === assignment.projectId; });
      if (project) {
        var typeInfo = getProjectTypeInfo(project.type);
        var statusInfo = getProjectStatusInfo(project.status);
        var projectHours = timeEntries.filter(function(e) { return e.projectId === project.id && e.status === 'approved'; }).reduce(function(sum, e) { return sum + e.hours; }, 0);
        
        html += '<div class="flex items-center gap-3 p-3 bg-gray-50 dark:bg-slate-800 rounded-lg">';
        html += '<span class="text-2xl">' + typeInfo.icon + '</span>';
        html += '<div class="flex-1"><p class="font-medium text-gray-800 dark:text-white">' + project.name + '</p>';
        html += '<div class="flex gap-2 items-center mt-1"><span class="' + statusInfo.color + ' px-2 py-0.5 rounded-full text-xs font-medium">' + statusInfo.label + '</span>';
        html += '<span class="text-xs text-gray-500 dark:text-gray-400">' + projectHours.toFixed(1) + 'h logged</span></div>';
        html += '</div></div>';
      }
    });
    
    html += '</div></div>';
  }
  
  // Action Buttons
  html += '<div class="flex gap-3">';
  html += '<button onclick="editUser(' + userId + ')" class="flex-1 px-4 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition font-medium">Edit User</button>';
  html += '<button onclick="manageWageRates(' + userId + ')" class="flex-1 px-4 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition font-medium">Manage Wages</button>';
  html += '<button onclick="closeModal(\'userDetailsModal\')" class="px-4 py-3 border border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-800 transition font-medium">Close</button>';
  html += '</div>';
  
  html += '</div>';
  
  modal.innerHTML = html;
  document.body.appendChild(modal);
}

// ================== REPORTS ==================
function renderReports(content) {
  if (currentUser.role === 'employee') {
    content.innerHTML = '<div class="glass-card rounded-xl p-8 text-center"><p class="text-red-500 text-lg">⛔ Access denied.</p></div>';
    return;
  }
  
  var isAdmin = currentUser.role === 'admin';
  var reportType = window.currentReportType || 'summary';
  
  var html = '<div class="mb-6">';
  html += '<h2 class="text-2xl font-bold text-gray-800 dark:text-white mb-2">Reports & Analytics</h2>';
  html += '<p class="text-gray-600 dark:text-gray-400">Generate detailed reports and analyze workforce data</p>';
  html += '</div>';
  
  // Report Type Tabs
  html += '<div class="glass-card rounded-xl p-4 mb-6 shadow-lg">';
  html += '<div class="flex flex-wrap gap-2">';
  html += '<button onclick="switchReportType(\'summary\')" class="px-4 py-2 rounded-lg font-medium transition ' + (reportType === 'summary' ? 'bg-blue-500 text-white' : 'bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-gray-300') + '">📊 Summary</button>';
  html += '<button onclick="switchReportType(\'timesheet\')" class="px-4 py-2 rounded-lg font-medium transition ' + (reportType === 'timesheet' ? 'bg-blue-500 text-white' : 'bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-gray-300') + '">⏱️ Timesheets</button>';
  html += '<button onclick="switchReportType(\'project\')" class="px-4 py-2 rounded-lg font-medium transition ' + (reportType === 'project' ? 'bg-blue-500 text-white' : 'bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-gray-300') + '">📁 Projects</button>';
  html += '<button onclick="switchReportType(\'employee\')" class="px-4 py-2 rounded-lg font-medium transition ' + (reportType === 'employee' ? 'bg-blue-500 text-white' : 'bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-gray-300') + '">👤 Employees</button>';
  html += '<button onclick="switchReportType(\'payroll\')" class="px-4 py-2 rounded-lg font-medium transition ' + (reportType === 'payroll' ? 'bg-blue-500 text-white' : 'bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-gray-300') + '">💰 Payroll</button>';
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
  }
  
  content.innerHTML = html;
}

// [The rest of the report rendering functions from previous response go here]
// renderSummaryReport, renderTimesheetReport, renderProjectReport, renderEmployeeReport, renderPayrollReport
// switchReportType, updateTimesheetDateRange, updatePayrollDateRange, exportTimesheetReport, exportPayrollReport
// getFirstDayOfMonth, getLastDayOfMonth

// Export functions
window.renderUserManagement = renderUserManagement;
window.showAddUserModal = showAddUserModal;
window.editUser = editUser;
window.deleteUser = deleteUser;
window.manageWageRates = manageWageRates;
window.viewUserDetails = viewUserDetails;
window.renderReports = renderReports;