// ================== MY ACCOUNT PAGE ==================

function renderMyAccount(content) {
  if (!currentUser) {
    content.innerHTML = '<div class="glass-card rounded-xl p-8 text-center"><p class="text-red-500 text-lg">⛔ Please log in to view your account.</p></div>';
    return;
  }
  
  // Get user's stats
  var myTimeEntries = appData.timeEntries.filter(function(e) { return e.userId === currentUser.id; });
  var totalHours = myTimeEntries.filter(function(e) { return e.status === 'approved'; }).reduce(function(sum, e) { return sum + e.hours; }, 0);
  var pendingHours = myTimeEntries.filter(function(e) { return e.status === 'pending'; }).reduce(function(sum, e) { return sum + e.hours; }, 0);
  var totalEarnings = myTimeEntries.filter(function(e) { return e.status === 'approved'; }).reduce(function(sum, e) { return sum + (e.hours * e.wageRate); }, 0);
  
  var myProjects = [];
  if (currentUser.role === 'employee') {
    var myAssignments = appData.projectAssignments.filter(function(a) { return a.userId === currentUser.id; });
    var myProjectIds = myAssignments.map(function(a) { return a.projectId; });
    myProjects = appData.projects.filter(function(p) { return myProjectIds.indexOf(p.id) !== -1; });
  } else {
    myProjects = appData.projects;
  }
  
  var myShifts = appData.shifts.filter(function(s) { return s.userId === currentUser.id && s.status === 'closed'; });
  var currentWageRate = getCurrentWageRate(currentUser.id);
  
  var html = '<div class="max-w-4xl mx-auto">';
  
  // Header
  html += '<div class="mb-6">';
  html += '<h2 class="text-2xl font-bold text-gray-800 dark:text-white">My Account</h2>';
  html += '<p class="text-gray-600 dark:text-gray-400">Manage your profile and account settings</p>';
  html += '</div>';
  
  // Profile Card
  html += '<div class="glass-card rounded-xl p-6 shadow-lg mb-6">';
  html += '<div class="flex items-center gap-6 mb-6">';
  html += '<div class="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-white flex items-center justify-center font-bold text-3xl shadow-lg">' + getInitials(currentUser.name) + '</div>';
  html += '<div class="flex-1">';
  html += '<h3 class="text-2xl font-bold text-gray-800 dark:text-white mb-1">' + currentUser.name + '</h3>';
  html += '<p class="text-gray-600 dark:text-gray-400 mb-2">' + currentUser.email + '</p>';
  html += '<div class="flex flex-wrap gap-2">';
  
  // Role badge
  var roleColors = {
    'admin': 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
    'manager': 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
    'employee': 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'
  };
  var roleIcons = {
    'admin': '👑',
    'manager': '👔',
    'employee': '👷'
  };
  
  html += '<span class="' + roleColors[currentUser.role] + ' px-3 py-1 rounded-full text-sm font-medium">' + roleIcons[currentUser.role] + ' ' + currentUser.role.charAt(0).toUpperCase() + currentUser.role.slice(1) + '</span>';
  html += '<span class="bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300 px-3 py-1 rounded-full text-sm font-medium">📍 ' + getRegionName(currentUser.region) + '</span>';
  
  if (currentWageRate) {
    html += '<span class="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 px-3 py-1 rounded-full text-sm font-medium">💰 $' + currentWageRate.toFixed(2) + '/hr</span>';
  }
  
  html += '</div>';
  html += '</div>';
  html += '<button onclick="showEditProfileModal()" class="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition font-medium shadow-md">✏️ Edit Profile</button>';
  html += '</div>';
  
  // Account Details
  html += '<div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">';
  html += '<div><p class="text-sm text-gray-500 dark:text-gray-400 mb-1">User ID</p><p class="font-medium text-gray-800 dark:text-white">#' + currentUser.id + '</p></div>';
  html += '<div><p class="text-sm text-gray-500 dark:text-gray-400 mb-1">Phone</p><p class="font-medium text-gray-800 dark:text-white">' + (currentUser.phone || 'Not provided') + '</p></div>';
  
  if (currentUser.joinDate) {
    html += '<div><p class="text-sm text-gray-500 dark:text-gray-400 mb-1">Join Date</p><p class="font-medium text-gray-800 dark:text-white">' + new Date(currentUser.joinDate).toLocaleDateString() + '</p></div>';
  }
  
  html += '<div><p class="text-sm text-gray-500 dark:text-gray-400 mb-1">Account Status</p><p class="font-medium text-green-600 dark:text-green-400">✓ Active</p></div>';
  html += '</div>';
  
  html += '</div>';
  
  // Statistics Cards (Employee only)
  if (currentUser.role === 'employee') {
    html += '<div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">';
    html += '<div class="glass-card rounded-xl p-4 border-l-4 border-blue-500"><p class="text-sm text-gray-500 dark:text-gray-400 mb-1">Total Hours</p><p class="text-2xl font-bold text-gray-800 dark:text-white">' + totalHours.toFixed(1) + '</p></div>';
    html += '<div class="glass-card rounded-xl p-4 border-l-4 border-orange-500"><p class="text-sm text-gray-500 dark:text-gray-400 mb-1">Pending</p><p class="text-2xl font-bold text-gray-800 dark:text-white">' + pendingHours.toFixed(1) + 'h</p></div>';
    html += '<div class="glass-card rounded-xl p-4 border-l-4 border-green-500"><p class="text-sm text-gray-500 dark:text-gray-400 mb-1">Earnings</p><p class="text-2xl font-bold text-gray-800 dark:text-white">$' + totalEarnings.toFixed(0) + '</p></div>';
    html += '<div class="glass-card rounded-xl p-4 border-l-4 border-purple-500"><p class="text-sm text-gray-500 dark:text-gray-400 mb-1">Projects</p><p class="text-2xl font-bold text-gray-800 dark:text-white">' + myProjects.length + '</p></div>';
    html += '</div>';
  }
  
  // Security Section
  html += '<div class="glass-card rounded-xl p-6 shadow-lg mb-6">';
  html += '<div class="flex justify-between items-center mb-4">';
  html += '<div><h3 class="text-lg font-semibold text-gray-800 dark:text-white mb-1">Security</h3>';
  html += '<p class="text-sm text-gray-600 dark:text-gray-400">Manage your password and security settings</p></div>';
  html += '<button onclick="showChangePasswordModal()" class="px-6 py-3 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition font-medium shadow-md">🔒 Change Password</button>';
  html += '</div>';
  
  html += '<div class="bg-gray-50 dark:bg-slate-800 rounded-lg p-4">';
  html += '<div class="flex items-start gap-3">';
  html += '<div class="text-2xl">🔐</div>';
  html += '<div class="flex-1">';
  html += '<p class="font-medium text-gray-800 dark:text-white mb-1">Password</p>';
  html += '<p class="text-sm text-gray-600 dark:text-gray-400">Last changed: ' + (currentUser.lastPasswordChange ? new Date(currentUser.lastPasswordChange).toLocaleDateString() : 'Never') + '</p>';
  html += '<p class="text-xs text-gray-500 dark:text-gray-500 mt-2">Keep your password secure and change it regularly</p>';
  html += '</div>';
  html += '</div>';
  html += '</div>';
  html += '</div>';
  
  // Wage History (Employee only)
  if (currentUser.role === 'employee' && currentUser.wageHistory && currentUser.wageHistory.length > 0) {
    html += '<div class="glass-card rounded-xl p-6 shadow-lg mb-6">';
    html += '<h3 class="text-lg font-semibold text-gray-800 dark:text-white mb-4">Wage History</h3>';
    html += '<div class="overflow-x-auto">';
    html += '<table class="w-full"><thead class="bg-gray-50 dark:bg-slate-800"><tr>';
    html += '<th class="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400">Effective Date</th>';
    html += '<th class="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400">Wage Rate</th>';
    html += '<th class="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400">Status</th>';
    html += '</tr></thead><tbody class="divide-y divide-gray-100 dark:divide-slate-700">';
    
    var sortedWages = currentUser.wageHistory.slice().sort(function(a, b) { return new Date(b.effectiveDate) - new Date(a.effectiveDate); });
    
    sortedWages.forEach(function(wage, index) {
      var isCurrent = index === 0;
      html += '<tr class="hover:bg-gray-50 dark:hover:bg-slate-800/50">';
      html += '<td class="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">' + new Date(wage.effectiveDate).toLocaleDateString() + '</td>';
      html += '<td class="px-4 py-3 text-sm font-semibold text-gray-800 dark:text-white">$' + wage.rate.toFixed(2) + '/hr</td>';
      html += '<td class="px-4 py-3">' + (isCurrent ? '<span class="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 px-2 py-1 rounded-full text-xs font-medium">Current</span>' : '<span class="text-xs text-gray-500">Previous</span>') + '</td>';
      html += '</tr>';
    });
    
    html += '</tbody></table></div></div>';
  }
  
  // Recent Activity (Employee only)
  if (currentUser.role === 'employee') {
    var recentEntries = myTimeEntries.sort(function(a, b) { return new Date(b.date) - new Date(a.date); }).slice(0, 5);
    
    if (recentEntries.length > 0) {
      html += '<div class="glass-card rounded-xl p-6 shadow-lg mb-6">';
      html += '<h3 class="text-lg font-semibold text-gray-800 dark:text-white mb-4">Recent Time Entries</h3>';
      html += '<div class="space-y-3">';
      
      recentEntries.forEach(function(entry) {
        var project = appData.projects.find(function(p) { return p.id === entry.projectId; });
        var statusColors = {
          'pending': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
          'approved': 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
          'rejected': 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
        };
        
        html += '<div class="flex justify-between items-center p-3 bg-gray-50 dark:bg-slate-800 rounded-lg">';
        html += '<div class="flex-1">';
        html += '<p class="font-medium text-gray-800 dark:text-white">' + (project ? project.name : 'Unknown Project') + '</p>';
        html += '<p class="text-sm text-gray-600 dark:text-gray-400">' + new Date(entry.date).toLocaleDateString() + ' • ' + entry.hours.toFixed(2) + ' hours</p>';
        html += '</div>';
        html += '<span class="' + statusColors[entry.status] + ' px-3 py-1 rounded-full text-xs font-medium uppercase">' + entry.status + '</span>';
        html += '</div>';
      });
      
      html += '</div>';
      html += '<div class="text-center mt-4">';
      html += '<button onclick="renderPage(\'my-hours\')" class="text-blue-500 hover:text-blue-600 dark:text-blue-400 dark:hover:text-blue-300 text-sm font-medium">View All Time Entries →</button>';
      html += '</div>';
      html += '</div>';
    }
  }
  
  // Danger Zone (Admin/Manager only)
  if (currentUser.role === 'admin' || currentUser.role === 'manager') {
    html += '<div class="glass-card rounded-xl p-6 shadow-lg border-2 border-red-200 dark:border-red-800">';
    html += '<h3 class="text-lg font-semibold text-red-600 dark:text-red-400 mb-2">⚠️ Danger Zone</h3>';
    html += '<p class="text-sm text-gray-600 dark:text-gray-400 mb-4">These actions cannot be undone. Please proceed with caution.</p>';
    html += '<button onclick="requestAccountDeletion()" class="px-6 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 transition font-medium">Delete Account</button>';
    html += '</div>';
  } else {
    // Info message for employees
    html += '<div class="glass-card rounded-xl p-6 shadow-lg border-2 border-gray-200 dark:border-slate-700">';
    html += '<h3 class="text-lg font-semibold text-gray-800 dark:text-white mb-2">ℹ️ Account Information</h3>';
    html += '<p class="text-sm text-gray-600 dark:text-gray-400 mb-3">If you need to delete your account or make administrative changes, please contact your manager or administrator.</p>';
    html += '<div class="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">';
    html += '<span>📧</span>';
    html += '<span>Contact support for account-related requests</span>';
    html += '</div>';
    html += '</div>';
  }
  
  html += '</div>';
  
  content.innerHTML = html;
}

