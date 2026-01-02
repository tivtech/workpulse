// ================== ALL PROJECTS (Admin/Manager) ==================
function renderProjects(content) {
  if (currentUser.role === 'employee') {
    content.innerHTML = '<div class="glass-card rounded-xl p-8 text-center"><p class="text-red-500 text-lg">⛔ Access denied.</p></div>';
    return;
  }
  
  var isAdmin = currentUser.role === 'admin';
  var allProjects = isAdmin ? appData.projects : appData.projects.filter(function(p) { return p.region === currentUser.region; });
  
  // Filter state
  var filterStatus = window.projectFilterStatus || 'all';
  var filterType = window.projectFilterType || 'all';
  var filterRegion = window.projectFilterRegion || 'all';
  var searchQuery = window.projectSearchQuery || '';
  
  // Apply filters
  var projects = allProjects.filter(function(p) {
    var matchStatus = filterStatus === 'all' || p.status === filterStatus;
    var matchType = filterType === 'all' || p.type === filterType;
    var matchRegion = filterRegion === 'all' || p.region === filterRegion;
    var matchSearch = !searchQuery || p.name.toLowerCase().includes(searchQuery.toLowerCase()) || (p.address && p.address.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchStatus && matchType && matchRegion && matchSearch;
  });
  
  var html = '<div class="mb-6">';
  html += '<div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">';
  html += '<div><h2 class="text-2xl font-bold text-gray-800 dark:text-white">All Projects</h2>';
  html += '<p class="text-gray-600 dark:text-gray-400">Showing ' + projects.length + ' of ' + allProjects.length + ' projects</p></div>';
  html += '<button onclick="showAddProjectModal()" class="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition font-medium shadow-md">+ Add Project</button>';
  html += '</div>';
  
  // Filters
  html += '<div class="glass-card rounded-xl p-4 mb-6 shadow-lg">';
  html += '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">';
  
  // Search
  html += '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Search</label>';
  html += '<input type="text" id="projectSearch" value="' + searchQuery + '" placeholder="Search projects..." class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white" onkeyup="updateProjectSearch(this.value)"></div>';
  
  // Status filter
  html += '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Status</label>';
  html += '<select id="projectStatusFilter" onchange="updateProjectFilter(\'status\', this.value)" class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white">';
  html += '<option value="all"' + (filterStatus === 'all' ? ' selected' : '') + '>All Status</option>';
  Object.keys(PROJECT_STATUS).forEach(function(key) {
    html += '<option value="' + key + '"' + (filterStatus === key ? ' selected' : '') + '>' + PROJECT_STATUS[key].label + '</option>';
  });
  html += '</select></div>';
  
  // Type filter
  html += '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Type</label>';
  html += '<select id="projectTypeFilter" onchange="updateProjectFilter(\'type\', this.value)" class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white">';
  html += '<option value="all"' + (filterType === 'all' ? ' selected' : '') + '>All Types</option>';
  Object.keys(PROJECT_TYPES).forEach(function(key) {
    html += '<option value="' + key + '"' + (filterType === key ? ' selected' : '') + '>' + PROJECT_TYPES[key].label + '</option>';
  });
  html += '</select></div>';
  
  // Region filter (only for admin)
  if (isAdmin) {
    html += '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Region</label>';
    html += '<select id="projectRegionFilter" onchange="updateProjectFilter(\'region\', this.value)" class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white">';
    html += '<option value="all"' + (filterRegion === 'all' ? ' selected' : '') + '>All Regions</option>';
    Object.keys(REGIONS).forEach(function(key) {
      if (key !== 'all') {
        html += '<option value="' + key + '"' + (filterRegion === key ? ' selected' : '') + '>' + REGIONS[key] + '</option>';
      }
    });
    html += '</select></div>';
  }
  
  html += '</div></div>';
  html += '</div>';
  
  // Statistics Cards
  var inProgress = allProjects.filter(function(p) { return p.status === 'in-progress'; }).length;
  var planning = allProjects.filter(function(p) { return p.status === 'planning'; }).length;
  var completed = allProjects.filter(function(p) { return p.status === 'completed'; }).length;
  var onHold = allProjects.filter(function(p) { return p.status === 'on-hold'; }).length;
  
  html += '<div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">';
  html += '<div class="glass-card rounded-xl p-4 border-l-4 border-blue-500"><p class="text-sm text-gray-500 dark:text-gray-400 mb-1">Planning</p><p class="text-2xl font-bold text-gray-800 dark:text-white">' + planning + '</p></div>';
  html += '<div class="glass-card rounded-xl p-4 border-l-4 border-green-500"><p class="text-sm text-gray-500 dark:text-gray-400 mb-1">In Progress</p><p class="text-2xl font-bold text-gray-800 dark:text-white">' + inProgress + '</p></div>';
  html += '<div class="glass-card rounded-xl p-4 border-l-4 border-yellow-500"><p class="text-sm text-gray-500 dark:text-gray-400 mb-1">On Hold</p><p class="text-2xl font-bold text-gray-800 dark:text-white">' + onHold + '</p></div>';
  html += '<div class="glass-card rounded-xl p-4 border-l-4 border-gray-500"><p class="text-sm text-gray-500 dark:text-gray-400 mb-1">Completed</p><p class="text-2xl font-bold text-gray-800 dark:text-white">' + completed + '</p></div>';
  html += '</div>';
  
  // Projects Grid
  if (projects.length === 0) {
    html += '<div class="glass-card rounded-xl p-8 text-center"><p class="text-gray-500 dark:text-gray-400">No projects match your filters</p></div>';
  } else {
    html += '<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">';
    projects.forEach(function(proj) {
      var typeInfo = getProjectTypeInfo(proj.type);
      var statusInfo = getProjectStatusInfo(proj.status);
      var assignments = appData.projectAssignments.filter(function(a) { return a.projectId === proj.id; });
      var totalHours = appData.timeEntries.filter(function(e) { return e.projectId === proj.id && e.status === 'approved'; }).reduce(function(sum, e) { return sum + e.hours; }, 0);
      var totalCost = appData.timeEntries.filter(function(e) { return e.projectId === proj.id && e.status === 'approved'; }).reduce(function(sum, e) { return sum + (e.hours * e.wageRate); }, 0);
      
      html += '<div class="glass-card rounded-xl p-5 shadow-lg hover:shadow-xl transition-all duration-300 glass-card-hover cursor-pointer" onclick="viewProjectDetails(' + proj.id + ')">';
      html += '<div class="flex justify-between items-start mb-3">';
      html += '<span class="text-3xl">' + typeInfo.icon + '</span>';
      html += '<span class="' + statusInfo.color + ' px-2 py-1 rounded-full text-xs font-medium uppercase">' + statusInfo.label + '</span>';
      html += '</div>';
      
      html += '<h3 class="font-semibold text-lg text-gray-800 dark:text-white mb-2 truncate" title="' + proj.name + '">' + proj.name + '</h3>';
      html += '<p class="text-sm text-gray-500 dark:text-gray-400 mb-2 flex items-center gap-1"><span>📍</span><span>' + getRegionName(proj.region) + '</span></p>';
      
      if (proj.address) {
        html += '<p class="text-xs text-gray-400 mb-3 truncate" title="' + proj.address + '">' + proj.address + '</p>';
      }
      
      html += '<div class="flex items-center justify-between mb-3 pt-3 border-t border-gray-200 dark:border-slate-700">';
      html += '<span class="' + typeInfo.color + ' px-2 py-1 rounded text-xs font-medium">' + typeInfo.label + '</span>';
      html += '<span class="text-xs text-gray-500 dark:text-gray-400">👥 ' + assignments.length + ' assigned</span>';
      html += '</div>';
      
      // Project stats
      html += '<div class="grid grid-cols-2 gap-2 mb-3 text-center bg-gray-50 dark:bg-slate-800 rounded-lg p-2">';
      html += '<div><p class="text-xs text-gray-500 dark:text-gray-400">Hours</p><p class="font-semibold text-gray-800 dark:text-white">' + totalHours.toFixed(1) + '</p></div>';
      html += '<div><p class="text-xs text-gray-500 dark:text-gray-400">Cost</p><p class="font-semibold text-gray-800 dark:text-white">$' + totalCost.toFixed(0) + '</p></div>';
      html += '</div>';
      
      html += '<div class="space-y-2" onclick="event.stopPropagation()">';
      html += '<div class="flex gap-2">';
      html += '<button onclick="editProject(' + proj.id + ')" class="flex-1 px-3 py-2 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 transition font-medium">✏️ Edit</button>';
      html += '<button onclick="viewProjectDetails(' + proj.id + ')" class="flex-1 px-3 py-2 border border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-300 rounded text-sm hover:bg-gray-50 dark:hover:bg-slate-800 transition font-medium">👁️ View</button>';
      html += '</div>';
      html += '<button onclick="manageProjectAssignments(' + proj.id + ')" class="w-full px-3 py-2 bg-purple-500 text-white rounded text-sm hover:bg-purple-600 transition font-medium">👥 Manage Team</button>';
      html += '</div>';
      
      html += '</div>';
    });
    html += '</div>';
  }
  
  content.innerHTML = html;
}

// Filter functions
function updateProjectFilter(type, value) {
  if (type === 'status') window.projectFilterStatus = value;
  if (type === 'type') window.projectFilterType = value;
  if (type === 'region') window.projectFilterRegion = value;
  renderPage(currentPage);
}

function updateProjectSearch(query) {
  window.projectSearchQuery = query;
  renderPage(currentPage);
}

// ================== MY PROJECTS (Employee View) ==================
function renderMyProjects(content) {
  // Get projects where user is assigned
  var myAssignments = appData.projectAssignments.filter(function(a) { 
    return a.userId === currentUser.id; 
  });
  
  var myProjectIds = myAssignments.map(function(a) { return a.projectId; });
  var allMyProjects = appData.projects.filter(function(p) { 
    return myProjectIds.indexOf(p.id) !== -1; 
  });
  
  // Filter state
  var filterStatus = window.myProjectFilterStatus || 'all';
  var filterType = window.myProjectFilterType || 'all';
  var searchQuery = window.myProjectSearchQuery || '';
  
  // Apply filters
  var projects = allMyProjects.filter(function(p) {
    var matchStatus = filterStatus === 'all' || p.status === filterStatus;
    var matchType = filterType === 'all' || p.type === filterType;
    var matchSearch = !searchQuery || p.name.toLowerCase().includes(searchQuery.toLowerCase()) || (p.address && p.address.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchStatus && matchType && matchSearch;
  });
  
  var html = '<div class="mb-6">';
  html += '<div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">';
  html += '<div><h2 class="text-2xl font-bold text-gray-800 dark:text-white">My Projects</h2>';
  html += '<p class="text-gray-600 dark:text-gray-400">Projects you are assigned to • Showing ' + projects.length + ' of ' + allMyProjects.length + '</p></div>';
  html += '</div>';
  
  // Filters
  html += '<div class="glass-card rounded-xl p-4 mb-6 shadow-lg">';
  html += '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">';
  
  // Search
  html += '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Search</label>';
  html += '<input type="text" id="myProjectSearch" value="' + searchQuery + '" placeholder="Search my projects..." class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white" onkeyup="updateMyProjectSearch(this.value)"></div>';
  
  // Status filter
  html += '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Status</label>';
  html += '<select id="myProjectStatusFilter" onchange="updateMyProjectFilter(\'status\', this.value)" class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white">';
  html += '<option value="all"' + (filterStatus === 'all' ? ' selected' : '') + '>All Status</option>';
  Object.keys(PROJECT_STATUS).forEach(function(key) {
    html += '<option value="' + key + '"' + (filterStatus === key ? ' selected' : '') + '>' + PROJECT_STATUS[key].label + '</option>';
  });
  html += '</select></div>';
  
  // Type filter
  html += '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Type</label>';
  html += '<select id="myProjectTypeFilter" onchange="updateMyProjectFilter(\'type\', this.value)" class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white">';
  html += '<option value="all"' + (filterType === 'all' ? ' selected' : '') + '>All Types</option>';
  Object.keys(PROJECT_TYPES).forEach(function(key) {
    html += '<option value="' + key + '"' + (filterType === key ? ' selected' : '') + '>' + PROJECT_TYPES[key].label + '</option>';
  });
  html += '</select></div>';
  
  html += '</div></div>';
  html += '</div>';
  
  // Statistics Cards
  var inProgress = allMyProjects.filter(function(p) { return p.status === 'in-progress'; }).length;
  var planning = allMyProjects.filter(function(p) { return p.status === 'planning'; }).length;
  var completed = allMyProjects.filter(function(p) { return p.status === 'completed'; }).length;
  var onHold = allMyProjects.filter(function(p) { return p.status === 'on-hold'; }).length;
  
  // Calculate my stats across all projects
  var myTotalHours = appData.timeEntries.filter(function(e) { 
    return e.userId === currentUser.id && e.status === 'approved' && myProjectIds.indexOf(e.projectId) !== -1;
  }).reduce(function(sum, e) { return sum + e.hours; }, 0);
  
  var myPendingHours = appData.timeEntries.filter(function(e) { 
    return e.userId === currentUser.id && e.status === 'pending' && myProjectIds.indexOf(e.projectId) !== -1;
  }).reduce(function(sum, e) { return sum + e.hours; }, 0);
  
  html += '<div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">';
  html += '<div class="glass-card rounded-xl p-4 border-l-4 border-purple-500"><p class="text-sm text-gray-500 dark:text-gray-400 mb-1">My Projects</p><p class="text-2xl font-bold text-gray-800 dark:text-white">' + allMyProjects.length + '</p></div>';
  html += '<div class="glass-card rounded-xl p-4 border-l-4 border-green-500"><p class="text-sm text-gray-500 dark:text-gray-400 mb-1">Active</p><p class="text-2xl font-bold text-gray-800 dark:text-white">' + inProgress + '</p></div>';
  html += '<div class="glass-card rounded-xl p-4 border-l-4 border-blue-500"><p class="text-sm text-gray-500 dark:text-gray-400 mb-1">My Hours</p><p class="text-2xl font-bold text-gray-800 dark:text-white">' + myTotalHours.toFixed(1) + '</p></div>';
  html += '<div class="glass-card rounded-xl p-4 border-l-4 border-orange-500"><p class="text-sm text-gray-500 dark:text-gray-400 mb-1">Pending</p><p class="text-2xl font-bold text-gray-800 dark:text-white">' + myPendingHours.toFixed(1) + 'h</p></div>';
  html += '</div>';
  
  // Projects Grid
  if (projects.length === 0) {
    html += '<div class="glass-card rounded-xl p-12 text-center">';
    html += '<div class="text-6xl mb-4">📁</div>';
    if (allMyProjects.length === 0) {
      html += '<p class="text-gray-500 dark:text-gray-400 text-lg mb-2">No projects assigned yet</p>';
      html += '<p class="text-sm text-gray-400 dark:text-gray-500">You\'ll see projects here once you\'re assigned to them</p>';
    } else {
      html += '<p class="text-gray-500 dark:text-gray-400 text-lg">No projects match your filters</p>';
    }
    html += '</div>';
  } else {
    html += '<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">';
    projects.forEach(function(proj) {
      var typeInfo = getProjectTypeInfo(proj.type);
      var statusInfo = getProjectStatusInfo(proj.status);
      var assignments = appData.projectAssignments.filter(function(a) { return a.projectId === proj.id; });
      
      // Calculate MY hours and cost for this project
      var myProjectHours = appData.timeEntries.filter(function(e) { 
        return e.projectId === proj.id && e.userId === currentUser.id && e.status === 'approved'; 
      }).reduce(function(sum, e) { return sum + e.hours; }, 0);
      
      var myProjectCost = appData.timeEntries.filter(function(e) { 
        return e.projectId === proj.id && e.userId === currentUser.id && e.status === 'approved'; 
      }).reduce(function(sum, e) { return sum + (e.hours * e.wageRate); }, 0);
      
      var myPendingEntries = appData.timeEntries.filter(function(e) { 
        return e.projectId === proj.id && e.userId === currentUser.id && e.status === 'pending'; 
      }).length;
      
      // Total project stats
      var totalHours = appData.timeEntries.filter(function(e) { return e.projectId === proj.id && e.status === 'approved'; }).reduce(function(sum, e) { return sum + e.hours; }, 0);
      
      html += '<div class="glass-card rounded-xl p-5 shadow-lg hover:shadow-xl transition-all duration-300 glass-card-hover cursor-pointer" onclick="viewMyProjectDetails(' + proj.id + ')">';
      html += '<div class="flex justify-between items-start mb-3">';
      html += '<span class="text-3xl">' + typeInfo.icon + '</span>';
      html += '<span class="' + statusInfo.color + ' px-2 py-1 rounded-full text-xs font-medium uppercase">' + statusInfo.label + '</span>';
      html += '</div>';
      
      html += '<h3 class="font-semibold text-lg text-gray-800 dark:text-white mb-2 truncate" title="' + proj.name + '">' + proj.name + '</h3>';
      html += '<p class="text-sm text-gray-500 dark:text-gray-400 mb-2 flex items-center gap-1"><span>📍</span><span>' + getRegionName(proj.region) + '</span></p>';
      
      if (proj.address) {
        html += '<p class="text-xs text-gray-400 mb-3 truncate" title="' + proj.address + '">' + proj.address + '</p>';
      }
      
      html += '<div class="flex items-center justify-between mb-3 pt-3 border-t border-gray-200 dark:border-slate-700">';
      html += '<span class="' + typeInfo.color + ' px-2 py-1 rounded text-xs font-medium">' + typeInfo.label + '</span>';
      html += '<span class="text-xs text-gray-500 dark:text-gray-400">👥 ' + assignments.length + ' team</span>';
      html += '</div>';
      
      // My contribution stats
      html += '<div class="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3 mb-3 border border-blue-200 dark:border-blue-800">';
      html += '<p class="text-xs font-semibold text-blue-600 dark:text-blue-400 mb-2">My Contribution</p>';
      html += '<div class="grid grid-cols-2 gap-2 text-center">';
      html += '<div><p class="text-xs text-gray-600 dark:text-gray-400">My Hours</p><p class="font-bold text-gray-800 dark:text-white">' + myProjectHours.toFixed(1) + '</p></div>';
      html += '<div><p class="text-xs text-gray-600 dark:text-gray-400">My Value</p><p class="font-bold text-gray-800 dark:text-white">$' + myProjectCost.toFixed(0) + '</p></div>';
      html += '</div>';
      if (myPendingEntries > 0) {
        html += '<p class="text-xs text-orange-600 dark:text-orange-400 mt-2 text-center font-medium">' + myPendingEntries + ' pending approval</p>';
      }
      html += '</div>';
      
      // Project total stats
      html += '<div class="grid grid-cols-2 gap-2 mb-3 text-center bg-gray-50 dark:bg-slate-800 rounded-lg p-2">';
      html += '<div><p class="text-xs text-gray-500 dark:text-gray-400">Total Hours</p><p class="font-semibold text-gray-800 dark:text-white">' + totalHours.toFixed(1) + '</p></div>';
      html += '<div><p class="text-xs text-gray-500 dark:text-gray-400">Team Size</p><p class="font-semibold text-gray-800 dark:text-white">' + assignments.length + '</p></div>';
      html += '</div>';
      
      html += '<div class="space-y-2" onclick="event.stopPropagation()">';
      html += '<button onclick="viewMyProjectDetails(' + proj.id + ')" class="w-full px-3 py-2 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 transition font-medium">👁️ View Details</button>';
      html += '</div>';
      
      html += '</div>';
    });
    html += '</div>';
  }
  
  content.innerHTML = html;
}

// Filter functions for My Projects
function updateMyProjectFilter(type, value) {
  if (type === 'status') window.myProjectFilterStatus = value;
  if (type === 'type') window.myProjectFilterType = value;
  refreshCurrentPage();
}

function updateMyProjectSearch(query) {
  window.myProjectSearchQuery = query;
  refreshCurrentPage();
}

// View My Project Details (Employee-specific view)
function viewMyProjectDetails(projectId) {
  var project = appData.projects.find(function(p) { return p.id === projectId; });
  if (!project) {
    showToast('Project not found', 'error');
    return;
  }
  
  var modal = document.createElement('div');
  modal.id = 'myProjectDetailsModal';
  modal.className = 'fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4';
  modal.onclick = function(e) { if (e.target === modal) closeModal('myProjectDetailsModal'); };
  
  var typeInfo = getProjectTypeInfo(project.type);
  var statusInfo = getProjectStatusInfo(project.status);
  var assignments = appData.projectAssignments.filter(function(a) { return a.projectId === projectId; });
  
  // My stats
  var myEntries = appData.timeEntries.filter(function(e) { 
    return e.projectId === projectId && e.userId === currentUser.id; 
  });
  
  var myApprovedHours = myEntries.filter(function(e) { return e.status === 'approved'; }).reduce(function(sum, e) { return sum + e.hours; }, 0);
  var myPendingHours = myEntries.filter(function(e) { return e.status === 'pending'; }).reduce(function(sum, e) { return sum + e.hours; }, 0);
  var myRejectedHours = myEntries.filter(function(e) { return e.status === 'rejected'; }).reduce(function(sum, e) { return sum + e.hours; }, 0);
  var myTotalCost = myEntries.filter(function(e) { return e.status === 'approved'; }).reduce(function(sum, e) { return sum + (e.hours * e.wageRate); }, 0);
  
  // Project total stats
  var totalHours = appData.timeEntries.filter(function(e) { return e.projectId === projectId && e.status === 'approved'; }).reduce(function(sum, e) { return sum + e.hours; }, 0);
  
  var html = '<div class="glass-card rounded-xl p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto" onclick="event.stopPropagation()">';
  html += '<div class="flex justify-between items-start mb-6">';
  html += '<div class="flex items-center gap-4"><span class="text-6xl">' + typeInfo.icon + '</span><div><h3 class="text-3xl font-bold text-gray-800 dark:text-white">' + project.name + '</h3>';
  html += '<p class="text-gray-600 dark:text-gray-400">' + getRegionName(project.region) + '</p></div></div>';
  html += '<button onclick="closeModal(\'myProjectDetailsModal\')" class="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 text-3xl transition">&times;</button>';
  html += '</div>';
  
  // Status and Type badges
  html += '<div class="flex gap-3 mb-6">';
  html += '<span class="' + statusInfo.color + ' px-4 py-2 rounded-full text-sm font-medium">' + statusInfo.label + '</span>';
  html += '<span class="' + typeInfo.color + ' px-4 py-2 rounded text-sm font-medium">' + typeInfo.label + '</span>';
  html += '</div>';
  
  // My Contribution Stats
  html += '<div class="bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl p-6 mb-6 text-white shadow-xl">';
  html += '<h4 class="font-bold text-xl mb-4">My Contribution to this Project</h4>';
  html += '<div class="grid grid-cols-2 md:grid-cols-4 gap-4">';
  html += '<div class="text-center"><p class="text-blue-100 text-sm mb-1">Approved Hours</p><p class="text-3xl font-bold">' + myApprovedHours.toFixed(1) + '</p></div>';
  html += '<div class="text-center"><p class="text-blue-100 text-sm mb-1">Pending Hours</p><p class="text-3xl font-bold">' + myPendingHours.toFixed(1) + '</p></div>';
  html += '<div class="text-center"><p class="text-blue-100 text-sm mb-1">My Value</p><p class="text-3xl font-bold">$' + myTotalCost.toFixed(0) + '</p></div>';
  html += '<div class="text-center"><p class="text-blue-100 text-sm mb-1">Total Entries</p><p class="text-3xl font-bold">' + myEntries.length + '</p></div>';
  html += '</div>';
  html += '</div>';
  
  // Project Details
  if (project.address || project.description || project.createdAt) {
    html += '<div class="glass-card p-6 mb-6">';
    html += '<h4 class="font-semibold text-lg text-gray-800 dark:text-white mb-4">Project Information</h4>';
    html += '<div class="grid grid-cols-1 md:grid-cols-2 gap-4">';
    
    if (project.address) {
      html += '<div><p class="text-sm text-gray-500 dark:text-gray-400 mb-1">Location</p><p class="text-gray-800 dark:text-white">📍 ' + project.address + '</p></div>';
    }
    
    html += '<div><p class="text-sm text-gray-500 dark:text-gray-400 mb-1">Team Size</p><p class="text-gray-800 dark:text-white">👥 ' + assignments.length + ' members</p></div>';
    
    html += '<div><p class="text-sm text-gray-500 dark:text-gray-400 mb-1">Total Project Hours</p><p class="text-gray-800 dark:text-white">⏱️ ' + totalHours.toFixed(1) + ' hours</p></div>';
    
    if (project.createdAt) {
      html += '<div><p class="text-sm text-gray-500 dark:text-gray-400 mb-1">Created</p><p class="text-gray-800 dark:text-white">' + new Date(project.createdAt).toLocaleDateString() + '</p></div>';
    }
    
    html += '</div>';
    
    if (project.description) {
      html += '<div class="mt-4 pt-4 border-t border-gray-200 dark:border-slate-700"><p class="text-sm text-gray-500 dark:text-gray-400 mb-2">Description</p><p class="text-gray-800 dark:text-white">' + project.description + '</p></div>';
    }
    html += '</div>';
  }
  
  // Team Members
  if (assignments.length > 0) {
    html += '<div class="glass-card p-6 mb-6">';
    html += '<h4 class="font-semibold text-lg text-gray-800 dark:text-white mb-4">Team Members (' + assignments.length + ')</h4>';
    html += '<div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">';
    
    assignments.forEach(function(assignment) {
      var user = appData.users.find(function(u) { return u.id === assignment.userId; });
      if (user) {
        var userHours = appData.timeEntries.filter(function(e) { 
          return e.userId === user.id && e.projectId === projectId && e.status === 'approved'; 
        }).reduce(function(sum, e) { return sum + e.hours; }, 0);
        
        var isMe = user.id === currentUser.id;
        var borderClass = isMe ? 'border-2 border-blue-500' : '';
        
        html += '<div class="flex flex-col items-center p-3 bg-gray-50 dark:bg-slate-800 rounded-lg hover:shadow-md transition ' + borderClass + '">';
        html += '<div class="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-white flex items-center justify-center font-bold text-sm shadow-md mb-2">' + getInitials(user.name) + '</div>';
        html += '<p class="font-medium text-sm text-gray-800 dark:text-white text-center truncate w-full" title="' + user.name + '">' + user.name + '</p>';
        html += '<p class="text-xs text-gray-500 dark:text-gray-400">' + userHours.toFixed(1) + 'h</p>';
        if (isMe) {
          html += '<span class="text-xs font-bold text-blue-600 dark:text-blue-400 mt-1">You</span>';
        }
        html += '</div>';
      }
    });
    
    html += '</div></div>';
  }
  
  // My Recent Entries
  var myRecentEntries = myEntries.sort(function(a, b) { return new Date(b.date) - new Date(a.date); }).slice(0, 10);
  
  if (myRecentEntries.length > 0) {
    html += '<div class="glass-card p-6 mb-6">';
    html += '<h4 class="font-semibold text-lg text-gray-800 dark:text-white mb-4">My Time Entries</h4>';
    html += '<div class="overflow-x-auto"><table class="w-full"><thead class="bg-gray-50 dark:bg-slate-800"><tr>';
    html += '<th class="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400">Date</th>';
    html += '<th class="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400">Hours</th>';
    html += '<th class="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400">Rate</th>';
    html += '<th class="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400">Value</th>';
    html += '<th class="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400">Status</th>';
    html += '<th class="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400">Notes</th>';
    html += '</tr></thead><tbody class="divide-y divide-gray-100 dark:divide-slate-700">';
    
    myRecentEntries.forEach(function(entry) {
      var statusColors = {
        'pending': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
        'approved': 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
        'rejected': 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
      };
      
      var value = entry.hours * entry.wageRate;
      
      html += '<tr class="hover:bg-gray-50 dark:hover:bg-slate-800/50">';
      html += '<td class="px-4 py-2 text-sm text-gray-700 dark:text-gray-300">' + new Date(entry.date).toLocaleDateString() + '</td>';
      html += '<td class="px-4 py-2 text-sm font-semibold text-gray-800 dark:text-white">' + entry.hours.toFixed(2) + '</td>';
      html += '<td class="px-4 py-2 text-sm text-gray-700 dark:text-gray-300">$' + entry.wageRate.toFixed(2) + '</td>';
      html += '<td class="px-4 py-2 text-sm font-semibold text-gray-800 dark:text-white">$' + value.toFixed(2) + '</td>';
      html += '<td class="px-4 py-2"><span class="' + statusColors[entry.status] + ' px-2 py-1 rounded-full text-xs font-medium uppercase">' + entry.status + '</span></td>';
      html += '<td class="px-4 py-2 text-sm text-gray-600 dark:text-gray-400"><div class="max-w-[200px] truncate" title="' + (entry.notes || '-') + '">' + (entry.notes || '-') + '</div></td>';
      html += '</tr>';
    });
    
    html += '</tbody></table></div></div>';
  }
  
  // Action Buttons
  html += '<div class="flex gap-3">';
  html += '<button onclick="closeModal(\'myProjectDetailsModal\')" class="flex-1 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition font-medium">Close</button>';
  html += '</div>';
  
  html += '</div>';
  
  modal.innerHTML = html;
  document.body.appendChild(modal);
}

// ================== PROJECTS PANEL ==================
function renderProjectsPanel(content) {
  if (currentUser.role === 'employee') {
    content.innerHTML = '<div class="glass-card rounded-xl p-8 text-center"><p class="text-red-500 text-lg">⛔ Access denied.</p></div>';
    return;
  }
  
  var isAdmin = currentUser.role === 'admin';
  var projects = isAdmin ? appData.projects : appData.projects.filter(function(p) { return p.region === currentUser.region; });
  
  var html = '<div class="mb-6">';
  html += '<h2 class="text-2xl font-bold text-gray-800 dark:text-white mb-2">Projects Panel</h2>';
  html += '<p class="text-gray-600 dark:text-gray-400">Comprehensive project management and team assignments</p>';
  html += '</div>';
  
  // View Toggle
  var viewMode = window.projectPanelView || 'table';
  html += '<div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">';
  html += '<div class="flex flex-wrap gap-2">';
  html += '<button onclick="switchProjectPanelView(\'table\')" class="px-4 py-2 rounded-lg font-medium transition ' + (viewMode === 'table' ? 'bg-blue-500 text-white' : 'bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-gray-300') + '">📋 Table</button>';
  html += '<button onclick="switchProjectPanelView(\'timeline\')" class="px-4 py-2 rounded-lg font-medium transition ' + (viewMode === 'timeline' ? 'bg-blue-500 text-white' : 'bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-gray-300') + '">📅 Timeline</button>';
  html += '<button onclick="switchProjectPanelView(\'board\')" class="px-4 py-2 rounded-lg font-medium transition ' + (viewMode === 'board' ? 'bg-blue-500 text-white' : 'bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-gray-300') + '">📊 Board</button>';
  html += '</div>';
  html += '<button onclick="showAddProjectModal()" class="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition font-medium shadow-md">+ New Project</button>';
  html += '</div>';
  
  if (viewMode === 'table') {
    html += renderProjectsTableView(projects);
  } else if (viewMode === 'timeline') {
    html += renderProjectsTimelineView(projects);
  } else if (viewMode === 'board') {
    html += renderProjectsBoardView(projects);
  }
  
  content.innerHTML = html;
}

function renderProjectsTableView(projects) {
  var html = '<div class="glass-card rounded-xl shadow-lg overflow-hidden">';
  html += '<div class="overflow-x-auto"><table class="w-full"><thead class="bg-gray-50 dark:bg-slate-800"><tr>';
  html += '<th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Project</th>';
  html += '<th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Type</th>';
  html += '<th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Region</th>';
  html += '<th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>';
  html += '<th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Team</th>';
  html += '<th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Hours</th>';
  html += '<th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Cost</th>';
  html += '<th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Progress</th>';
  html += '<th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>';
  html += '</tr></thead><tbody class="divide-y divide-gray-100 dark:divide-slate-700">';
  
  if (projects.length === 0) {
    html += '<tr><td colspan="9" class="px-6 py-8 text-center text-gray-500 dark:text-gray-400">No projects found</td></tr>';
  } else {
    projects.forEach(function(proj) {
      var typeInfo = getProjectTypeInfo(proj.type);
      var statusInfo = getProjectStatusInfo(proj.status);
      var assignments = appData.projectAssignments.filter(function(a) { return a.projectId === proj.id; });
      var totalHours = appData.timeEntries.filter(function(e) { return e.projectId === proj.id && e.status === 'approved'; }).reduce(function(sum, e) { return sum + e.hours; }, 0);
      var totalCost = appData.timeEntries.filter(function(e) { return e.projectId === proj.id && e.status === 'approved'; }).reduce(function(sum, e) { return sum + (e.hours * e.wageRate); }, 0);
      var pendingHours = appData.timeEntries.filter(function(e) { return e.projectId === proj.id && e.status === 'pending'; }).length;
      
      // Calculate progress based on status
      var progress = proj.status === 'completed' ? 100 : proj.status === 'in-progress' ? 65 : proj.status === 'planning' ? 20 : 45;
      
      html += '<tr class="hover:bg-gray-50 dark:hover:bg-slate-800/50 transition cursor-pointer" onclick="viewProjectDetails(' + proj.id + ')">';
      html += '<td class="px-6 py-4"><div class="flex items-center gap-3"><span class="text-2xl">' + typeInfo.icon + '</span><div><div class="font-medium text-gray-900 dark:text-white">' + proj.name + '</div>';
      if (proj.address) html += '<div class="text-xs text-gray-500 dark:text-gray-400 truncate max-w-[200px]" title="' + proj.address + '">' + proj.address + '</div>';
      html += '</div></div></td>';
      html += '<td class="px-6 py-4"><span class="' + typeInfo.color + ' px-2 py-1 rounded text-xs font-medium whitespace-nowrap">' + typeInfo.label + '</span></td>';
      html += '<td class="px-6 py-4 text-sm text-gray-700 dark:text-gray-300">' + getRegionName(proj.region) + '</td>';
      html += '<td class="px-6 py-4"><span class="' + statusInfo.color + ' px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap">' + statusInfo.label + '</span></td>';
      html += '<td class="px-6 py-4"><div class="flex items-center gap-2"><span class="font-medium text-gray-800 dark:text-white">' + assignments.length + '</span>';
      if (pendingHours > 0) html += '<span class="bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 px-2 py-0.5 rounded-full text-xs">' + pendingHours + ' pending</span>';
      html += '</div></td>';
      html += '<td class="px-6 py-4 text-sm font-semibold text-gray-800 dark:text-white">' + totalHours.toFixed(1) + 'h</td>';
      html += '<td class="px-6 py-4 text-sm font-semibold text-gray-800 dark:text-white">$' + totalCost.toFixed(0) + '</td>';
      html += '<td class="px-6 py-4"><div class="flex items-center gap-2"><div class="flex-1 bg-gray-200 dark:bg-slate-700 rounded-full h-2 min-w-[60px]"><div class="bg-blue-500 h-2 rounded-full transition-all duration-300" style="width: ' + progress + '%"></div></div><span class="text-xs font-medium text-gray-600 dark:text-gray-400 whitespace-nowrap">' + progress + '%</span></div></td>';
      html += '<td class="px-6 py-4" onclick="event.stopPropagation()"><div class="flex gap-2">';
      html += '<button onclick="manageProjectAssignments(' + proj.id + ')" class="px-3 py-1 bg-purple-500 text-white rounded text-xs hover:bg-purple-600 transition font-medium" title="Manage Team">👥</button>';
      html += '<button onclick="editProject(' + proj.id + ')" class="px-3 py-1 bg-blue-500 text-white rounded text-xs hover:bg-blue-600 transition font-medium" title="Edit">✏️</button>';
      html += '</div></td>';
      html += '</tr>';
    });
  }
  
  html += '</tbody></table></div></div>';
  return html;
}

function renderProjectsTimelineView(projects) {
  var sortedProjects = projects.sort(function(a, b) {
    return new Date(b.createdAt) - new Date(a.createdAt);
  });
  
  var html = '<div class="space-y-4">';
  
  if (sortedProjects.length === 0) {
    html += '<div class="glass-card rounded-xl p-8 text-center"><p class="text-gray-500 dark:text-gray-400">No projects found</p></div>';
  } else {
    sortedProjects.forEach(function(proj, index) {
      var typeInfo = getProjectTypeInfo(proj.type);
      var statusInfo = getProjectStatusInfo(proj.status);
      var assignments = appData.projectAssignments.filter(function(a) { return a.projectId === proj.id; });
      var createdDate = new Date(proj.createdAt);
      var totalHours = appData.timeEntries.filter(function(e) { return e.projectId === proj.id && e.status === 'approved'; }).reduce(function(sum, e) { return sum + e.hours; }, 0);
      var totalCost = appData.timeEntries.filter(function(e) { return e.projectId === proj.id && e.status === 'approved'; }).reduce(function(sum, e) { return sum + (e.hours * e.wageRate); }, 0);
      
      html += '<div class="glass-card rounded-xl p-6 shadow-lg hover:shadow-xl transition-all relative">';
      
      // Timeline connector
      if (index < sortedProjects.length - 1) {
        html += '<div class="absolute left-9 top-full w-0.5 h-4 bg-blue-300 dark:bg-blue-700"></div>';
      }
      
      html += '<div class="flex gap-4">';
      html += '<div class="flex-shrink-0">';
      html += '<div class="w-14 h-14 rounded-full ' + typeInfo.color + ' flex items-center justify-center text-3xl shadow-lg">' + typeInfo.icon + '</div>';
      html += '</div>';
      
      html += '<div class="flex-1">';
      html += '<div class="flex justify-between items-start mb-3">';
      html += '<div><h3 class="font-semibold text-xl text-gray-800 dark:text-white mb-1">' + proj.name + '</h3>';
      html += '<p class="text-sm text-gray-500 dark:text-gray-400">Created ' + createdDate.toLocaleDateString() + ' • ' + getRegionName(proj.region) + '</p></div>';
      html += '<span class="' + statusInfo.color + ' px-3 py-1 rounded-full text-xs font-medium">' + statusInfo.label + '</span>';
      html += '</div>';
      
      if (proj.description) {
        html += '<p class="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">' + proj.description + '</p>';
      }
      
      if (proj.address) {
        html += '<p class="text-sm text-gray-500 dark:text-gray-400 mb-3 flex items-center gap-2"><span>📍</span><span>' + proj.address + '</span></p>';
      }
      
      html += '<div class="grid grid-cols-3 gap-3 mb-4 bg-gray-50 dark:bg-slate-800 rounded-lg p-3">';
      html += '<div class="text-center"><p class="text-xs text-gray-500 dark:text-gray-400 mb-1">Team</p><p class="font-semibold text-gray-800 dark:text-white">' + assignments.length + '</p></div>';
      html += '<div class="text-center"><p class="text-xs text-gray-500 dark:text-gray-400 mb-1">Hours</p><p class="font-semibold text-gray-800 dark:text-white">' + totalHours.toFixed(1) + '</p></div>';
      html += '<div class="text-center"><p class="text-xs text-gray-500 dark:text-gray-400 mb-1">Cost</p><p class="font-semibold text-gray-800 dark:text-white">$' + totalCost.toFixed(0) + '</p></div>';
      html += '</div>';
      
      html += '<div class="flex flex-wrap gap-2">';
      html += '<button onclick="viewProjectDetails(' + proj.id + ')" class="px-4 py-2 bg-blue-500 text-white rounded-lg text-sm hover:bg-blue-600 transition font-medium">View Details</button>';
      html += '<button onclick="manageProjectAssignments(' + proj.id + ')" class="px-4 py-2 bg-purple-500 text-white rounded-lg text-sm hover:bg-purple-600 transition font-medium">Manage Team</button>';
      html += '<button onclick="editProject(' + proj.id + ')" class="px-4 py-2 border border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-300 rounded-lg text-sm hover:bg-gray-50 dark:hover:bg-slate-800 transition font-medium">Edit</button>';
      html += '</div>';
      
      html += '</div></div></div>';
    });
  }
  
  html += '</div>';
  return html;
}

function renderProjectsBoardView(projects) {
  var statuses = ['planning', 'in-progress', 'on-hold', 'completed'];
  
  var html = '<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">';
  
  statuses.forEach(function(status) {
    var statusInfo = getProjectStatusInfo(status);
    var statusProjects = projects.filter(function(p) { return p.status === status; });
    
    html += '<div class="glass-card rounded-xl p-4 shadow-lg">';
    html += '<div class="flex justify-between items-center mb-4 pb-3 border-b border-gray-200 dark:border-slate-700">';
    html += '<h3 class="font-semibold text-gray-800 dark:text-white">' + statusInfo.label + '</h3>';
    html += '<span class="' + statusInfo.color + ' px-3 py-1 rounded-full text-xs font-bold">' + statusProjects.length + '</span>';
    html += '</div>';
    
    html += '<div class="space-y-3 max-h-[600px] overflow-y-auto">';
    
    if (statusProjects.length === 0) {
      html += '<p class="text-sm text-gray-400 dark:text-gray-500 text-center py-8">No projects</p>';
    } else {
      statusProjects.forEach(function(proj) {
        var typeInfo = getProjectTypeInfo(proj.type);
        var assignments = appData.projectAssignments.filter(function(a) { return a.projectId === proj.id; });
        var totalHours = appData.timeEntries.filter(function(e) { return e.projectId === proj.id && e.status === 'approved'; }).reduce(function(sum, e) { return sum + e.hours; }, 0);
        
        html += '<div class="bg-white dark:bg-slate-800 rounded-lg p-4 shadow-sm hover:shadow-md transition-all cursor-pointer border border-gray-200 dark:border-slate-700" onclick="viewProjectDetails(' + proj.id + ')">';
        html += '<div class="flex items-center gap-2 mb-3">';
        html += '<span class="text-2xl">' + typeInfo.icon + '</span>';
        html += '<h4 class="font-medium text-sm text-gray-800 dark:text-white truncate flex-1" title="' + proj.name + '">' + proj.name + '</h4>';
        html += '</div>';
        
        html += '<p class="text-xs text-gray-500 dark:text-gray-400 mb-3 flex items-center gap-1"><span>📍</span><span>' + getRegionName(proj.region) + '</span></p>';
        
        if (proj.address) {
          html += '<p class="text-xs text-gray-400 dark:text-gray-500 mb-3 truncate" title="' + proj.address + '">' + proj.address + '</p>';
        }
        
        html += '<div class="flex justify-between items-center mb-3 pt-2 border-t border-gray-100 dark:border-slate-700">';
        html += '<span class="' + typeInfo.color + ' px-2 py-1 rounded text-xs font-medium">' + typeInfo.label + '</span>';
        html += '<span class="text-xs text-gray-500 dark:text-gray-400">👥 ' + assignments.length + '</span>';
        html += '</div>';
        
        html += '<div class="grid grid-cols-2 gap-2 text-center bg-gray-50 dark:bg-slate-700 rounded p-2">';
        html += '<div><p class="text-xs text-gray-500 dark:text-gray-400">Hours</p><p class="font-semibold text-gray-800 dark:text-white text-sm">' + totalHours.toFixed(1) + '</p></div>';
        html += '<div><p class="text-xs text-gray-500 dark:text-gray-400">Team</p><p class="font-semibold text-gray-800 dark:text-white text-sm">' + assignments.length + '</p></div>';
        html += '</div>';
        
        html += '</div>';
      });
    }
    
    html += '</div></div>';
  });
  
  html += '</div>';
  return html;
}

function switchProjectPanelView(view) {
  window.projectPanelView = view;
  renderPage('projects-panel');
}

// ================== PROJECT REQUESTS ==================
function renderProjectRequests(content) {
  if (currentUser.role === 'employee') {
    content.innerHTML = '<div class="glass-card rounded-xl p-8 text-center"><p class="text-red-500 text-lg">⛔ Access denied.</p></div>';
    return;
  }
  
  var isAdmin = currentUser.role === 'admin';
  var requests = appData.projectRequests || [];
  
  if (!isAdmin) {
    requests = requests.filter(function(r) { return r.region === currentUser.region; });
  }
  
  var pending = requests.filter(function(r) { return r.status === 'pending'; });
  var approved = requests.filter(function(r) { return r.status === 'approved'; });
  var rejected = requests.filter(function(r) { return r.status === 'rejected'; });
  
  var html = '<div class="mb-6">';
  html += '<h2 class="text-2xl font-bold text-gray-800 dark:text-white mb-2">Project Requests</h2>';
  html += '<p class="text-gray-600 dark:text-gray-400">Review and approve project requests from clients or team members</p>';
  html += '</div>';
  
  html += '<div class="grid grid-cols-3 gap-4 mb-6">';
  html += '<div class="glass-card rounded-xl p-4 border-l-4 border-orange-500"><p class="text-sm text-gray-500 dark:text-gray-400 mb-1">Pending Review</p><p class="text-3xl font-bold text-orange-600 dark:text-orange-400">' + pending.length + '</p></div>';
  html += '<div class="glass-card rounded-xl p-4 border-l-4 border-green-500"><p class="text-sm text-gray-500 dark:text-gray-400 mb-1">Approved</p><p class="text-3xl font-bold text-green-600 dark:text-green-400">' + approved.length + '</p></div>';
  html += '<div class="glass-card rounded-xl p-4 border-l-4 border-red-500"><p class="text-sm text-gray-500 dark:text-gray-400 mb-1">Rejected</p><p class="text-3xl font-bold text-red-600 dark:text-red-400">' + rejected.length + '</p></div>';
  html += '</div>';
  
  if (requests.length === 0) {
    html += '<div class="glass-card rounded-xl p-12 text-center">';
    html += '<div class="text-6xl mb-4">📝</div>';
    html += '<p class="text-gray-500 dark:text-gray-400 text-lg mb-2">No project requests yet</p>';
    html += '<p class="text-sm text-gray-400 dark:text-gray-500">Project requests will appear here when submitted</p>';
    html += '</div>';
  } else {
    html += '<div class="glass-card rounded-xl p-8 text-center">';
    html += '<div class="text-5xl mb-4">🚧</div>';
    html += '<p class="text-gray-500 dark:text-gray-400 text-lg mb-2">Project Request Review Interface</p>';
    html += '<p class="text-sm text-gray-400 dark:text-gray-500">Coming soon - Full request management system</p>';
    html += '</div>';
  }
  
  content.innerHTML = html;
}

// ================== MODALS ==================

// Add Project Modal
function showAddProjectModal() {
  var modal = document.createElement('div');
  modal.id = 'addProjectModal';
  modal.className = 'fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4';
  modal.onclick = function(e) { if (e.target === modal) closeModal('addProjectModal'); };
  
  var html = '<div class="glass-card rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto" onclick="event.stopPropagation()">';
  html += '<h3 class="text-xl font-bold text-gray-800 dark:text-white mb-4">Add New Project</h3>';
  html += '<form id="addProjectForm" class="space-y-4">';
  
  html += '<div class="grid grid-cols-1 md:grid-cols-2 gap-4">';
  html += '<div class="md:col-span-2"><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Project Name *</label>';
  html += '<input type="text" id="newProjectName" required class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white" placeholder="e.g. Main Street Renovation"></div>';
  
  html += '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Project Type *</label>';
  html += '<select id="newProjectType" required class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white">';
  Object.keys(PROJECT_TYPES).forEach(function(key) {
    html += '<option value="' + key + '">' + PROJECT_TYPES[key].label + '</option>';
  });
  html += '</select></div>';
  
  html += '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Region *</label>';
  html += '<select id="newProjectRegion" required class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white">';
  Object.keys(REGIONS).forEach(function(key) {
    if (key !== 'all') {
      var selected = currentUser.role !== 'admin' && key === currentUser.region ? ' selected' : '';
      html += '<option value="' + key + '"' + selected + '>' + REGIONS[key] + '</option>';
    }
  });
  html += '</select></div>';
  
  html += '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Status *</label>';
  html += '<select id="newProjectStatus" required class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white">';
  Object.keys(PROJECT_STATUS).forEach(function(key) {
    html += '<option value="' + key + '">' + PROJECT_STATUS[key].label + '</option>';
  });
  html += '</select></div>';
  
  html += '<div class="md:col-span-2"><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Address</label>';
  html += '<input type="text" id="newProjectAddress" class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white" placeholder="Project location"></div>';
  html += '</div>';
  
  html += '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Description</label>';
  html += '<textarea id="newProjectDescription" rows="3" class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white" placeholder="Project details..."></textarea></div>';
  
  html += '<div class="flex gap-3 pt-4">';
  html += '<button type="button" onclick="closeModal(\'addProjectModal\')" class="flex-1 py-3 border border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-800 transition font-medium">Cancel</button>';
  html += '<button type="submit" class="flex-1 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition font-medium">Create Project</button>';
  html += '</div></form></div>';
  
  modal.innerHTML = html;
  document.body.appendChild(modal);
  
  document.getElementById('addProjectForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    var newProject = {
      id: Date.now(),
      name: document.getElementById('newProjectName').value.trim(),
      type: document.getElementById('newProjectType').value,
      region: document.getElementById('newProjectRegion').value,
      status: document.getElementById('newProjectStatus').value,
      address: document.getElementById('newProjectAddress').value.trim(),
      description: document.getElementById('newProjectDescription').value.trim(),
      createdBy: currentUser.id,
      createdAt: new Date().toISOString()
    };
    
    appData.projects.push(newProject);
    saveData(appData);
    
    if (USE_GOOGLE_SHEETS && GOOGLE_SHEETS_URL) {
      callGoogleAPI('addProject', { payload: JSON.stringify(newProject) })
        .catch(function(err) { console.warn('Failed to sync project:', err); });
    }
    
    closeModal('addProjectModal');
    showToast('Project created successfully!', 'success');
    renderPage(currentPage);
  });
}

