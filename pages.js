// ================== PAGE ROUTING SYSTEM ==================

// Define all pages
var PAGES = {
  'dashboard': {
    title: 'Dashboard',
    icon: '📊',
    render: function(container) {
      if (typeof renderDashboard === 'function') {
        renderDashboard(container);
      } else {
        container.innerHTML = '<div class="glass-card rounded-xl p-8 text-center"><p class="text-gray-500">Dashboard loading...</p></div>';
      }
    },
    allowedRoles: ['admin', 'manager', 'employee']
  },
  'clock': {
    title: 'Clock In/Out',
    icon: '⏰',
    render: function(container) {
      if (typeof renderClock === 'function') {
        renderClock(container);
      } else {
        container.innerHTML = '<div class="glass-card rounded-xl p-8 text-center"><p class="text-gray-500">Clock page loading...</p></div>';
      }
    },
    allowedRoles: ['employee']
  },
  'my-hours': {
    title: 'My Hours',
    icon: '🕐',
    render: function(container) {
      if (typeof renderMyHours === 'function') {
        renderMyHours(container);
      } else {
        container.innerHTML = '<div class="glass-card rounded-xl p-8 text-center"><p class="text-gray-500">My Hours loading...</p></div>';
      }
    },
    allowedRoles: ['employee']
  },
  'my-shifts': {
    title: 'My Shifts',
    icon: '⏱️',
    render: function(container) {
      if (typeof renderMyShifts === 'function') {
        renderMyShifts(container);
      } else {
        container.innerHTML = '<div class="glass-card rounded-xl p-8 text-center"><p class="text-gray-500">My Shifts loading...</p></div>';
      }
    },
    allowedRoles: ['employee']
  },
  'my-projects': {
    title: 'My Projects',
    icon: '📁',
    render: function(container) {
      if (typeof renderMyProjects === 'function') {
        renderMyProjects(container);
      } else {
        container.innerHTML = '<div class="glass-card rounded-xl p-8 text-center"><p class="text-gray-500">My Projects loading...</p></div>';
      }
    },
    allowedRoles: ['employee']
  },
  'my-account': {
    title: 'My Account',
    icon: '👤',
    render: function(container) {
      if (typeof renderMyAccount === 'function') {
        renderMyAccount(container);
      } else {
        container.innerHTML = '<div class="glass-card rounded-xl p-8 text-center"><p class="text-gray-500">My Account loading...</p></div>';
      }
    },
    allowedRoles: ['admin', 'manager', 'employee']
  },
  'approve-hours': {
    title: 'Approve Hours',
    icon: '✅',
    render: function(container) {
      if (typeof renderApproveHours === 'function') {
        renderApproveHours(container);
      } else {
        container.innerHTML = '<div class="glass-card rounded-xl p-8 text-center"><p class="text-gray-500">Approve Hours loading...</p></div>';
      }
    },
    allowedRoles: ['admin', 'manager']
  },
  'log-hours': {
    title: 'Log Hours',
    icon: '📝',
    render: function(container) {
      if (typeof renderLogHours === 'function') {
        renderLogHours(container);
      } else {
        container.innerHTML = '<div class="glass-card rounded-xl p-8 text-center"><p class="text-gray-500">Log Hours loading...</p></div>';
      }
    },
    allowedRoles: ['admin', 'manager']
  },
  'employees': {
    title: 'Employees',
    icon: '👥',
    render: function(container) {
      if (typeof renderEmployees === 'function') {
        renderEmployees(container);
      } else {
        container.innerHTML = '<div class="glass-card rounded-xl p-8 text-center"><p class="text-gray-500">Employees loading...</p></div>';
      }
    },
    allowedRoles: ['admin', 'manager']
  },
  'all-employees': {
    title: 'All Employees',
    icon: '👥',
    render: function(container) {
      if (typeof renderEmployees === 'function') {
        renderEmployees(container);
      } else {
        container.innerHTML = '<div class="glass-card rounded-xl p-8 text-center"><p class="text-gray-500">Employees loading...</p></div>';
      }
    },
    allowedRoles: ['admin', 'manager']
  },
  'projects': {
    title: 'Projects',
    icon: '📁',
    render: function(container) {
      if (typeof renderProjects === 'function') {
        renderProjects(container);
      } else {
        container.innerHTML = '<div class="glass-card rounded-xl p-8 text-center"><p class="text-gray-500">Projects loading...</p></div>';
      }
    },
    allowedRoles: ['admin', 'manager']
  },
  'all-projects': {
    title: 'All Projects',
    icon: '📁',
    render: function(container) {
      if (typeof renderProjects === 'function') {
        renderProjects(container);
      } else {
        container.innerHTML = '<div class="glass-card rounded-xl p-8 text-center"><p class="text-gray-500">Projects loading...</p></div>';
      }
    },
    allowedRoles: ['admin', 'manager']
  },
  'projects-panel': {
    title: 'Projects Panel',
    icon: '🗂️',
    render: function(container) {
      if (typeof renderProjectsPanel === 'function') {
        renderProjectsPanel(container);
      } else {
        container.innerHTML = '<div class="glass-card rounded-xl p-8 text-center"><p class="text-gray-500">Projects Panel loading...</p></div>';
      }
    },
    allowedRoles: ['admin', 'manager']
  },
  'project-requests': {
    title: 'Project Requests',
    icon: '📋',
    render: function(container) {
      if (typeof renderProjectRequests === 'function') {
        renderProjectRequests(container);
      } else {
        container.innerHTML = '<div class="glass-card rounded-xl p-8 text-center"><p class="text-gray-500">Project Requests loading...</p></div>';
      }
    },
    allowedRoles: ['admin', 'manager']
  },
  'users': {
    title: 'User Management',
    icon: '👤',
    render: function(container) {
      if (typeof renderUserManagement === 'function') {
        renderUserManagement(container);
      } else {
        container.innerHTML = '<div class="glass-card rounded-xl p-8 text-center"><p class="text-gray-500">User Management loading...</p></div>';
      }
    },
    allowedRoles: ['admin']
  },
  'user-management': {
    title: 'User Management',
    icon: '👤',
    render: function(container) {
      if (typeof renderUserManagement === 'function') {
        renderUserManagement(container);
      } else {
        container.innerHTML = '<div class="glass-card rounded-xl p-8 text-center"><p class="text-gray-500">User Management loading...</p></div>';
      }
    },
    allowedRoles: ['admin']
  },
  'reports': {
    title: 'Reports',
    icon: '📈',
    render: function(container) {
      if (typeof renderReports === 'function') {
        renderReports(container);
      } else {
        container.innerHTML = '<div class="glass-card rounded-xl p-8 text-center"><p class="text-gray-500">Reports loading...</p></div>';
      }
    },
    allowedRoles: ['admin', 'manager']
  },
  'settings': {
    title: 'Settings',
    icon: '⚙️',
    render: function(container) {
      if (typeof renderSettings === 'function') {
        renderSettings(container);
      } else {
        container.innerHTML = '<div class="glass-card rounded-xl p-8 text-center"><p class="text-gray-500">Settings loading...</p></div>';
      }
    },
    allowedRoles: ['admin', 'manager', 'employee']
  }
};

