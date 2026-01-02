// ================== GLOBAL STATE ==================
var currentUser = null;
var appData = null;
var currentPage = 'dashboard';
var dbConnectionStatus = false;

// ================== UTILITY FUNCTIONS ==================
function getInitials(name) {
  if (!name) return '?';
  var parts = name.trim().split(' ');
  if (parts.length >= 2) {
    return parts[0][0].toUpperCase() + parts[1][0].toUpperCase();
  }
  return name.substring(0, 2).toUpperCase();
}

function pad(num) {
  return num < 10 ? '0' + num : num;
}

function formatDuration(ms) {
  var hours = Math.floor(ms / 3600000);
  var minutes = Math.floor((ms % 3600000) / 60000);
  return hours + 'h ' + minutes + 'm';
}

function getCurrentWageRate(userId) {
  if (!appData || !appData.wageRates || appData.wageRates.length === 0) return null;
  
  var userRates = appData.wageRates
    .filter(function(r) { return r.userId === userId; })
    .sort(function(a, b) { return new Date(b.effectiveISO) - new Date(a.effectiveISO); });
  
  if (userRates.length === 0) return null;
  
  var now = new Date();
  for (var i = 0; i < userRates.length; i++) {
    if (new Date(userRates[i].effectiveISO) <= now) {
      return userRates[i].rate;
    }
  }
  
  return userRates[userRates.length - 1].rate;
}

function getEntryWageRate(entry) {
  return entry.wageRate || 0;
}

function createDefaultData() {
  return {
    users: [],
    projects: [],
    timeEntries: [],
    projectAssignments: [],
    shifts: [],
    wageRates: [],
    projectRequests: []
  };
}

// ================== DATE/TIME CLOCK ==================
function updateDateTime() {
  var now = new Date();
  
  // Format date
  var days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  
  var dayName = days[now.getDay()];
  var monthName = months[now.getMonth()];
  var date = now.getDate();
  var year = now.getFullYear();
  
  var formattedDate = dayName + ', ' + monthName + ' ' + date + ', ' + year;
  
  // Format time
  var hours = now.getHours();
  var minutes = now.getMinutes();
  var seconds = now.getSeconds();
  var ampm = hours >= 12 ? 'PM' : 'AM';
  
  hours = hours % 12;
  hours = hours ? hours : 12; // 0 should be 12
  minutes = pad(minutes);
  seconds = pad(seconds);
  
  var formattedTime = hours + ':' + minutes + ':' + seconds + ' ' + ampm;
  
  // Update desktop sidebar
  var currentDate = document.getElementById('currentDate');
  var currentTime = document.getElementById('currentTime');
  if (currentDate) currentDate.textContent = formattedDate;
  if (currentTime) currentTime.textContent = formattedTime;
  
  // Update mobile menu
  var mobileCurrentDate = document.getElementById('mobileCurrentDate');
  var mobileCurrentTime = document.getElementById('mobileCurrentTime');
  if (mobileCurrentDate) mobileCurrentDate.textContent = formattedDate;
  if (mobileCurrentTime) mobileCurrentTime.textContent = formattedTime;
}

function startDateTimeClock() {
  updateDateTime();
  setInterval(updateDateTime, 1000);
}

// ================== UI HELPERS ==================
function showLoading() {
  console.log('Showing loading screen');
  var loader = document.getElementById('loadingScreen');
  if (loader) loader.classList.remove('hidden');
}

function hideLoading() {
  console.log('Hiding loading screen');
  var loader = document.getElementById('loadingScreen');
  if (loader) loader.classList.add('hidden');
}

function showLoginPage() {
  console.log('Showing login page');
  hideLoading();
  var authScreen = document.getElementById('authScreen');
  var appLayout = document.getElementById('appLayout');
  
  if (authScreen) authScreen.classList.remove('hidden');
  if (appLayout) appLayout.classList.add('hidden');
}

function showAppLayout() {
  console.log('Showing app layout');
  var authScreen = document.getElementById('authScreen');
  var appLayout = document.getElementById('appLayout');
  var desktopSidebar = document.getElementById('desktopSidebar');
  
  if (authScreen) authScreen.classList.add('hidden');
  if (appLayout) appLayout.classList.remove('hidden');
  
  // Show desktop sidebar
  if (desktopSidebar) {
    desktopSidebar.classList.remove('hidden');
  }
  
  // Update theme UI based on current theme
  var currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
  updateThemeUI(currentTheme);
  
  // Initialize event listeners for mobile menu
  setTimeout(function() {
    initializeEventListeners();
  }, 100);
}