// Edit Profile Modal
function showEditProfileModal() {
  var modal = document.createElement('div');
  modal.id = 'editProfileModal';
  modal.className = 'fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4';
  modal.onclick = function(e) { if (e.target === modal) closeModal('editProfileModal'); };
  
  var html = '<div class="glass-card rounded-xl p-6 w-full max-w-md" onclick="event.stopPropagation()">';
  html += '<h3 class="text-xl font-bold text-gray-800 dark:text-white mb-4">Edit Profile</h3>';
  html += '<form id="editProfileForm" class="space-y-4">';
  
  html += '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Full Name</label>';
  html += '<input type="text" id="editProfileName" value="' + currentUser.name + '" required class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white"></div>';
  
  html += '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Email</label>';
  html += '<input type="email" id="editProfileEmail" value="' + currentUser.email + '" required class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white"></div>';
  
  html += '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Phone</label>';
  html += '<input type="tel" id="editProfilePhone" value="' + (currentUser.phone || '') + '" placeholder="(555) 123-4567" class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white"></div>';
  
  html += '<div class="flex gap-3 pt-4">';
  html += '<button type="button" onclick="closeModal(\'editProfileModal\')" class="flex-1 py-3 border border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-800 transition font-medium">Cancel</button>';
  html += '<button type="submit" class="flex-1 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition font-medium">Save Changes</button>';
  html += '</div></form></div>';
  
  modal.innerHTML = html;
  document.body.appendChild(modal);
  
  document.getElementById('editProfileForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    var newName = document.getElementById('editProfileName').value.trim();
    var newEmail = document.getElementById('editProfileEmail').value.trim();
    var newPhone = document.getElementById('editProfilePhone').value.trim();
    
    // Check if email is already taken by another user
    var emailTaken = appData.users.some(function(u) { 
      return u.email.toLowerCase() === newEmail.toLowerCase() && u.id !== currentUser.id; 
    });
    
    if (emailTaken) {
      showToast('Email is already in use by another account', 'error');
      return;
    }
    
    // Update user
    currentUser.name = newName;
    currentUser.email = newEmail;
    currentUser.phone = newPhone;
    currentUser.updatedAt = new Date().toISOString();
    
    // Update in appData
    var userIndex = appData.users.findIndex(function(u) { return u.id === currentUser.id; });
    if (userIndex !== -1) {
      appData.users[userIndex] = currentUser;
    }
    
    saveData(appData);
    
    if (USE_GOOGLE_SHEETS && GOOGLE_SHEETS_URL) {
      callGoogleAPI('updateUser', { payload: JSON.stringify(currentUser) })
        .catch(function(err) { console.warn('Failed to sync user update:', err); });
    }
    
    closeModal('editProfileModal');
    showToast('Profile updated successfully!', 'success');
    refreshCurrentPage();
  });
}

