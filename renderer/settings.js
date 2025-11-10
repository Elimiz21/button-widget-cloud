// DOM elements
const enabledToggle = document.getElementById('enabledToggle');
const notificationsToggle = document.getElementById('notificationsToggle');
const autoStartToggle = document.getElementById('autoStartToggle');
const safetyModeToggle = document.getElementById('safetyModeToggle');
const blacklistPatterns = document.getElementById('blacklistPatterns');
const allowedApps = document.getElementById('allowedApps');
const approvalPatterns = document.getElementById('approvalPatterns');
const priorityPatterns = document.getElementById('priorityPatterns');
const saveBtn = document.getElementById('saveBtn');
const resetBtn = document.getElementById('resetBtn');
const statusMessage = document.getElementById('statusMessage');

let currentSettings = null;

// Initialize
async function init() {
  currentSettings = await window.api.getSettings();
  loadSettings();
}

// Load settings into UI
function loadSettings() {
  // Toggles
  setToggle(enabledToggle, currentSettings.enabled);
  setToggle(notificationsToggle, currentSettings.notifications);
  setToggle(autoStartToggle, currentSettings.autoStart);
  setToggle(safetyModeToggle, currentSettings.safetyMode);

  // Text inputs
  blacklistPatterns.value = currentSettings.blacklistPatterns.join(', ');
  allowedApps.value = currentSettings.allowedApps.join(', ');
  approvalPatterns.value = currentSettings.approvalPatterns.join(', ');
  priorityPatterns.value = currentSettings.priorityPatterns.join(', ');
}

// Set toggle state
function setToggle(toggle, active) {
  if (active) {
    toggle.classList.add('active');
  } else {
    toggle.classList.remove('active');
  }
}

// Toggle click handler
function handleToggleClick(toggle) {
  toggle.addEventListener('click', () => {
    toggle.classList.toggle('active');
  });
}

// Get settings from UI
function getSettingsFromUI() {
  return {
    enabled: enabledToggle.classList.contains('active'),
    notifications: notificationsToggle.classList.contains('active'),
    autoStart: autoStartToggle.classList.contains('active'),
    safetyMode: safetyModeToggle.classList.contains('active'),
    blacklistPatterns: blacklistPatterns.value
      .split(',')
      .map(s => s.trim())
      .filter(s => s.length > 0),
    allowedApps: allowedApps.value
      .split(',')
      .map(s => s.trim())
      .filter(s => s.length > 0),
    approvalPatterns: approvalPatterns.value
      .split(',')
      .map(s => s.trim())
      .filter(s => s.length > 0),
    priorityPatterns: priorityPatterns.value
      .split(',')
      .map(s => s.trim())
      .filter(s => s.length > 0)
  };
}

// Show status message
function showStatus(message, type = 'success') {
  statusMessage.textContent = message;
  statusMessage.className = `status-message ${type} show`;

  setTimeout(() => {
    statusMessage.classList.remove('show');
  }, 3000);
}

// Save settings
async function saveSettings() {
  try {
    const newSettings = getSettingsFromUI();
    await window.api.updateSettings(newSettings);
    currentSettings = newSettings;
    showStatus('Settings saved successfully!', 'success');
  } catch (error) {
    console.error('Error saving settings:', error);
    showStatus('Failed to save settings', 'error');
  }
}

// Reset to defaults
async function resetToDefaults() {
  const defaultSettings = {
    enabled: true,
    autoStart: false,
    notifications: true,
    safetyMode: true,
    allowedApps: ['Code', 'Cursor', 'Terminal', 'Safari', 'Chrome', 'Firefox'],
    blacklistPatterns: ['delete', 'remove', 'force push', 'drop database'],
    approvalPatterns: [
      'approve',
      'allow',
      'yes',
      'continue',
      'accept',
      'confirm',
      'ok',
      'proceed'
    ],
    priorityPatterns: [
      "don't ask again",
      'always allow',
      'for this session',
      'approve once'
    ]
  };

  await window.api.updateSettings(defaultSettings);
  currentSettings = defaultSettings;
  loadSettings();
  showStatus('Settings reset to defaults', 'success');
}

// Event listeners
handleToggleClick(enabledToggle);
handleToggleClick(notificationsToggle);
handleToggleClick(autoStartToggle);
handleToggleClick(safetyModeToggle);

saveBtn.addEventListener('click', saveSettings);
resetBtn.addEventListener('click', resetToDefaults);

// Initialize on load
init();
