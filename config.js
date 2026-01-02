// ================== CONFIGURATION ==================
var APP_NAME = 'WorkPulse';
var APP_VERSION = '2.0';

// Google Sheets API Configuration
var USE_GOOGLE_SHEETS = true;
var GOOGLE_SHEETS_URL = 'https://script.google.com/macros/s/AKfycbxQ-YTGn_NBvHOJYKvs8kM2-bThaiXBAKqWiKkQV50D8edkwgeCE6OG7iDEnfvTjWvY5A/exec';

// Region Configuration
var REGIONS = {
  'hamilton-burlington': 'Hamilton/Burlington',
  'brantford': 'Brantford',
  'niagara': 'Niagara',
  'all': 'All Regions'
};

// Project Types Configuration
var PROJECT_TYPES = {
  water: {
    label: 'Water',
    icon: '💧',
    color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'
  },
  fire: {
    label: 'Fire',
    icon: '🔥',
    color: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
  },
  mould: {
    label: 'Mould',
    icon: '🦠',
    color: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
  },
  infrastructure: {
    label: 'Infrastructure',
    icon: '🏗️',
    color: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300'
  },
  renovation: {
    label: 'Renovation',
    icon: '🔨',
    color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300'
  },
  maintenance: {
    label: 'Maintenance',
    icon: '🔧',
    color: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300'
  },
  other: {
    label: 'Other',
    icon: '📋',
    color: 'bg-slate-100 text-slate-800 dark:bg-slate-900/30 dark:text-slate-300'
  }
};

// Project Status Configuration
var PROJECT_STATUS = {
  'planning': { 
    label: 'Planning', 
    color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
    icon: '📋'
  },
  'in-progress': { 
    label: 'In Progress', 
    color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
    icon: '⚙️'
  },
  'on-hold': { 
    label: 'On Hold', 
    color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
    icon: '⏸️'
  },
  'completed': { 
    label: 'Completed', 
    color: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300',
    icon: '✅'
  },
  'cancelled': { 
    label: 'Cancelled', 
    color: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
    icon: '❌'
  }
};

// Time Entry Status Configuration
var TIME_ENTRY_STATUS = {
  'pending': { 
    label: 'Pending', 
    color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
    icon: '⏳'
  },
  'approved': { 
    label: 'Approved', 
    color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
    icon: '✓'
  },
  'rejected': { 
    label: 'Rejected', 
    color: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
    icon: '✕'
  }
};

// Shift Status Configuration
var SHIFT_STATUS = {
  'scheduled': {
    label: 'Scheduled',
    color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
    icon: '📅'
  },
  'in-progress': {
    label: 'In Progress',
    color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
    icon: '▶️'
  },
  'completed': {
    label: 'Completed',
    color: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300',
    icon: '✅'
  },
  'cancelled': {
    label: 'Cancelled',
    color: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
    icon: '❌'
  }
};

// User Roles Configuration
var USER_ROLES = {
  'admin': { 
    label: 'Administrator', 
    icon: '👑', 
    color: 'text-purple-600 dark:text-purple-400',
    permissions: ['all']
  },
  'manager': { 
    label: 'Manager', 
    icon: '👔', 
    color: 'text-blue-600 dark:text-blue-400',
    permissions: ['approve_hours', 'manage_team', 'view_reports', 'manage_projects']
  },
  'employee': { 
    label: 'Employee', 
    icon: '👤', 
    color: 'text-gray-600 dark:text-gray-400',
    permissions: ['clock_in', 'view_own_hours', 'request_projects']
  }
};

// Project Request Status Configuration
var PROJECT_REQUEST_STATUS = {
  'pending': {
    label: 'Pending',
    color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
    icon: '⏳'
  },
  'approved': {
    label: 'Approved',
    color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
    icon: '✓'
  },
  'rejected': {
    label: 'Rejected',
    color: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
    icon: '✕'
  }
};

// Local Storage Keys
var STORAGE_KEYS = {
  APP_DATA: 'workpulse_data',
  CURRENT_USER: 'workpulse_user',
  THEME: 'workpulse_theme',
  LAST_SYNC: 'workpulse_last_sync',
  ACTIVE_TIMER: 'workpulse_active_timer'
};

// Default Application Data Structure
var DEFAULT_APP_DATA = {
  users: [],
  projects: [],
  timeEntries: [],
  projectAssignments: [],
  shifts: [],
  wageRates: [],
  projectRequests: []
};

