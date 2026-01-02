// ================== AUTHENTICATION SYSTEM ==================

// Initialize login form
document.addEventListener('DOMContentLoaded', function() {
  var loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', handleLogin);
  }
});

// Handle login
function handleLogin(e) {
  e.preventDefault();
  
  var username = document.getElementById('loginUsername').value.trim();
  var password = document.getElementById('loginPassword').value;
  
  if (!username || !password) {
    showToast('Please enter both username and password', 'error');
    return;
  }
  
  console.log('Attempting login for:', username);
  
  // Show loading
  showLoading();
  
  // First try to sync with Google Sheets, then authenticate
  if (USE_GOOGLE_SHEETS && GOOGLE_SHEETS_URL) {
    console.log('Syncing with Google Sheets before login...');
    syncWithGoogleSheets()
      .then(function() {
        console.log('Sync complete, proceeding with authentication');
        authenticateUser(username, password);
      })
      .catch(function(error) {
        console.warn('Google Sheets sync failed, using local data:', error);
        showToast('Using offline mode', 'warning');
        authenticateUser(username, password);
      });
  } else {
    console.log('Google Sheets disabled, using local storage only');
    setTimeout(function() {
      authenticateUser(username, password);
    }, 300);
  }
}

// Sync with Google Sheets
function syncWithGoogleSheets() {
  return new Promise(function(resolve, reject) {
    if (!USE_GOOGLE_SHEETS || !GOOGLE_SHEETS_URL) {
      reject(new Error('Google Sheets not configured'));
      return;
    }
    
    console.log('Fetching data from Google Sheets...');
    console.log('Google Sheets URL:', GOOGLE_SHEETS_URL);
    
    callGoogleAPI('getAllData')
      .then(function(result) {
        console.log('Raw response from Google Sheets:', result);
        
        if (!result) {
          console.error('No response from Google Sheets');
          reject(new Error('No response from Google Sheets'));
          return;
        }
        
        // Handle different response formats
        var data = null;
        
        // Format 1: { ok: true, data: {...} } - YOUR FORMAT
        if (result.ok && result.data) {
          data = result.data;
          console.log('✓ Using Format 1: result.data (ok: true)');
        }
        // Format 2: { success: true, data: {...} }
        else if (result.success && result.data) {
          data = result.data;
          console.log('✓ Using Format 2: result.data (success: true)');
        }
        // Format 3: Direct data object with users array
        else if (result.users) {
          data = result;
          console.log('✓ Using Format 3: direct result');
        }
        // Format 4: Nested result
        else if (result.result) {
          data = result.result;
          console.log('✓ Using Format 4: result.result');
        }
        // Format 5: Just has data property
        else if (result.data) {
          data = result.data;
          console.log('✓ Using Format 5: result.data (no ok/success check)');
        }
        
        if (data) {
          console.log('✓ Data received from Google Sheets');
          console.log('Data structure keys:', Object.keys(data));
          
          // Parse and save the data
          var syncedData = {
            users: data.users || [],
            projects: data.projects || [],
            timeEntries: data.timeEntries || [],
            projectAssignments: data.projectAssignments || [],
            shifts: data.shifts || [],
            wageRates: data.wageRates || [],
            projectRequests: data.projectRequests || []
          };
          
          console.log('Synced data counts:', {
            users: syncedData.users.length,
            projects: syncedData.projects.length,
            timeEntries: syncedData.timeEntries.length,
            projectAssignments: syncedData.projectAssignments.length,
            shifts: syncedData.shifts.length,
            wageRates: syncedData.wageRates.length,
            projectRequests: syncedData.projectRequests.length
          });
          
          // Log first user for debugging
          if (syncedData.users.length > 0) {
            console.log('✓ Sample user from Google Sheets:', {
              id: syncedData.users[0].id,
              username: syncedData.users[0].username,
              name: syncedData.users[0].name,
              role: syncedData.users[0].role,
              hasPassword: !!syncedData.users[0].password
            });
          } else {
            console.warn('⚠️ No users found in synced data!');
          }
          
          // Save to localStorage with passwords for authentication
          localStorage.setItem(STORAGE_KEYS.APP_DATA, JSON.stringify(syncedData));
          localStorage.setItem(STORAGE_KEYS.LAST_SYNC, new Date().toISOString());
          appData = syncedData;
          
          resolve(syncedData);
        } else {
          console.error('❌ Could not parse data from response.');
          console.error('Response keys:', Object.keys(result));
          console.error('Full response:', result);
          reject(new Error('No valid data in response'));
        }
      })
      .catch(function(error) {
        console.error('❌ Failed to sync with Google Sheets:', error);
        reject(error);
      });
  });
}