// Edit Project Modal
function editProject(projectId) {
  var project = appData.projects.find(function(p) { return p.id === projectId; });
  if (!project) {
    showToast('Project not found', 'error');
    return;
  }
  
  var modal = document.createElement('div');
  modal.id = 'editProjectModal';
  modal.className = 'fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4';
  modal.onclick = function(e) { if (e.target === modal) closeModal('editProjectModal'); };
  
  var html = '<div class="glass-card rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto" onclick="event.stopPropagation()">';
  html += '<h3 class="text-xl font-bold text-gray-800 dark:text-white mb-4">Edit Project</h3>';
  html += '<form id="editProjectForm" class="space-y-4">';
  
  html += '<div class="grid grid-cols-1 md:grid-cols-2 gap-4">';
  html += '<div class="md:col-span-2"><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Project Name *</label>';
  html += '<input type="text" id="editProjectName" required value="' + project.name + '" class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white"></div>';
  
  html += '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Project Type *</label>';
  html += '<select id="editProjectType" required class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white">';
  Object.keys(PROJECT_TYPES).forEach(function(key) {
    html += '<option value="' + key + '"' + (project.type === key ? ' selected' : '') + '>' + PROJECT_TYPES[key].label + '</option>';
  });
  html += '</select></div>';
  
  html += '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Region *</label>';
  html += '<select id="editProjectRegion" required class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white">';
  Object.keys(REGIONS).forEach(function(key) {
    if (key !== 'all') {
      html += '<option value="' + key + '"' + (project.region === key ? ' selected' : '') + '>' + REGIONS[key] + '</option>';
    }
  });
  html += '</select></div>';
  
  html += '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Status *</label>';
  html += '<select id="editProjectStatus" required class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white">';
  Object.keys(PROJECT_STATUS).forEach(function(key) {
    html += '<option value="' + key + '"' + (project.status === key ? ' selected' : '') + '>' + PROJECT_STATUS[key].label + '</option>';
  });
  html += '</select></div>';
  
  html += '<div class="md:col-span-2"><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Address</label>';
  html += '<input type="text" id="editProjectAddress" value="' + (project.address || '') + '" class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white"></div>';
  html += '</div>';
  
  html += '<div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Description</label>';
  html += '<textarea id="editProjectDescription" rows="3" class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white">' + (project.description || '') + '</textarea></div>';
  
  html += '<div class="flex gap-3 pt-4">';
  html += '<button type="button" onclick="deleteProject(' + projectId + ')" class="px-4 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 transition font-medium">Delete</button>';
  html += '<button type="button" onclick="closeModal(\'editProjectModal\')" class="flex-1 py-3 border border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-800 transition font-medium">Cancel</button>';
  html += '<button type="submit" class="flex-1 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition font-medium">Save Changes</button>';
  html += '</div></form></div>';
  
  modal.innerHTML = html;
  document.body.appendChild(modal);
  
  document.getElementById('editProjectForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    project.name = document.getElementById('editProjectName').value.trim();
    project.type = document.getElementById('editProjectType').value;
    project.region = document.getElementById('editProjectRegion').value;
    project.status = document.getElementById('editProjectStatus').value;
    project.address = document.getElementById('editProjectAddress').value.trim();
    project.description = document.getElementById('editProjectDescription').value.trim();
    project.updatedAt = new Date().toISOString();
    project.updatedBy = currentUser.id;
    
    saveData(appData);
    
    if (USE_GOOGLE_SHEETS && GOOGLE_SHEETS_URL) {
      callGoogleAPI('updateProject', { payload: JSON.stringify(project) })
        .catch(function(err) { console.warn('Failed to sync project:', err); });
    }
    
    closeModal('editProjectModal');
    showToast('Project updated successfully!', 'success');
    renderPage(currentPage);
  });
}