// Sync Configuration
var SYNC_CONFIG = {
  AUTO_SYNC_ENABLED: true,
  SYNC_INTERVAL: 300000, // 5 minutes in milliseconds
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 2000, // 2 seconds
  BACKGROUND_SYNC: true
};

// Date/Time Format Configuration
var DATE_TIME_CONFIG = {
  DATE_FORMAT: 'YYYY-MM-DD',
  TIME_FORMAT: '12h', // '12h' or '24h'
  TIMEZONE: 'America/Toronto',
  FIRST_DAY_OF_WEEK: 0, // 0 = Sunday, 1 = Monday
  DATE_SEPARATOR: '-'
};

// Pagination Configuration
var PAGINATION = {
  DEFAULT_PAGE_SIZE: 10,
  PAGE_SIZE_OPTIONS: [10, 25, 50, 100],
  MAX_VISIBLE_PAGES: 5
};

// Validation Rules
var VALIDATION_RULES = {
  USERNAME_MIN_LENGTH: 3,
  USERNAME_MAX_LENGTH: 50,
  PASSWORD_MIN_LENGTH: 6,
  PASSWORD_MAX_LENGTH: 100,
  NAME_MIN_LENGTH: 2,
  NAME_MAX_LENGTH: 100,
  PROJECT_NAME_MIN_LENGTH: 3,
  PROJECT_NAME_MAX_LENGTH: 200,
  DESCRIPTION_MAX_LENGTH: 1000,
  PHONE_PATTERN: /^\d{3}-\d{4}$|^\d{3}-\d{3}-\d{4}$/,
  EMAIL_PATTERN: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
};

// UI Configuration
var UI_CONFIG = {
  TOAST_DURATION: 3000, // milliseconds
  MODAL_ANIMATION_DURATION: 300, // milliseconds
  DEBOUNCE_DELAY: 500, // milliseconds
  THROTTLE_DELAY: 1000, // milliseconds
  AUTO_REFRESH_INTERVAL: 60000 // 1 minute
};

// Export/Report Configuration
var EXPORT_CONFIG = {
  FORMATS: ['csv', 'excel', 'pdf'],
  MAX_EXPORT_ROWS: 10000,
  DATE_FORMAT: 'YYYY-MM-DD',
  TIME_FORMAT: 'HH:mm:ss',
  CURRENCY_SYMBOL: '$',
  DECIMAL_PLACES: 2
};

// ================== HELPER FUNCTIONS ==================

// Region Functions
function getRegionName(regionKey) {
  return REGIONS[regionKey] || regionKey;
}

function getAllRegions() {
  return Object.keys(REGIONS).map(function(key) {
    return { value: key, label: REGIONS[key] };
  });
}

function isValidRegion(regionKey) {
  return REGIONS.hasOwnProperty(regionKey);
}

// Project Type Functions
function getProjectTypeInfo(typeKey) {
  return PROJECT_TYPES[typeKey] || PROJECT_TYPES['other'];
}

function getAllProjectTypes() {
  return Object.keys(PROJECT_TYPES).map(function(key) {
    var type = PROJECT_TYPES[key];
    return { 
      value: key, 
      label: type.label, 
      icon: type.icon, 
      color: type.color 
    };
  });
}

function isValidProjectType(typeKey) {
  return PROJECT_TYPES.hasOwnProperty(typeKey);
}

// Project Status Functions
function getProjectStatusInfo(statusKey) {
  return PROJECT_STATUS[statusKey] || PROJECT_STATUS['planning'];
}

function getAllProjectStatuses() {
  return Object.keys(PROJECT_STATUS).map(function(key) {
    var status = PROJECT_STATUS[key];
    return { 
      value: key, 
      label: status.label, 
      color: status.color,
      icon: status.icon
    };
  });
}

function isValidProjectStatus(statusKey) {
  return PROJECT_STATUS.hasOwnProperty(statusKey);
}

// Time Entry Status Functions
function getTimeEntryStatusInfo(statusKey) {
  return TIME_ENTRY_STATUS[statusKey] || TIME_ENTRY_STATUS['pending'];
}

function getAllTimeEntryStatuses() {
  return Object.keys(TIME_ENTRY_STATUS).map(function(key) {
    var status = TIME_ENTRY_STATUS[key];
    return { 
      value: key, 
      label: status.label, 
      color: status.color,
      icon: status.icon
    };
  });
}