function showToast(message, type) {
  type = type || 'info';
  var toastContainer = document.getElementById('toastContainer');
  
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.id = 'toastContainer';
    toastContainer.className = 'fixed top-4 right-4 z-50 space-y-2';
    document.body.appendChild(toastContainer);
  }
  
  var colors = {
    success: 'bg-green-500',
    error: 'bg-red-500',
    warning: 'bg-orange-500',
    info: 'bg-blue-500'
  };
  
  var icons = {
    success: '✓',
    error: '✕',
    warning: '⚠',
    info: 'ℹ'
  };
  
  var toast = document.createElement('div');
  toast.className = colors[type] + ' text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-3 animate-slide-in';
  toast.innerHTML = '<span class="text-xl">' + icons[type] + '</span><span>' + message + '</span>';
  
  toastContainer.appendChild(toast);
  
  setTimeout(function() {
    toast.classList.add('animate-slide-out');
    setTimeout(function() {
      if (toast.parentNode) {
        toastContainer.removeChild(toast);
      }
    }, 300);
  }, 3000);
}

function closeModal(modalId) {
  var modal = document.getElementById(modalId);
  if (modal && modal.parentNode) {
    document.body.removeChild(modal);
  }
}

// ================== THEME MANAGEMENT ==================
function initializeTheme() {
  var theme = localStorage.getItem(STORAGE_KEYS.THEME) || 'light';
  document.documentElement.setAttribute('data-theme', theme);
  updateThemeUI(theme);
}

function toggleTheme() {
  var currentTheme = document.documentElement.getAttribute('data-theme');
  var newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  
  document.documentElement.setAttribute('data-theme', newTheme);
  localStorage.setItem(STORAGE_KEYS.THEME, newTheme);
  updateThemeUI(newTheme);
}

function updateThemeUI(theme) {
  var isDark = theme === 'dark';
  
  // Update desktop theme icon and label
  var themeIcon = document.getElementById('themeIcon');
  var themeLabel = document.getElementById('themeLabel');
  if (themeIcon) themeIcon.textContent = isDark ? '☀️' : '🌙';
  if (themeLabel) themeLabel.textContent = isDark ? 'Light Mode' : 'Dark Mode';
  
  // Update mobile theme icon and label
  var mobileThemeIcon = document.getElementById('mobileThemeIcon');
  var mobileThemeLabel = document.getElementById('mobileThemeLabel');
  if (mobileThemeIcon) mobileThemeIcon.textContent = isDark ? '☀️' : '🌙';
  if (mobileThemeLabel) mobileThemeLabel.textContent = isDark ? 'Light Mode' : 'Dark Mode';
}

// ================== MOBILE MENU CONTROL ==================
function toggleMobileMenu() {
  console.log('=== Toggle Mobile Menu Called ===');
  
  try {
    var overlay = document.getElementById('mobileMenuOverlay');
    var body = document.body;
    
    if (!overlay) {
      console.error('❌ Overlay not found');
      overlay = document.querySelector('.mobile-menu-overlay');
      if (!overlay) {
        console.error('ERROR: Mobile menu overlay not found in DOM');
        return;
      }
      console.log('✓ Found overlay by class instead');
    }
    
    var isHidden = overlay.classList.contains('hidden');
    console.log('Current state - hidden:', isHidden);
    
    if (isHidden) {
      // Show menu
      overlay.classList.remove('hidden');
      overlay.style.display = 'flex';
      body.classList.add('menu-open');
      body.style.overflow = 'hidden';
      console.log('✓ Menu opened');
      
      // Re-attach event listeners for close button and backdrop
      setTimeout(function() {
        attachMobileMenuListeners();
      }, 50);
      
    } else {
      // Hide menu
      overlay.classList.add('hidden');
      overlay.style.display = 'none';
      body.classList.remove('menu-open');
      body.style.overflow = '';
      console.log('✓ Menu closed');
    }
  } catch (error) {
    console.error('❌ Error in toggleMobileMenu:', error);
  }
}