// Delete Project
function deleteProject(projectId) {
  if (!confirm('Are you sure you want to delete this project? This will also remove all time entries and assignments. This action cannot be undone.')) {
    return;
  }
  
  var index = appData.projects.findIndex(function(p) { return p.id === projectId; });
  if (index !== -1) {
    appData.projects.splice(index, 1);
    
    // Also remove assignments and time entries
    appData.projectAssignments = appData.projectAssignments.filter(function(a) { return a.projectId !== projectId; });
    appData.timeEntries = appData.timeEntries.filter(function(e) { return e.projectId !== projectId; });
    
    saveData(appData);
    
    if (USE_GOOGLE_SHEETS && GOOGLE_SHEETS_URL) {
      callGoogleAPI('deleteProject', { projectId: projectId })
        .catch(function(err) { console.warn('Failed to sync deletion:', err); });
    }
    
    closeModal('editProjectModal');
    showToast('Project deleted successfully', 'success');
    renderPage(currentPage);
  }
}

// View Project Details Modal
function viewProjectDetails(projectId) {
  var project = appData.projects.find(function(p) { return p.id === projectId; });
  if (!project) {
    showToast('Project not found', 'error');
    return;
  }
  
  var modal = document.createElement('div');
  modal.id = 'projectDetailsModal';
  modal.className = 'fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4';
  modal.onclick = function(e) { if (e.target === modal) closeModal('projectDetailsModal'); };
  
  var typeInfo = getProjectTypeInfo(project.type);
  var statusInfo = getProjectStatusInfo(project.status);
  var assignments = appData.projectAssignments.filter(function(a) { return a.projectId === projectId; });
  var timeEntries = appData.timeEntries.filter(function(e) { return e.projectId === projectId; });
  var totalHours = timeEntries.filter(function(e) { return e.status === 'approved'; }).reduce(function(sum, e) { return sum + e.hours; }, 0);
  var totalCost = timeEntries.filter(function(e) { return e.status === 'approved'; }).reduce(function(sum, e) { return sum + (e.hours * e.wageRate); }, 0);
  var pendingHours = timeEntries.filter(function(e) { return e.status === 'pending'; }).reduce(function(sum, e) { return sum + e.hours; }, 0);
  var rejectedHours = timeEntries.filter(function(e) { return e.status === 'rejected'; }).reduce(function(sum, e) { return sum + e.hours; }, 0);
  
  var html = '<div class="glass-card rounded-xl p-6 w-full max-w-5xl max-h-[90vh] overflow-y-auto" onclick="event.stopPropagation()">';
  html += '<div class="flex justify-between items-start mb-6">';
  html += '<div class="flex items-center gap-4"><span class="text-6xl">' + typeInfo.icon + '</span><div><h3 class="text-3xl font-bold text-gray-800 dark:text-white">' + project.name + '</h3>';
  html += '<p class="text-gray-600 dark:text-gray-400">' + getRegionName(project.region) + '</p></div></div>';
  html += '<button onclick="closeModal(\'projectDetailsModal\')" class="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 text-3xl transition">&times;</button>';
  html += '</div>';
  
  // Status and Type badges
  html += '<div class="flex gap-3 mb-6">';
  html += '<span class="' + statusInfo.color + ' px-4 py-2 rounded-full text-sm font-medium">' + statusInfo.label + '</span>';
  html += '<span class="' + typeInfo.color + ' px-4 py-2 rounded text-sm font-medium">' + typeInfo.label + '</span>';
  html += '</div>';
  
  // Project Stats
  html += '<div class="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">';
  html += '<div class="glass-card p-4 border-l-4 border-purple-500"><p class="text-sm text-gray-500 dark:text-gray-400 mb-1">Team Size</p><p class="text-2xl font-bold text-gray-800 dark:text-white">' + assignments.length + '</p></div>';
  html += '<div class="glass-card p-4 border-l-4 border-green-500"><p class="text-sm text-gray-500 dark:text-gray-400 mb-1">Total Hours</p><p class="text-2xl font-bold text-gray-800 dark:text-white">' + totalHours.toFixed(1) + '</p></div>';
  html += '<div class="glass-card p-4 border-l-4 border-blue-500"><p class="text-sm text-gray-500 dark:text-gray-400 mb-1">Total Cost</p><p class="text-2xl font-bold text-gray-800 dark:text-white">$' + totalCost.toFixed(0) + '</p></div>';
  html += '<div class="glass-card p-4 border-l-4 border-orange-500"><p class="text-sm text-gray-500 dark:text-gray-400 mb-1">Pending</p><p class="text-2xl font-bold text-gray-800 dark:text-white">' + pendingHours.toFixed(1) + 'h</p></div>';
  html += '<div class="glass-card p-4 border-l-4 border-gray-500"><p class="text-sm text-gray-500 dark:text-gray-400 mb-1">Entries</p><p class="text-2xl font-bold text-gray-800 dark:text-white">' + timeEntries.length + '</p></div>';
  html += '</div>';
  
  // Project Details
  if (project.address || project.description || project.createdAt) {
    html += '<div class="glass-card p-6 mb-6">';
    html += '<h4 class="font-semibold text-lg text-gray-800 dark:text-white mb-4">Project Details</h4>';
    html += '<div class="grid grid-cols-1 md:grid-cols-2 gap-4">';
    
    if (project.address) {
      html += '<div><p class="text-sm text-gray-500 dark:text-gray-400 mb-1">Address</p><p class="text-gray-800 dark:text-white">📍 ' + project.address + '</p></div>';
    }
    
    if (project.createdAt) {
      var createdBy = appData.users.find(function(u) { return u.id === project.createdBy; });
      html += '<div><p class="text-sm text-gray-500 dark:text-gray-400 mb-1">Created</p><p class="text-gray-800 dark:text-white">' + new Date(project.createdAt).toLocaleDateString() + (createdBy ? ' by ' + createdBy.name : '') + '</p></div>';
    }
    
    html += '</div>';
    
    if (project.description) {
      html += '<div class="mt-4"><p class="text-sm text-gray-500 dark:text-gray-400 mb-1">Description</p><p class="text-gray-800 dark:text-white">' + project.description + '</p></div>';
    }
    html += '</div>';
  }
  
  // Team Members
  if (assignments.length > 0) {
    html += '<div class="glass-card p-6 mb-6">';
    html += '<h4 class="font-semibold text-lg text-gray-800 dark:text-white mb-4">Team Members (' + assignments.length + ')</h4>';
    html += '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">';
    
    assignments.forEach(function(assignment) {
      var user = appData.users.find(function(u) { return u.id === assignment.userId; });
      if (user) {
        var userHours = timeEntries.filter(function(e) { return e.userId === user.id && e.status === 'approved'; }).reduce(function(sum, e) { return sum + e.hours; }, 0);
        var userCost = timeEntries.filter(function(e) { return e.userId === user.id && e.status === 'approved'; }).reduce(function(sum, e) { return sum + (e.hours * e.wageRate); }, 0);
        
        html += '<div class="flex items-center gap-3 p-3 bg-gray-50 dark:bg-slate-800 rounded-lg hover:shadow-md transition">';
        html += '<div class="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-white flex items-center justify-center font-bold shadow-md">' + getInitials(user.name) + '</div>';
        html += '<div class="flex-1 min-w-0"><p class="font-medium text-gray-800 dark:text-white truncate">' + user.name + '</p>';
        html += '<p class="text-xs text-gray-500 dark:text-gray-400">' + userHours.toFixed(1) + 'h • $' + userCost.toFixed(0) + '</p></div>';
        html += '</div>';
      }
    });
    
    html += '</div></div>';
  }
  
  // Recent Time Entries
  var recentEntries = timeEntries.sort(function(a, b) { return new Date(b.date) - new Date(a.date); }).slice(0, 5);
  
  if (recentEntries.length > 0) {
    html += '<div class="glass-card p-6 mb-6">';
    html += '<h4 class="font-semibold text-lg text-gray-800 dark:text-white mb-4">Recent Time Entries</h4>';
    html += '<div class="overflow-x-auto"><table class="w-full"><thead class="bg-gray-50 dark:bg-slate-800"><tr>';
    html += '<th class="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400">Date</th>';
    html += '<th class="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400">Employee</th>';
    html += '<th class="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400">Hours</th>';
    html += '<th class="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400">Status</th>';
    html += '</tr></thead><tbody class="divide-y divide-gray-100 dark:divide-slate-700">';
    
    recentEntries.forEach(function(entry) {
      var user = appData.users.find(function(u) { return u.id === entry.userId; });
      var statusColors = {
        'pending': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
        'approved': 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
        'rejected': 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
      };
      
      html += '<tr class="hover:bg-gray-50 dark:hover:bg-slate-800/50">';
      html += '<td class="px-4 py-2 text-sm text-gray-700 dark:text-gray-300">' + new Date(entry.date).toLocaleDateString() + '</td>';
      html += '<td class="px-4 py-2 text-sm font-medium text-gray-800 dark:text-white">' + (user ? user.name : 'Unknown') + '</td>';
      html += '<td class="px-4 py-2 text-sm font-semibold text-gray-800 dark:text-white">' + entry.hours.toFixed(2) + '</td>';
      html += '<td class="px-4 py-2"><span class="' + statusColors[entry.status] + ' px-2 py-1 rounded-full text-xs font-medium uppercase">' + entry.status + '</span></td>';
      html += '</tr>';
    });
    
    html += '</tbody></table></div></div>';
  }
  
  // Action Buttons
  html += '<div class="flex gap-3">';
  if (currentUser.role === 'admin' || currentUser.role === 'manager') {
    html += '<button onclick="closeModal(\'projectDetailsModal\'); editProject(' + projectId + ')" class="flex-1 px-4 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition font-medium">✏️ Edit Project</button>';
    html += '<button onclick="closeModal(\'projectDetailsModal\'); manageProjectAssignments(' + projectId + ')" class="flex-1 px-4 py-3 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition font-medium">👥 Manage Team</button>';
  }
  html += '<button onclick="closeModal(\'projectDetailsModal\')" class="px-4 py-3 border border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-800 transition font-medium">Close</button>';
  html += '</div>';
  
  html += '</div>';
  
  modal.innerHTML = html;
  document.body.appendChild(modal);
}