function isValidTimeEntryStatus(statusKey) {
  return TIME_ENTRY_STATUS.hasOwnProperty(statusKey);
}

// Shift Status Functions
function getShiftStatusInfo(statusKey) {
  return SHIFT_STATUS[statusKey] || SHIFT_STATUS['scheduled'];
}

function getAllShiftStatuses() {
  return Object.keys(SHIFT_STATUS).map(function(key) {
    var status = SHIFT_STATUS[key];
    return { 
      value: key, 
      label: status.label, 
      color: status.color,
      icon: status.icon
    };
  });
}

function isValidShiftStatus(statusKey) {
  return SHIFT_STATUS.hasOwnProperty(statusKey);
}

// User Role Functions
function getUserRoleInfo(roleKey) {
  return USER_ROLES[roleKey] || USER_ROLES['employee'];
}

function getAllUserRoles() {
  return Object.keys(USER_ROLES).map(function(key) {
    var role = USER_ROLES[key];
    return { 
      value: key, 
      label: role.label, 
      icon: role.icon, 
      color: role.color,
      permissions: role.permissions
    };
  });
}

function isValidUserRole(roleKey) {
  return USER_ROLES.hasOwnProperty(roleKey);
}

function hasPermission(userRole, permission) {
  var roleInfo = USER_ROLES[userRole];
  if (!roleInfo) return false;
  if (roleInfo.permissions.includes('all')) return true;
  return roleInfo.permissions.includes(permission);
}

// Project Request Status Functions
function getProjectRequestStatusInfo(statusKey) {
  return PROJECT_REQUEST_STATUS[statusKey] || PROJECT_REQUEST_STATUS['pending'];
}

function getAllProjectRequestStatuses() {
  return Object.keys(PROJECT_REQUEST_STATUS).map(function(key) {
    var status = PROJECT_REQUEST_STATUS[key];
    return { 
      value: key, 
      label: status.label, 
      color: status.color,
      icon: status.icon
    };
  });
}

function isValidProjectRequestStatus(statusKey) {
  return PROJECT_REQUEST_STATUS.hasOwnProperty(statusKey);
}

// ================== VALIDATION FUNCTIONS ==================

function isValidEmail(email) {
  if (!email) return false;
  return VALIDATION_RULES.EMAIL_PATTERN.test(email);
}

function isValidPhone(phone) {
  if (!phone) return false;
  return VALIDATION_RULES.PHONE_PATTERN.test(phone);
}

function isValidUsername(username) {
  if (!username) return false;
  var len = username.length;
  return len >= VALIDATION_RULES.USERNAME_MIN_LENGTH && 
         len <= VALIDATION_RULES.USERNAME_MAX_LENGTH;
}

function isValidPassword(password) {
  if (!password) return false;
  var len = password.length;
  return len >= VALIDATION_RULES.PASSWORD_MIN_LENGTH && 
         len <= VALIDATION_RULES.PASSWORD_MAX_LENGTH;
}

function isValidName(name) {
  if (!name) return false;
  var len = name.trim().length;
  return len >= VALIDATION_RULES.NAME_MIN_LENGTH && 
         len <= VALIDATION_RULES.NAME_MAX_LENGTH;
}

function isValidProjectName(name) {
  if (!name) return false;
  var len = name.trim().length;
  return len >= VALIDATION_RULES.PROJECT_NAME_MIN_LENGTH && 
         len <= VALIDATION_RULES.PROJECT_NAME_MAX_LENGTH;
}

function isValidDate(dateString) {
  if (!dateString) return false;
  var date = new Date(dateString);
  return date instanceof Date && !isNaN(date);
}

function isValidDateRange(startDate, endDate) {
  if (!isValidDate(startDate) || !isValidDate(endDate)) return false;
  return new Date(startDate) <= new Date(endDate);
}

function isValidWageRate(rate) {
  if (isNaN(rate)) return false;
  var num = parseFloat(rate);
  return num >= 0 && num <= 1000; // Max $1000/hour
}

function isValidDuration(hours) {
  if (isNaN(hours)) return false;
  var num = parseFloat(hours);
  return num >= 0 && num <= 24; // Max 24 hours per entry
}

// ================== FORMATTING FUNCTIONS ==================