function attachMobileMenuListeners() {
  console.log('Attaching mobile menu listeners...');
  
  var overlay = document.getElementById('mobileMenuOverlay');
  if (!overlay) return;
  
  // Backdrop listener
  var backdrop = overlay.querySelector('.mobile-menu-backdrop');
  if (backdrop) {
    console.log('✓ Attaching backdrop listener');
    backdrop.onclick = function(e) {
      e.stopPropagation();
      console.log('Backdrop clicked');
      toggleMobileMenu();
    };
  } else {
    console.log('⚠️ Backdrop not found');
  }
  
  // Close button listener
  var closeBtn = overlay.querySelector('.mobile-menu-close');
  if (closeBtn) {
    console.log('✓ Attaching close button listener');
    closeBtn.onclick = function(e) {
      e.stopPropagation();
      console.log('Close button clicked');
      toggleMobileMenu();
    };
  } else {
    console.log('⚠️ Close button not found');
  }
  
  // Theme button listener (mobile)
  var mobileThemeBtn = overlay.querySelector('.mobile-menu-footer .theme-btn');
  if (mobileThemeBtn) {
    console.log('✓ Attaching mobile theme button listener');
    mobileThemeBtn.onclick = function(e) {
      e.stopPropagation();
      console.log('Mobile theme button clicked');
      toggleTheme();
    };
  }
  
  // Logout button listener (mobile)
  var mobileLogoutBtn = overlay.querySelector('.mobile-menu-footer .logout-btn');
  if (mobileLogoutBtn) {
    console.log('✓ Attaching mobile logout button listener');
    mobileLogoutBtn.onclick = function(e) {
      e.stopPropagation();
      console.log('Mobile logout button clicked');
      if (window.logout) {
        logout();
      }
    };
  }
}

function initializeWindowResizeHandler() {
  window.addEventListener('resize', function() {
    var overlay = document.getElementById('mobileMenuOverlay');
    
    // If window is resized to desktop, ensure mobile menu is closed
    if (window.innerWidth >= 1024) {
      if (overlay && !overlay.classList.contains('hidden')) {
        overlay.classList.add('hidden');
        overlay.style.display = 'none';
        document.body.classList.remove('menu-open');
        document.body.style.overflow = '';
      }
    }
  });
}

function initializeEventListeners() {
  console.log('Initializing event listeners...');
  
  // Mobile menu button
  var mobileMenuBtn = document.getElementById('mobileMenuBtn');
  if (mobileMenuBtn) {
    console.log('✓ Mobile menu button found, attaching listener');
    
    // Use both event listener and onclick for maximum compatibility
    mobileMenuBtn.addEventListener('click', function(e) {
      e.preventDefault();
      e.stopPropagation();
      console.log('Mobile menu button clicked (event listener)');
      toggleMobileMenu();
    });
    
    mobileMenuBtn.onclick = function(e) {
      e.preventDefault();
      e.stopPropagation();
      console.log('Mobile menu button clicked (onclick)');
      toggleMobileMenu();
      return false;
    };
  } else {
    console.error('❌ Mobile menu button not found');
  }
  
  // Desktop theme button
  var desktopThemeBtn = document.querySelector('.sidebar-footer .theme-btn');
  if (desktopThemeBtn) {
    desktopThemeBtn.onclick = function(e) {
      e.preventDefault();
      toggleTheme();
    };
  }
  
  // Desktop logout button
  var desktopLogoutBtn = document.querySelector('.sidebar-footer .logout-btn');
  if (desktopLogoutBtn) {
    desktopLogoutBtn.onclick = function(e) {
      e.preventDefault();
      if (window.logout) {
        logout();
      }
    };
  }
}

// ================== NAVIGATION ==================
function navigateTo(page) {
  console.log('Navigating to:', page);
  currentPage = page;
  
  // Update active menu item in both desktop and mobile menus
  document.querySelectorAll('[data-page]').forEach(function(el) {
    if (el.getAttribute('data-page') === page) {
      el.classList.add('bg-blue-500', 'text-white');
      el.classList.remove('hover:bg-gray-100', 'dark:hover:bg-slate-800');
    } else {
      el.classList.remove('bg-blue-500', 'text-white');
      el.classList.add('hover:bg-gray-100', 'dark:hover:bg-slate-800');
    }
  });
  
  // Close mobile menu and restore scroll
  var mobileMenuOverlay = document.getElementById('mobileMenuOverlay');
  if (mobileMenuOverlay && !mobileMenuOverlay.classList.contains('hidden')) {
    mobileMenuOverlay.classList.add('hidden');
    mobileMenuOverlay.style.display = 'none';
    document.body.classList.remove('menu-open');
    document.body.style.overflow = '';
  }
  
  // Scroll to top of page
  window.scrollTo(0, 0);
  
  renderPage(page);
}