// Change Password Modal
function showChangePasswordModal() {
  var modal = document.createElement('div');
  modal.id = 'changePasswordModal';
  modal.className = 'fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4';
  modal.onclick = function(e) { if (e.target === modal) closeModal('changePasswordModal'); };
  
  var html = '<div class="glass-card rounded-xl p-6 w-full max-w-md" onclick="event.stopPropagation()">';
  html += '<h3 class="text-xl font-bold text-gray-800 dark:text-white mb-4">🔒 Change Password</h3>';
  html += '<p class="text-sm text-gray-600 dark:text-gray-400 mb-4">Please enter your current password and choose a new one.</p>';
  html += '<form id="changePasswordForm" class="space-y-4">';
  
  html += '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Current Password</label>';
  html += '<input type="password" id="currentPassword" required autocomplete="current-password" class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white" placeholder="Enter current password"></div>';
  
  html += '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">New Password</label>';
  html += '<input type="password" id="newPassword" required autocomplete="new-password" minlength="6" class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white" placeholder="Enter new password (min 6 characters)"></div>';
  
  html += '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Confirm New Password</label>';
  html += '<input type="password" id="confirmPassword" required autocomplete="new-password" minlength="6" class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white" placeholder="Confirm new password"></div>';
  
  html += '<div class="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">';
  html += '<p class="text-xs text-blue-800 dark:text-blue-300"><strong>Password Requirements:</strong></p>';
  html += '<ul class="text-xs text-blue-700 dark:text-blue-400 mt-1 ml-4 list-disc">';
  html += '<li>At least 6 characters long</li>';
  html += '<li>Must match confirmation</li>';
  html += '</ul></div>';
  
  html += '<div class="flex gap-3 pt-4">';
  html += '<button type="button" onclick="closeModal(\'changePasswordModal\')" class="flex-1 py-3 border border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-800 transition font-medium">Cancel</button>';
  html += '<button type="submit" class="flex-1 py-3 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition font-medium">Change Password</button>';
  html += '</div></form></div>';
  
  modal.innerHTML = html;
  document.body.appendChild(modal);
  
  document.getElementById('changePasswordForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    var currentPassword = document.getElementById('currentPassword').value;
    var newPassword = document.getElementById('newPassword').value;
    var confirmPassword = document.getElementById('confirmPassword').value;
    
    // Verify current password
    if (currentPassword !== currentUser.password) {
      showToast('Current password is incorrect', 'error');
      return;
    }
    
    // Check if new password matches confirmation
    if (newPassword !== confirmPassword) {
      showToast('New passwords do not match', 'error');
      return;
    }
    
    // Check minimum length
    if (newPassword.length < 6) {
      showToast('Password must be at least 6 characters long', 'error');
      return;
    }
    
    // Check if new password is different from current
    if (newPassword === currentPassword) {
      showToast('New password must be different from current password', 'warning');
      return;
    }
    
    // Update password
    currentUser.password = newPassword;
    currentUser.lastPasswordChange = new Date().toISOString();
    currentUser.updatedAt = new Date().toISOString();
    
    // Update in appData
    var userIndex = appData.users.findIndex(function(u) { return u.id === currentUser.id; });
    if (userIndex !== -1) {
      appData.users[userIndex] = currentUser;
    }
    
    saveData(appData);
    
    if (USE_GOOGLE_SHEETS && GOOGLE_SHEETS_URL) {
      callGoogleAPI('updateUser', { payload: JSON.stringify(currentUser) })
        .catch(function(err) { console.warn('Failed to sync password change:', err); });
    }
    
    closeModal('changePasswordModal');
    showToast('Password changed successfully!', 'success');
    
    // Clear form fields
    document.getElementById('changePasswordForm').reset();
  });
}