// Authenticate user
function authenticateUser(username, password) {
  console.log('Authenticating user:', username);
  
  // Load users from localStorage or create default users
  var savedData = localStorage.getItem(STORAGE_KEYS.APP_DATA);
  var users = [];
  var allData = null;
  
  if (savedData) {
    try {
      allData = JSON.parse(savedData);
      users = allData.users || [];
      console.log('Loaded', users.length, 'users from localStorage');
    } catch (e) {
      console.error('Error parsing saved data:', e);
      allData = null;
    }
  }
  
  // If no users exist, create default demo users
  if (users.length === 0) {
    console.log('No users found, creating default users...');
    users = createDefaultUsers();
    allData = {
      users: users,
      projects: [],
      timeEntries: [],
      projectAssignments: [],
      shifts: [],
      wageRates: [],
      projectRequests: []
    };
    localStorage.setItem(STORAGE_KEYS.APP_DATA, JSON.stringify(allData));
    console.log('Created', users.length, 'default users');
  }
  
  // Find user - case insensitive username
  var user = users.find(function(u) {
    var usernameMatch = u.username.toLowerCase() === username.toLowerCase();
    var passwordMatch = String(u.password) === String(password);
    
    if (u.username.toLowerCase() === username.toLowerCase()) {
      console.log('Found username match:', u.username, '- Password match:', passwordMatch);
    }
    
    return usernameMatch && passwordMatch;
  });
  
  if (user) {
    console.log('✓ Login successful for:', user.name, '(' + user.role + ')');
    
    // Save current user (without password for security)
    var userToSave = {
      id: user.id,
      username: user.username,
      name: user.name,
      email: user.email || '',
      role: user.role,
      phone: user.phone || '',
      department: user.department || '',
      region: user.region || '',
      quickbooksId: user.quickbooksId || '',
      hireDate: user.hireDate || '',
      active: user.active !== false
    };
    
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(userToSave));
    currentUser = userToSave;
    
    // Load app data
    appData = allData;
    
    showToast('Welcome back, ' + user.name + '!', 'success');
    
    // Show app layout
    setTimeout(function() {
      hideLoading();
      showAppLayout();
      buildSidebar();
      navigateTo('dashboard');
      startDateTimeClock();
      
      // Test DB connection in background
      setTimeout(function() {
        testDBConnection();
      }, 1000);
    }, 500);
    
  } else {
    console.log('✗ Login failed for:', username);
    hideLoading();
    showToast('Invalid username or password', 'error');
    
    // Log available users for debugging
    console.log('Available users in system:');
    users.forEach(function(u) {
      console.log('  - Username:', u.username, '/ Has Password:', !!u.password, '/ Role:', u.role);
    });
  }
}

// Create default demo users
function createDefaultUsers() {
  return [
    {
      id: 'user001',
      username: 'admin',
      password: 'admin123',
      name: 'Admin User',
      email: 'admin@workpulse.com',
      role: 'admin',
      phone: '555-0001',
      department: 'Management',
      region: 'all',
      hireDate: '2020-01-01',
      active: true
    },
    {
      id: 'user002',
      username: 'edavis',
      password: 'password123',
      name: 'Emily Davis',
      email: 'edavis@workpulse.com',
      role: 'manager',
      phone: '555-0102',
      department: 'Operations',
      region: 'hamilton-burlington',
      hireDate: '2021-03-15',
      active: true
    },
    {
      id: 'user003',
      username: 'jsmith',
      password: 'password123',
      name: 'John Smith',
      email: 'jsmith@workpulse.com',
      role: 'employee',
      phone: '555-0203',
      department: 'Operations',
      region: 'hamilton-burlington',
      hireDate: '2022-06-01',
      active: true
    },
    {
      id: 'user004',
      username: 'mjohnson',
      password: 'password123',
      name: 'Mary Johnson',
      email: 'mjohnson@workpulse.com',
      role: 'employee',
      phone: '555-0304',
      department: 'Sales',
      region: 'brantford',
      hireDate: '2022-08-15',
      active: true
    },
    {
      id: 'user005',
      username: 'rbrown',
      password: 'password123',
      name: 'Robert Brown',
      email: 'rbrown@workpulse.com',
      role: 'employee',
      phone: '555-0405',
      department: 'Operations',
      region: 'niagara',
      hireDate: '2023-01-10',
      active: true
    }
  ];
}

