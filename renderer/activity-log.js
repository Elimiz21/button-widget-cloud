// DOM elements
const totalCount = document.getElementById('totalCount');
const todayCount = document.getElementById('todayCount');
const hourCount = document.getElementById('hourCount');
const appFilter = document.getElementById('appFilter');
const sourceFilter = document.getElementById('sourceFilter');
const logContainer = document.getElementById('logContainer');
const clearBtn = document.getElementById('clearBtn');
const refreshBtn = document.getElementById('refreshBtn');

let activityLog = [];
let apps = new Set();

// Initialize
async function init() {
  await loadActivityLog();
  populateFilters();
  renderLog();
  updateStats();
}

// Load activity log
async function loadActivityLog() {
  activityLog = await window.api.getActivityLog();

  // Collect unique apps
  apps.clear();
  activityLog.forEach(entry => {
    if (entry.app) {
      apps.add(entry.app);
    }
  });
}

// Populate filter dropdowns
function populateFilters() {
  // Clear existing options (except "All")
  appFilter.innerHTML = '<option value="all">All Applications</option>';

  // Add app options
  Array.from(apps).sort().forEach(app => {
    const option = document.createElement('option');
    option.value = app;
    option.textContent = app;
    appFilter.appendChild(option);
  });
}

// Filter log entries
function getFilteredLog() {
  let filtered = activityLog;

  const selectedApp = appFilter.value;
  const selectedSource = sourceFilter.value;

  if (selectedApp !== 'all') {
    filtered = filtered.filter(entry => entry.app === selectedApp);
  }

  if (selectedSource !== 'all') {
    filtered = filtered.filter(entry => entry.source === selectedSource);
  }

  return filtered;
}

// Render log entries
function renderLog() {
  const filtered = getFilteredLog();

  if (filtered.length === 0) {
    logContainer.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📋</div>
        <div class="empty-text">No activity to display</div>
        <div class="empty-subtext">Try adjusting your filters</div>
      </div>
    `;
    return;
  }

  logContainer.innerHTML = filtered.map(entry => `
    <div class="log-entry">
      <div class="log-time">${formatTime(entry.timestamp)}</div>
      <div class="log-icon">✓</div>
      <div class="log-content">
        <div class="log-app">${entry.app || 'Unknown'}</div>
        <div class="log-button">Clicked: "${entry.button}"</div>
        <span class="log-source">${entry.source || 'unknown'}</span>
      </div>
    </div>
  `).join('');
}

// Update statistics
function updateStats() {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const hourStart = new Date(now.getTime() - 60 * 60 * 1000);

  totalCount.textContent = activityLog.length;

  todayCount.textContent = activityLog.filter(entry => {
    const entryDate = new Date(entry.timestamp);
    return entryDate >= todayStart;
  }).length;

  hourCount.textContent = activityLog.filter(entry => {
    const entryDate = new Date(entry.timestamp);
    return entryDate >= hourStart;
  }).length;
}

// Format timestamp
function formatTime(timestamp) {
  const date = new Date(timestamp);
  const now = new Date();
  const diff = now - date;

  // Less than 1 minute
  if (diff < 60000) {
    return 'Just now';
  }

  // Less than 1 hour
  if (diff < 3600000) {
    const minutes = Math.floor(diff / 60000);
    return `${minutes}m ago`;
  }

  // Less than 24 hours
  if (diff < 86400000) {
    const hours = Math.floor(diff / 3600000);
    return `${hours}h ago`;
  }

  // Format as date
  return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit'
  });
}

// Clear log
async function clearLog() {
  if (confirm('Are you sure you want to clear the activity log?')) {
    await window.api.updateSettings({ activityLog: [] });
    activityLog = [];
    apps.clear();
    populateFilters();
    renderLog();
    updateStats();
  }
}

// Event listeners
appFilter.addEventListener('change', renderLog);
sourceFilter.addEventListener('change', renderLog);
clearBtn.addEventListener('click', clearLog);
refreshBtn.addEventListener('click', async () => {
  await loadActivityLog();
  populateFilters();
  renderLog();
  updateStats();
});

// Auto-refresh every 5 seconds
setInterval(async () => {
  const oldLength = activityLog.length;
  await loadActivityLog();

  if (activityLog.length !== oldLength) {
    populateFilters();
    renderLog();
    updateStats();
  }
}, 5000);

// Initialize on load
init();