// Manage Project Assignments Modal
function manageProjectAssignments(projectId) {
  var project = appData.projects.find(function(p) { return p.id === projectId; });
  if (!project) {
    showToast('Project not found', 'error');
    return;
  }
  
  var modal = document.createElement('div');
  modal.id = 'manageAssignmentsModal';
  modal.className = 'fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4';
  modal.onclick = function(e) { if (e.target === modal) closeModal('manageAssignmentsModal'); };
  
  var isAdmin = currentUser.role === 'admin';
  var availableUsers = isAdmin ? appData.users : appData.users.filter(function(u) { return u.region === project.region || u.region === 'all'; });
  var assignments = appData.projectAssignments.filter(function(a) { return a.projectId === projectId; });
  
  var html = '<div class="glass-card rounded-xl p-6 w-full max-w-3xl max-h-[90vh] overflow-y-auto" onclick="event.stopPropagation()">';
  html += '<h3 class="text-xl font-bold text-gray-800 dark:text-white mb-2">Team Assignment Management</h3>';
  html += '<p class="text-gray-600 dark:text-gray-400 mb-6">' + project.name + '</p>';
  
  // Currently Assigned
  html += '<div class="mb-6">';
  html += '<h4 class="font-semibold text-gray-800 dark:text-white mb-3">Currently Assigned (' + assignments.length + ')</h4>';
  
  if (assignments.length === 0) {
    html += '<p class="text-gray-500 dark:text-gray-400 text-center py-6 bg-gray-50 dark:bg-slate-800 rounded-lg">No team members assigned yet</p>';
  } else {
    html += '<div class="space-y-2 max-h-60 overflow-y-auto">';
    assignments.forEach(function(assignment) {
      var user = appData.users.find(function(u) { return u.id === assignment.userId; });
      if (user) {
        var userHours = appData.timeEntries.filter(function(e) { return e.userId === user.id && e.projectId === projectId && e.status === 'approved'; }).reduce(function(sum, e) { return sum + e.hours; }, 0);
        
        html += '<div class="flex items-center justify-between p-3 bg-gray-50 dark:bg-slate-800 rounded-lg hover:shadow-md transition">';
        html += '<div class="flex items-center gap-3">';
        html += '<div class="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-white flex items-center justify-center font-bold text-sm shadow-md">' + getInitials(user.name) + '</div>';
        html += '<div><p class="font-medium text-gray-800 dark:text-white">' + user.name + '</p>';
        html += '<p class="text-xs text-gray-500 dark:text-gray-400">' + user.role + ' • ' + userHours.toFixed(1) + 'h logged</p></div>';
        html += '</div>';
        html += '<button onclick="removeProjectAssignment(' + projectId + ', ' + user.id + ')" class="px-3 py-1.5 bg-red-500 text-white rounded text-sm hover:bg-red-600 transition font-medium">Remove</button>';
        html += '</div>';
      }
    });
    html += '</div>';
  }
  html += '</div>';
  
  // Add Team Member
  html += '<div class="mb-6">';
  html += '<h4 class="font-semibold text-gray-800 dark:text-white mb-3">Add Team Member</h4>';
  html += '<div class="flex gap-2">';
  html += '<select id="addTeamMemberSelect" class="flex-1 px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white">';
  html += '<option value="">Select a team member...</option>';
  
  availableUsers.forEach(function(user) {
    var isAssigned = assignments.some(function(a) { return a.userId === user.id; });
    if (!isAssigned) {
      html += '<option value="' + user.id + '">' + user.name + ' (' + user.role + ' - ' + getRegionName(user.region) + ')</option>';
    }
  });
  
  html += '</select>';
  html += '<button onclick="addProjectAssignment(' + projectId + ')" class="px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition font-medium whitespace-nowrap">Add Member</button>';
  html += '</div>';
  html += '</div>';
  
  html += '<div class="flex gap-3">';
  html += '<button onclick="closeModal(\'manageAssignmentsModal\')" class="flex-1 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition font-medium">Done</button>';
  html += '</div>';
  
  html += '</div>';
  
  modal.innerHTML = html;
  document.body.appendChild(modal);
}