function formatCurrency(amount) {
  if (isNaN(amount)) return EXPORT_CONFIG.CURRENCY_SYMBOL + '0.00';
  var num = parseFloat(amount).toFixed(EXPORT_CONFIG.DECIMAL_PLACES);
  return EXPORT_CONFIG.CURRENCY_SYMBOL + num.replace(/\d(?=(\d{3})+\.)/g, '$&,');
}

function formatDate(dateString) {
  if (!dateString) return '';
  var date = new Date(dateString);
  if (isNaN(date)) return dateString;
  
  var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return months[date.getMonth()] + ' ' + date.getDate() + ', ' + date.getFullYear();
}

function formatDateTime(dateString) {
  if (!dateString) return '';
  var date = new Date(dateString);
  if (isNaN(date)) return dateString;
  
  var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var hours = date.getHours();
  var minutes = date.getMinutes();
  var ampm = hours >= 12 ? 'PM' : 'AM';
  
  hours = hours % 12;
  hours = hours ? hours : 12;
  minutes = minutes < 10 ? '0' + minutes : minutes;
  
  return months[date.getMonth()] + ' ' + date.getDate() + ', ' + date.getFullYear() + 
         ' at ' + hours + ':' + minutes + ' ' + ampm;
}

function formatTime(dateString) {
  if (!dateString) return '';
  var date = new Date(dateString);
  if (isNaN(date)) return dateString;
  
  if (DATE_TIME_CONFIG.TIME_FORMAT === '24h') {
    var hours = date.getHours();
    var minutes = date.getMinutes();
    return (hours < 10 ? '0' + hours : hours) + ':' + 
           (minutes < 10 ? '0' + minutes : minutes);
  } else {
    var hours = date.getHours();
    var minutes = date.getMinutes();
    var ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12;
    minutes = minutes < 10 ? '0' + minutes : minutes;
    return hours + ':' + minutes + ' ' + ampm;
  }
}

function formatDuration(minutes) {
  if (isNaN(minutes)) return '0h 0m';
  var hours = Math.floor(minutes / 60);
  var mins = Math.floor(minutes % 60);
  return hours + 'h ' + mins + 'm';
}

function formatDurationFromMs(milliseconds) {
  if (isNaN(milliseconds)) return '0h 0m';
  var totalMinutes = Math.floor(milliseconds / 60000);
  var hours = Math.floor(totalMinutes / 60);
  var minutes = totalMinutes % 60;
  return hours + 'h ' + minutes + 'm';
}

function formatPhoneNumber(phone) {
  if (!phone) return '';
  var cleaned = ('' + phone).replace(/\D/g, '');
  
  if (cleaned.length === 7) {
    return cleaned.replace(/(\d{3})(\d{4})/, '$1-$2');
  } else if (cleaned.length === 10) {
    return cleaned.replace(/(\d{3})(\d{3})(\d{4})/, '$1-$2-$3');
  }
  
  return phone;
}

function formatPercentage(value, total) {
  if (isNaN(value) || isNaN(total) || total === 0) return '0%';
  var percent = (value / total * 100).toFixed(1);
  return percent + '%';
}

// ================== UTILITY FUNCTIONS ==================

function generateId(prefix) {
  prefix = prefix || 'id';
  return prefix + '_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

function debounce(func, wait) {
  var timeout;
  return function() {
    var context = this;
    var args = arguments;
    clearTimeout(timeout);
    timeout = setTimeout(function() {
      func.apply(context, args);
    }, wait || DEBOUNCE_DELAY);
  };
}

function throttle(func, limit) {
  var inThrottle;
  return function() {
    var args = arguments;
    var context = this;
    if (!inThrottle) {
      func.apply(context, args);
      inThrottle = true;
      setTimeout(function() { 
        inThrottle = false; 
      }, limit || THROTTLE_DELAY);
    }
  };
}

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function isEmpty(value) {
  if (value === null || value === undefined) return true;
  if (typeof value === 'string') return value.trim() === '';
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === 'object') return Object.keys(value).length === 0;
  return false;
}

function sanitizeInput(input) {
  if (typeof input !== 'string') return input;
  return input.replace(/[<>]/g, '');
}