// Logout function
function logout() {
  console.log('Logging out user:', currentUser ? currentUser.name : 'unknown');
  
  // Stop any active timers
  if (window.stopTimer) {
    stopTimer();
  }
  
  // Clear current user
  localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  localStorage.removeItem(STORAGE_KEYS.ACTIVE_TIMER);
  currentUser = null;
  appData = null;
  
  // Clear forms
  var loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.reset();
  }
  
  showToast('You have been logged out', 'info');
  
  // Show login screen
  setTimeout(function() {
    showLoginPage();
  }, 500);
}

// Check if user is authenticated
function isAuthenticated() {
  return currentUser !== null;
}

// Check if user has specific role
function hasRole(role) {
  if (!currentUser) return false;
  if (role === 'any') return true;
  if (Array.isArray(role)) {
    return role.includes(currentUser.role);
  }
  return currentUser.role === role;
}

// Check if user has permission
function checkPermission(permission) {
  if (!currentUser) return false;
  return hasPermission(currentUser.role, permission);
}

// Get current user
function getCurrentUser() {
  return currentUser;
}

// Get current user ID
function getCurrentUserId() {
  return currentUser ? currentUser.id : null;
}

// Get current user role
function getCurrentUserRole() {
  return currentUser ? currentUser.role : null;
}

// Get current user region
function getCurrentUserRegion() {
  return currentUser ? currentUser.region : null;
}

// Update user profile
function updateUserProfile(updates) {
  if (!currentUser) {
    console.warn('Cannot update profile: no current user');
    return false;
  }
  
  // If no updates provided or empty object, just return true (used for UI refresh)
  if (!updates || typeof updates !== 'object' || Object.keys(updates).length === 0) {
    console.log('No updates to apply, returning true');
    return true;
  }
  
  try {
    console.log('Updating user profile with:', updates);
    
    // Update current user object
    Object.keys(updates).forEach(function(key) {
      if (key !== 'id' && key !== 'password') {
        currentUser[key] = updates[key];
      }
    });
    
    // Save to localStorage
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(currentUser));
    
    // Update in app data
    if (appData && appData.users) {
      var userIndex = appData.users.findIndex(function(u) { 
        return String(u.id) === String(currentUser.id); 
      });
      
      if (userIndex !== -1) {
        Object.keys(updates).forEach(function(key) {
          if (key !== 'id') {
            appData.users[userIndex][key] = updates[key];
          }
        });
        localStorage.setItem(STORAGE_KEYS.APP_DATA, JSON.stringify(appData));
        
        // Sync to Google Sheets if enabled
        if (USE_GOOGLE_SHEETS && GOOGLE_SHEETS_URL) {
          var userData = Object.assign({}, appData.users[userIndex]);
          
          callGoogleAPI('updateUser', {
            payload: JSON.stringify(userData)
          }).catch(function(error) {
            console.error('Failed to sync user update to Google Sheets:', error);
          });
        }
      }
    }
    
    // Rebuild sidebar to reflect changes
    if (window.buildSidebar) {
      buildSidebar();
    }
    
    // Show success message
    showToast('Profile updated successfully', 'success');
    
    return true;
  } catch (e) {
    console.error('Error updating profile:', e);
    showToast('Failed to update profile', 'error');
    return false;
  }
}

// Change password
function changePassword(oldPassword, newPassword) {
  if (!currentUser) {
    showToast('No user logged in', 'error');
    return false;
  }
  
  // Validate new password
  if (!isValidPassword(newPassword)) {
    showToast('Password must be at least ' + VALIDATION_RULES.PASSWORD_MIN_LENGTH + ' characters', 'error');
    return false;
  }
  
  try {
    // Load users from app data
    if (!appData || !appData.users) {
      showToast('Unable to access user data', 'error');
      return false;
    }
    
    var userIndex = appData.users.findIndex(function(u) { 
      return String(u.id) === String(currentUser.id); 
    });
    
    if (userIndex === -1) {
      showToast('User not found', 'error');
      return false;
    }
    
    // Verify old password
    if (String(appData.users[userIndex].password) !== String(oldPassword)) {
      showToast('Current password is incorrect', 'error');
      return false;
    }
    
    // Update password
    appData.users[userIndex].password = newPassword;
    localStorage.setItem(STORAGE_KEYS.APP_DATA, JSON.stringify(appData));
    
    // If Google Sheets is enabled, sync the change
    if (USE_GOOGLE_SHEETS && GOOGLE_SHEETS_URL) {
      callGoogleAPI('setUserPassword', {
        userId: currentUser.id,
        password: newPassword
      }).catch(function(error) {
        console.error('Failed to sync password change to Google Sheets:', error);
        showToast('Password changed locally, but failed to sync to server', 'warning');
      });
    }
    
    showToast('Password changed successfully', 'success');
    return true;
  } catch (e) {
    console.error('Error changing password:', e);
    showToast('Failed to change password', 'error');
    return false;
  }
}