function buildSidebar() {
  console.log('Building sidebar for role:', currentUser.role);
  var menuItems = getMenuItems();
  var desktopMenu = document.getElementById('desktopMenu');
  var mobileMenuContent = document.getElementById('mobileMenuContent');
  
  if (desktopMenu) {
    desktopMenu.innerHTML = menuItems;
  }
  
  if (mobileMenuContent) {
    mobileMenuContent.innerHTML = menuItems;
  }
  
  // Update user profile displays
  updateUserProfile();
}

function updateUserProfile() {
  if (!currentUser) return;
  
  var initials = getInitials(currentUser.name);
  
  // Update desktop sidebar
  var userAvatar = document.getElementById('userAvatar');
  var userName = document.getElementById('userName');
  var userRole = document.getElementById('userRole');
  
  if (userAvatar) userAvatar.textContent = initials;
  if (userName) userName.textContent = currentUser.name;
  if (userRole) userRole.textContent = currentUser.role.charAt(0).toUpperCase() + currentUser.role.slice(1);
  
  // Update mobile menu
  var mobileUserAvatar = document.getElementById('mobileUserAvatar');
  var mobileUserName = document.getElementById('mobileUserName');
  var mobileUserRole = document.getElementById('mobileUserRole');
  
  if (mobileUserAvatar) mobileUserAvatar.textContent = initials;
  if (mobileUserName) mobileUserName.textContent = currentUser.name;
  if (mobileUserRole) mobileUserRole.textContent = currentUser.role.charAt(0).toUpperCase() + currentUser.role.slice(1);
}