function truncateText(text, maxLength) {
  if (!text || text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
}

function sortByProperty(array, property, ascending) {
  ascending = ascending !== false;
  return array.sort(function(a, b) {
    var aVal = a[property];
    var bVal = b[property];
    
    if (aVal < bVal) return ascending ? -1 : 1;
    if (aVal > bVal) return ascending ? 1 : -1;
    return 0;
  });
}

function groupBy(array, property) {
  return array.reduce(function(groups, item) {
    var key = item[property];
    if (!groups[key]) {
      groups[key] = [];
    }
    groups[key].push(item);
    return groups;
  }, {});
}

function sumByProperty(array, property) {
  return array.reduce(function(sum, item) {
    return sum + (parseFloat(item[property]) || 0);
  }, 0);
}

function averageByProperty(array, property) {
  if (array.length === 0) return 0;
  var sum = sumByProperty(array, property);
  return sum / array.length;
}

// ================== GLOBAL EXPORTS ==================

// Configuration
window.APP_NAME = APP_NAME;
window.APP_VERSION = APP_VERSION;
window.USE_GOOGLE_SHEETS = USE_GOOGLE_SHEETS;
window.GOOGLE_SHEETS_URL = GOOGLE_SHEETS_URL;
window.REGIONS = REGIONS;
window.PROJECT_TYPES = PROJECT_TYPES;
window.PROJECT_STATUS = PROJECT_STATUS;
window.TIME_ENTRY_STATUS = TIME_ENTRY_STATUS;
window.SHIFT_STATUS = SHIFT_STATUS;
window.USER_ROLES = USER_ROLES;
window.PROJECT_REQUEST_STATUS = PROJECT_REQUEST_STATUS;
window.STORAGE_KEYS = STORAGE_KEYS;
window.DEFAULT_APP_DATA = DEFAULT_APP_DATA;
window.SYNC_CONFIG = SYNC_CONFIG;
window.DATE_TIME_CONFIG = DATE_TIME_CONFIG;
window.PAGINATION = PAGINATION;
window.VALIDATION_RULES = VALIDATION_RULES;
window.UI_CONFIG = UI_CONFIG;
window.EXPORT_CONFIG = EXPORT_CONFIG;

// Helper Functions
window.getRegionName = getRegionName;
window.getAllRegions = getAllRegions;
window.isValidRegion = isValidRegion;
window.getProjectTypeInfo = getProjectTypeInfo;
window.getAllProjectTypes = getAllProjectTypes;
window.isValidProjectType = isValidProjectType;
window.getProjectStatusInfo = getProjectStatusInfo;
window.getAllProjectStatuses = getAllProjectStatuses;
window.isValidProjectStatus = isValidProjectStatus;
window.getTimeEntryStatusInfo = getTimeEntryStatusInfo;
window.getAllTimeEntryStatuses = getAllTimeEntryStatuses;
window.isValidTimeEntryStatus = isValidTimeEntryStatus;
window.getShiftStatusInfo = getShiftStatusInfo;
window.getAllShiftStatuses = getAllShiftStatuses;
window.isValidShiftStatus = isValidShiftStatus;
window.getUserRoleInfo = getUserRoleInfo;
window.getAllUserRoles = getAllUserRoles;
window.isValidUserRole = isValidUserRole;
window.hasPermission = hasPermission;
window.getProjectRequestStatusInfo = getProjectRequestStatusInfo;
window.getAllProjectRequestStatuses = getAllProjectRequestStatuses;
window.isValidProjectRequestStatus = isValidProjectRequestStatus;

// Validation Functions
window.isValidEmail = isValidEmail;
window.isValidPhone = isValidPhone;
window.isValidUsername = isValidUsername;
window.isValidPassword = isValidPassword;
window.isValidName = isValidName;
window.isValidProjectName = isValidProjectName;
window.isValidDate = isValidDate;
window.isValidDateRange = isValidDateRange;
window.isValidWageRate = isValidWageRate;
window.isValidDuration = isValidDuration;

// Formatting Functions
window.formatCurrency = formatCurrency;
window.formatDate = formatDate;
window.formatDateTime = formatDateTime;
window.formatTime = formatTime;
window.formatDuration = formatDuration;
window.formatDurationFromMs = formatDurationFromMs;
window.formatPhoneNumber = formatPhoneNumber;
window.formatPercentage = formatPercentage;

// Utility Functions
window.generateId = generateId;
window.debounce = debounce;
window.throttle = throttle;
window.deepClone = deepClone;
window.isEmpty = isEmpty;
window.sanitizeInput = sanitizeInput;
window.truncateText = truncateText;
window.sortByProperty = sortByProperty;
window.groupBy = groupBy;
window.sumByProperty = sumByProperty;
window.averageByProperty = averageByProperty;