function addProjectAssignment(projectId) {
  var select = document.getElementById('addTeamMemberSelect');
  var userId = parseInt(select.value);
  
  if (!userId) {
    showToast('Please select a team member', 'warning');
    return;
  }
  
  var exists = appData.projectAssignments.some(function(a) {
    return a.projectId === projectId && a.userId === userId;
  });
  
  if (exists) {
    showToast('User already assigned to this project', 'warning');
    return;
  }
  
  // Simple assignment object matching Google Sheets headers
  var assignment = {
    userId: userId,
    projectId: projectId
  };
  
  appData.projectAssignments.push(assignment);
  saveData(appData);
  
  if (USE_GOOGLE_SHEETS && GOOGLE_SHEETS_URL) {
    console.log('Adding assignment to Google Sheets:', assignment);
    callGoogleAPI('addProjectAssignment', { 
      userId: userId, 
      projectId: projectId 
    })
    .then(function(response) {
      console.log('✅ Assignment synced to Google Sheets:', response);
      showToast('Team member added and synced!', 'success');
      closeModal('manageAssignmentsModal');
      manageProjectAssignments(projectId);
    })
    .catch(function(err) {
      console.error('❌ Failed to sync assignment:', err);
      showToast('Team member added locally, but sync failed.', 'warning');
      closeModal('manageAssignmentsModal');
      manageProjectAssignments(projectId);
    });
  } else {
    showToast('Team member added successfully', 'success');
    closeModal('manageAssignmentsModal');
    manageProjectAssignments(projectId);
  }
}