function getMenuItems() {
  var items = '';
  
  if (currentUser.role === 'employee') {
    items += '<a data-page="dashboard" onclick="navigateTo(\'dashboard\')" class="flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition hover:bg-gray-100 dark:hover:bg-slate-800"><span class="text-xl">📊</span><span>Dashboard</span></a>';
    items += '<a data-page="clock" onclick="navigateTo(\'clock\')" class="flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition hover:bg-gray-100 dark:hover:bg-slate-800"><span class="text-xl">⏱️</span><span>Clock In/Out</span></a>';
    items += '<a data-page="my-hours" onclick="navigateTo(\'my-hours\')" class="flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition hover:bg-gray-100 dark:hover:bg-slate-800"><span class="text-xl">📋</span><span>My Hours</span></a>';
    items += '<a data-page="my-shifts" onclick="navigateTo(\'my-shifts\')" class="flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition hover:bg-gray-100 dark:hover:bg-slate-800"><span class="text-xl">🕐</span><span>My Shifts</span></a>';
    items += '<a data-page="my-projects" onclick="navigateTo(\'my-projects\')" class="flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition hover:bg-gray-100 dark:hover:bg-slate-800"><span class="text-xl">📁</span><span>My Projects</span></a>';
    items += '<div class="my-4 border-t border-gray-200 dark:border-slate-700"></div>';
    items += '<a data-page="my-account" onclick="navigateTo(\'my-account\')" class="flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition hover:bg-gray-100 dark:hover:bg-slate-800"><span class="text-xl">👤</span><span>My Account</span></a>';
    items += '<a data-page="settings" onclick="navigateTo(\'settings\')" class="flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition hover:bg-gray-100 dark:hover:bg-slate-800"><span class="text-xl">⚙️</span><span>Settings</span></a>';
  } else if (currentUser.role === 'manager') {
    items += '<a data-page="dashboard" onclick="navigateTo(\'dashboard\')" class="flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition hover:bg-gray-100 dark:hover:bg-slate-800"><span class="text-xl">📊</span><span>Dashboard</span></a>';
    items += '<a data-page="approve-hours" onclick="navigateTo(\'approve-hours\')" class="flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition hover:bg-gray-100 dark:hover:bg-slate-800"><span class="text-xl">✅</span><span>Approve Hours</span></a>';
    items += '<a data-page="log-hours" onclick="navigateTo(\'log-hours\')" class="flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition hover:bg-gray-100 dark:hover:bg-slate-800"><span class="text-xl">➕</span><span>Log Hours</span></a>';
    items += '<div class="my-4 border-t border-gray-200 dark:border-slate-700"></div>';
    items += '<a data-page="team-employees" onclick="navigateTo(\'team-employees\')" class="flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition hover:bg-gray-100 dark:hover:bg-slate-800"><span class="text-xl">👥</span><span>Team Employees</span></a>';
    items += '<a data-page="manage-projects" onclick="navigateTo(\'manage-projects\')" class="flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition hover:bg-gray-100 dark:hover:bg-slate-800"><span class="text-xl">📁</span><span>Manage Projects</span></a>';
    items += '<a data-page="projects-panel" onclick="navigateTo(\'projects-panel\')" class="flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition hover:bg-gray-100 dark:hover:bg-slate-800"><span class="text-xl">🎯</span><span>Projects Panel</span></a>';
    items += '<a data-page="project-requests" onclick="navigateTo(\'project-requests\')" class="flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition hover:bg-gray-100 dark:hover:bg-slate-800"><span class="text-xl">📝</span><span>Project Requests</span></a>';
    items += '<div class="my-4 border-t border-gray-200 dark:border-slate-700"></div>';
    items += '<a data-page="reports" onclick="navigateTo(\'reports\')" class="flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition hover:bg-gray-100 dark:hover:bg-slate-800"><span class="text-xl">📈</span><span>Reports</span></a>';
    items += '<a data-page="export-data" onclick="navigateTo(\'export-data\')" class="flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition hover:bg-gray-100 dark:hover:bg-slate-800"><span class="text-xl">💾</span><span>Export Data</span></a>';
    items += '<a data-page="settings" onclick="navigateTo(\'settings\')" class="flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition hover:bg-gray-100 dark:hover:bg-slate-800"><span class="text-xl">⚙️</span><span>Settings</span></a>';
  } else if (currentUser.role === 'admin') {
    items += '<a data-page="dashboard" onclick="navigateTo(\'dashboard\')" class="flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition hover:bg-gray-100 dark:hover:bg-slate-800"><span class="text-xl">📊</span><span>Dashboard</span></a>';
    items += '<a data-page="approve-hours" onclick="navigateTo(\'approve-hours\')" class="flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition hover:bg-gray-100 dark:hover:bg-slate-800"><span class="text-xl">✅</span><span>Approve Hours</span></a>';
    items += '<a data-page="log-hours" onclick="navigateTo(\'log-hours\')" class="flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition hover:bg-gray-100 dark:hover:bg-slate-800"><span class="text-xl">➕</span><span>Log Hours</span></a>';
    items += '<div class="my-4 border-t border-gray-200 dark:border-slate-700"></div>';
    items += '<a data-page="all-employees" onclick="navigateTo(\'all-employees\')" class="flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition hover:bg-gray-100 dark:hover:bg-slate-800"><span class="text-xl">👥</span><span>All Employees</span></a>';
    items += '<a data-page="all-projects" onclick="navigateTo(\'all-projects\')" class="flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition hover:bg-gray-100 dark:hover:bg-slate-800"><span class="text-xl">📁</span><span>All Projects</span></a>';
    items += '<a data-page="projects-panel" onclick="navigateTo(\'projects-panel\')" class="flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition hover:bg-gray-100 dark:hover:bg-slate-800"><span class="text-xl">🎯</span><span>Projects Panel</span></a>';
    items += '<a data-page="project-requests" onclick="navigateTo(\'project-requests\')" class="flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition hover:bg-gray-100 dark:hover:bg-slate-800"><span class="text-xl">📝</span><span>Project Requests</span></a>';
    items += '<div class="my-4 border-t border-gray-200 dark:border-slate-700"></div>';
    items += '<a data-page="user-management" onclick="navigateTo(\'user-management\')" class="flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition hover:bg-gray-100 dark:hover:bg-slate-800"><span class="text-xl">🔐</span><span>User Management</span></a>';
    items += '<a data-page="reports" onclick="navigateTo(\'reports\')" class="flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition hover:bg-gray-100 dark:hover:bg-slate-800"><span class="text-xl">📈</span><span>Reports</span></a>';
    items += '<a data-page="export-data" onclick="navigateTo(\'export-data\')" class="flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition hover:bg-gray-100 dark:hover:bg-slate-800"><span class="text-xl">💾</span><span>Export Data</span></a>';
    items += '<a data-page="settings" onclick="navigateTo(\'settings\')" class="flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition hover:bg-gray-100 dark:hover:bg-slate-800"><span class="text-xl">⚙️</span><span>Settings</span></a>';
  }
  
  return items;
}