// Current page tracking
var currentPage = 'dashboard';

// Render a specific page
function renderPage(pageId) {
  console.log('Rendering page:', pageId);
  
  // Check if page exists
  var page = PAGES[pageId];
  if (!page) {
    console.error('Page not found:', pageId);
    showToast('Page not found: ' + pageId, 'error');
    return;
  }
  
  // Check if user has permission
  if (!currentUser) {
    console.error('No user logged in');
    return;
  }
  
  if (!page.allowedRoles.includes(currentUser.role)) {
    console.warn('Access denied for role:', currentUser.role);
    showToast('Access denied', 'error');
    return;
  }
  
  // Update current page
  currentPage = pageId;
  
  // Update active menu item
  updateActiveMenuItem(pageId);
  
  // Get page content container
  var container = document.getElementById('pageContent');
  if (!container) {
    console.error('Page content container not found');
    return;
  }
  
  // Render the page
  try {
    page.render(container);
  } catch (error) {
    console.error('Error rendering page:', error);
    container.innerHTML = '<div class="glass-card rounded-xl p-8 text-center"><p class="text-red-500 text-lg">⚠️ Error loading page</p><p class="text-gray-500 mt-2">' + error.message + '</p></div>';
  }
}

// Update active menu item styling
function updateActiveMenuItem(pageId) {
  // Remove active class from all menu items
  document.querySelectorAll('.menu-item').forEach(function(item) {
    item.classList.remove('active');
  });
  
  // Add active class to current page
  document.querySelectorAll('.menu-item[data-page="' + pageId + '"]').forEach(function(item) {
    item.classList.add('active');
  });
}

// Helper to refresh current page
function refreshCurrentPage() {
  if (currentPage && PAGES[currentPage]) {
    console.log('Refreshing current page:', currentPage);
    renderPage(currentPage);
  } else {
    console.warn('No current page to refresh, defaulting to dashboard');
    renderPage('dashboard');
  }
}

// Initialize page routing
function initPageRouting() {
  console.log('Initializing page routing...');
  
  // Set up click handlers for all menu items
  document.querySelectorAll('.menu-item').forEach(function(item) {
    item.addEventListener('click', function(e) {
      e.preventDefault();
      var pageId = this.getAttribute('data-page');
      if (pageId) {
        renderPage(pageId);
        
        // Close mobile menu if open
        var mobileMenu = document.getElementById('mobileMenu');
        if (mobileMenu && !mobileMenu.classList.contains('hidden')) {
          mobileMenu.classList.add('hidden');
        }
      }
    });
  });
  
  // Render initial page (dashboard)
  renderPage('dashboard');
  
  console.log('Page routing initialized');
}

// Export functions
window.PAGES = PAGES;
window.currentPage = currentPage;
window.renderPage = renderPage;
window.initPageRouting = initPageRouting;
window.updateActiveMenuItem = updateActiveMenuItem;
window.refreshCurrentPage = refreshCurrentPage;

console.log('Pages module loaded');