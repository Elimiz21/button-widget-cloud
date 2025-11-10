let approvalCount = 0;
let isPaused = false;
let isMinimized = false;

// DOM elements
const widget = document.getElementById('widget');
const statusIndicator = document.getElementById('statusIndicator');
const statusText = document.getElementById('statusText');
const counter = document.getElementById('counter');
const pauseBtn = document.getElementById('pauseBtn');
const logBtn = document.getElementById('logBtn');
const minimizeBtn = document.getElementById('minimizeBtn');
const closeBtn = document.getElementById('closeBtn');
const notification = document.getElementById('notification');

// Initialize
async function init() {
  const settings = await window.api.getSettings();
  updateStatus(settings.enabled);

  // Load activity log to get count
  const log = await window.api.getActivityLog();
  approvalCount = log.length;
  updateCounter();
}

// Update status indicator
function updateStatus(enabled) {
  if (!enabled || isPaused) {
    statusIndicator.classList.add('paused');
    statusIndicator.classList.remove('disabled');
    statusText.textContent = isPaused ? 'Paused' : 'Disabled';
  } else {
    statusIndicator.classList.remove('paused', 'disabled');
    statusText.textContent = 'Active';
  }
}

// Update counter
function updateCounter() {
  counter.textContent = `${approvalCount} approval${approvalCount !== 1 ? 's' : ''}`;
}

// Show notification
function showNotification(text) {
  notification.textContent = text;
  notification.classList.add('show');

  setTimeout(() => {
    notification.classList.remove('show');
  }, 2000);
}

// Event listeners
pauseBtn.addEventListener('click', async () => {
  isPaused = !isPaused;

  if (isPaused) {
    await window.api.stopMonitoring();
    pauseBtn.textContent = 'Resume';
    statusText.textContent = 'Paused';
    statusIndicator.classList.add('paused');
  } else {
    await window.api.startMonitoring();
    pauseBtn.textContent = 'Pause';
    statusText.textContent = 'Active';
    statusIndicator.classList.remove('paused');
  }
});

logBtn.addEventListener('click', async () => {
  const log = await window.api.getActivityLog();
  console.log('Activity Log:', log);
  showNotification('Check console for log');
});

minimizeBtn.addEventListener('click', async () => {
  isMinimized = !isMinimized;

  if (isMinimized) {
    widget.classList.add('minimized');
    await window.api.minimizeWidget();
    minimizeBtn.textContent = '+';
  } else {
    widget.classList.remove('minimized');
    await window.api.restoreWidget();
    minimizeBtn.textContent = '−';
  }
});

closeBtn.addEventListener('click', async () => {
  await window.api.closeWidget();
});

// Listen for approval detections
window.api.onApprovalDetected((data) => {
  approvalCount++;
  updateCounter();
  showNotification(`Clicked: ${data.button}`);
  console.log('Approval detected:', data);
});

// Listen for toggle enabled from main process
window.api.onToggleEnabled((enabled) => {
  updateStatus(enabled);
});

// Initialize on load
init();