// ================== AUTHENTICATION ==================
function checkAuth() {
  console.log('Checking authentication...');
  var savedUser = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
  
  if (savedUser) {
    try {
      currentUser = JSON.parse(savedUser);
      console.log('User found:', currentUser.username);
      
      // Load data from localStorage
      var saved = localStorage.getItem(STORAGE_KEYS.APP_DATA);
      if (saved) {
        appData = JSON.parse(saved);
        console.log('Data loaded from localStorage');
      } else {
        appData = createDefaultData();
        console.log('Created default data structure');
      }
      
      // Initialize app immediately
      hideLoading();
      showAppLayout();
      buildSidebar();
      navigateTo('dashboard');
      
      // Start the date/time clock
      startDateTimeClock();
      
      // Sync with Google Sheets in background
      setTimeout(function() {
        testDBConnection();
        if (window.syncWithGoogleSheets) {
          syncWithGoogleSheets();
        }
      }, 1000);
      
    } catch (e) {
      console.error('Error loading user/data:', e);
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
      showLoginPage();
    }
  } else {
    console.log('No saved user, showing login');
    showLoginPage();
  }
}

// ================== GOOGLE SHEETS API ==================
function callGoogleAPI(action, params) {
  params = params || {};
  params.action = action;
  
  var queryString = Object.keys(params)
    .map(function(key) { return encodeURIComponent(key) + '=' + encodeURIComponent(params[key]); })
    .join('&');
  
  var url = GOOGLE_SHEETS_URL + '?' + queryString;
  
  return fetch(url, { method: 'GET', mode: 'cors' })
    .then(function(response) { 
      if (!response.ok) throw new Error('HTTP error ' + response.status);
      return response.json(); 
    })
    .catch(function(error) {
      console.error('Google Sheets API error:', error);
      throw error;
    });
}

function testDBConnection() {
  if (!USE_GOOGLE_SHEETS || !GOOGLE_SHEETS_URL) {
    dbConnectionStatus = false;
    updateDBStatusUI();
    return;
  }
  
  console.log('Testing database connection...');
  callGoogleAPI('testConnection')
    .then(function(result) {
      dbConnectionStatus = result && result.ok;
      updateDBStatusUI();
      console.log('DB Connection:', dbConnectionStatus ? 'Success' : 'Failed');
      if (dbConnectionStatus) {
        showToast('Connected to Google Sheets', 'success');
      }
    })
    .catch(function(error) {
      dbConnectionStatus = false;
      updateDBStatusUI();
      console.error('DB Connection failed:', error);
      showToast('Google Sheets offline - using local data', 'warning');
    });
}

function updateDBStatusUI() {
  var indicator = document.getElementById('dbConnectionIndicator');
  var status = document.getElementById('dbConnectionStatus');
  
  if (indicator) {
    indicator.className = 'w-2 h-2 rounded-full ' + (dbConnectionStatus ? 'bg-green-500' : 'bg-red-500');
  }
  
  if (status) {
    status.className = 'text-sm ' + (dbConnectionStatus ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400');
    status.textContent = dbConnectionStatus ? 'Connected' : 'Disconnected';
  }
}

// ================== INITIALIZATION ==================
document.addEventListener('DOMContentLoaded', function() {
  console.log('DOM loaded, initializing app...');
  initializeTheme();
  initializeWindowResizeHandler();
  checkAuth();
});

// ================== GLOBAL EXPORTS ==================
window.navigateTo = navigateTo;
window.toggleMobileMenu = toggleMobileMenu;
window.toggleTheme = toggleTheme;
window.closeModal = closeModal;
window.testDBConnection = testDBConnection;
window.getInitials = getInitials;
window.pad = pad;
window.formatDuration = formatDuration;
window.getCurrentWageRate = getCurrentWageRate;
window.getEntryWageRate = getEntryWageRate;
window.showToast = showToast;
window.callGoogleAPI = callGoogleAPI;
window.createDefaultData = createDefaultData;
window.updateDateTime = updateDateTime;
window.startDateTimeClock = startDateTimeClock;