// Refresh user data from storage
function refreshUserData() {
  if (!currentUser) return false;
  
  try {
    var savedData = localStorage.getItem(STORAGE_KEYS.APP_DATA);
    if (savedData) {
      appData = JSON.parse(savedData);
      
      // Update current user with latest data
      var user = appData.users.find(function(u) {
        return String(u.id) === String(currentUser.id);
      });
      
      if (user) {
        var userToSave = {
          id: user.id,
          username: user.username,
          name: user.name,
          email: user.email || '',
          role: user.role,
          phone: user.phone || '',
          department: user.department || '',
          region: user.region || '',
          quickbooksId: user.quickbooksId || '',
          hireDate: user.hireDate || '',
          active: user.active !== false
        };
        
        localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(userToSave));
        currentUser = userToSave;
        
        console.log('User data refreshed');
        return true;
      }
    }
    return false;
  } catch (e) {
    console.error('Error refreshing user data:', e);
    return false;
  }
}

// Force sync with Google Sheets
function forceSyncWithGoogleSheets() {
  if (!USE_GOOGLE_SHEETS || !GOOGLE_SHEETS_URL) {
    showToast('Google Sheets sync is not enabled', 'warning');
    return Promise.reject(new Error('Google Sheets not configured'));
  }
  
  showLoading('Syncing with Google Sheets...');
  
  return syncWithGoogleSheets()
    .then(function(data) {
      hideLoading();
      showToast('Data synced successfully', 'success');
      
      // Refresh current page
      if (window.currentPage && window.navigateTo) {
        navigateTo(window.currentPage);
      }
      
      return data;
    })
    .catch(function(error) {
      hideLoading();
      showToast('Failed to sync: ' + error.message, 'error');
      throw error;
    });
}

// Auto-sync with Google Sheets
function startAutoSync() {
  if (!USE_GOOGLE_SHEETS || !SYNC_CONFIG.AUTO_SYNC_ENABLED) {
    console.log('Auto-sync disabled');
    return;
  }
  
  // Clear any existing interval
  if (window.autoSyncInterval) {
    clearInterval(window.autoSyncInterval);
  }
  
  console.log('Starting auto-sync every', SYNC_CONFIG.SYNC_INTERVAL / 1000, 'seconds');
  
  window.autoSyncInterval = setInterval(function() {
    console.log('Auto-syncing with Google Sheets...');
    syncWithGoogleSheets()
      .then(function() {
        console.log('Auto-sync completed');
        var lastSync = localStorage.getItem(STORAGE_KEYS.LAST_SYNC);
        if (lastSync) {
          console.log('Last sync:', new Date(lastSync).toLocaleString());
        }
      })
      .catch(function(error) {
        console.error('Auto-sync failed:', error);
      });
  }, SYNC_CONFIG.SYNC_INTERVAL);
}

// Stop auto-sync
function stopAutoSync() {
  if (window.autoSyncInterval) {
    clearInterval(window.autoSyncInterval);
    window.autoSyncInterval = null;
    console.log('Auto-sync stopped');
  }
}

// Get last sync time
function getLastSyncTime() {
  var lastSync = localStorage.getItem(STORAGE_KEYS.LAST_SYNC);
  return lastSync ? new Date(lastSync) : null;
}

// Check if data is stale
function isDataStale() {
  var lastSync = getLastSyncTime();
  if (!lastSync) return true;
  
  var now = new Date();
  var diffMs = now - lastSync;
  var diffMinutes = diffMs / 60000;
  
  return diffMinutes > (SYNC_CONFIG.SYNC_INTERVAL / 60000);
}

// ================== GLOBAL EXPORTS ==================
window.handleLogin = handleLogin;
window.authenticateUser = authenticateUser;
window.logout = logout;
window.isAuthenticated = isAuthenticated;
window.hasRole = hasRole;
window.checkPermission = checkPermission;
window.getCurrentUser = getCurrentUser;
window.getCurrentUserId = getCurrentUserId;
window.getCurrentUserRole = getCurrentUserRole;
window.getCurrentUserRegion = getCurrentUserRegion;
window.updateUserProfile = updateUserProfile;
window.changePassword = changePassword;
window.refreshUserData = refreshUserData;
window.createDefaultUsers = createDefaultUsers;
window.syncWithGoogleSheets = syncWithGoogleSheets;
window.forceSyncWithGoogleSheets = forceSyncWithGoogleSheets;
window.startAutoSync = startAutoSync;
window.stopAutoSync = stopAutoSync;
window.getLastSyncTime = getLastSyncTime;
window.isDataStale = isDataStale;