// Request Account Deletion (Admin/Manager only)
function requestAccountDeletion() {
  // Check if user is admin or manager
  if (currentUser.role !== 'admin' && currentUser.role !== 'manager') {
    showToast('Only administrators and managers can delete accounts', 'error');
    return;
  }
  
  var confirmation = prompt('⚠️ WARNING: This will permanently delete your account and all associated data.\n\nType "DELETE MY ACCOUNT" to confirm:');
  
  if (confirmation !== 'DELETE MY ACCOUNT') {
    if (confirmation !== null) {
      showToast('Account deletion cancelled', 'info');
    }
    return;
  }
  
  var finalConfirm = confirm('This is your final warning. Are you absolutely sure you want to delete your account? This action CANNOT be undone.');
  
  if (!finalConfirm) {
    showToast('Account deletion cancelled', 'info');
    return;
  }
  
  // For now, just log out the user and mark as inactive
  // In a real system, you'd want admin approval for account deletion
  showToast('Account deletion request submitted. Please contact your administrator.', 'warning');
  
  // Optionally mark account as inactive
  currentUser.status = 'deletion-requested';
  currentUser.deletionRequestedAt = new Date().toISOString();
  
  var userIndex = appData.users.findIndex(function(u) { return u.id === currentUser.id; });
  if (userIndex !== -1) {
    appData.users[userIndex] = currentUser;
  }
  
  saveData(appData);
  
  // Log out after 2 seconds
  setTimeout(function() {
    logout();
  }, 2000);
}

// Helper function to get initials
function getInitials(name) {
  if (!name) return '?';
  var parts = name.trim().split(' ');
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

// ================== GLOBAL EXPORTS ==================
window.renderMyAccount = renderMyAccount;
window.showEditProfileModal = showEditProfileModal;
window.showChangePasswordModal = showChangePasswordModal;
window.requestAccountDeletion = requestAccountDeletion;

console.log('Account module loaded');