function removeProjectAssignment(projectId, userId) {
  if (!confirm('Remove this team member from the project?')) {
    return;
  }
  
  var index = appData.projectAssignments.findIndex(function(a) {
    return a.projectId === projectId && a.userId === userId;
  });
  
  if (index !== -1) {
    appData.projectAssignments.splice(index, 1);
    saveData(appData);
    
    if (USE_GOOGLE_SHEETS && GOOGLE_SHEETS_URL) {
      console.log('Removing assignment from Google Sheets - Project:', projectId, 'User:', userId);
      callGoogleAPI('removeProjectAssignment', { 
        userId: userId, 
        projectId: projectId 
      })
      .then(function(response) {
        console.log('✅ Assignment removal synced to Google Sheets:', response);
        showToast('Team member removed and synced!', 'success');
        closeModal('manageAssignmentsModal');
        manageProjectAssignments(projectId);
      })
      .catch(function(err) {
        console.error('❌ Failed to sync removal:', err);
        showToast('Team member removed locally, but sync failed.', 'warning');
        closeModal('manageAssignmentsModal');
        manageProjectAssignments(projectId);
      });
    } else {
      showToast('Team member removed', 'success');
      closeModal('manageAssignmentsModal');
      manageProjectAssignments(projectId);
    }
  }
}

// ================== EXPORT FUNCTIONS ==================
window.renderProjects = renderProjects;
window.renderMyProjects = renderMyProjects;
window.renderProjectsPanel = renderProjectsPanel;
window.renderProjectRequests = renderProjectRequests;
window.updateProjectFilter = updateProjectFilter;
window.updateProjectSearch = updateProjectSearch;
window.updateMyProjectFilter = updateMyProjectFilter;
window.updateMyProjectSearch = updateMyProjectSearch;
window.switchProjectPanelView = switchProjectPanelView;
window.showAddProjectModal = showAddProjectModal;
window.editProject = editProject;
window.deleteProject = deleteProject;
window.viewProjectDetails = viewProjectDetails;
window.viewMyProjectDetails = viewMyProjectDetails;
window.manageProjectAssignments = manageProjectAssignments;
window.addProjectAssignment = addProjectAssignment;
window.removeProjectAssignment = removeProjectAssignment;

console.log('Projects module loaded');