const { app, BrowserWindow, Tray, Menu, ipcMain, screen, systemPreferences } = require('electron');
const path = require('path');
const Store = require('electron-store');
const MonitoringCoordinator = require('./core/MonitoringCoordinator');

const store = new Store();
let tray = null;
let widgets = [];
let settingsWindow = null;
let activityLogWindow = null;
let monitoringCoordinator = null;
let accessibilityEnabled = false;
const REQUIRED_ALLOWED_APPS = ['Code', 'Cursor', 'Terminal', 'Safari', 'Chrome', 'Firefox', 'osascript', 'Script Editor', 'System Events'];

// Initialize default settings
if (!store.has('settings')) {
  store.set('settings', {
    enabled: true,
    autoStart: false,
    notifications: true,
    safetyMode: true,
    allowedApps: REQUIRED_ALLOWED_APPS,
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
    ],
    autoDisabledDueToPermission: false
  });
}

// Ensure existing settings include latest defaults
const currentSettings = store.get('settings');
if (!Array.isArray(currentSettings.allowedApps)) {
  currentSettings.allowedApps = [];
}

let updatedAllowedApps = false;
REQUIRED_ALLOWED_APPS.forEach(app => {
  if (!currentSettings.allowedApps.some(existing => existing.toLowerCase() === app.toLowerCase())) {
    currentSettings.allowedApps.push(app);
    updatedAllowedApps = true;
  }
});

if (typeof currentSettings.autoDisabledDueToPermission !== 'boolean') {
  currentSettings.autoDisabledDueToPermission = false;
  updatedAllowedApps = true;
}

// If enabled is false but permission-related flag not set, re-enable by default
if (currentSettings.enabled === false && currentSettings.autoDisabledDueToPermission === false) {
  currentSettings.enabled = true;
  updatedAllowedApps = true;
}

if (updatedAllowedApps) {
  store.set('settings', currentSettings);
}

// Check and request permissions using AppleScript
function broadcastEnabledState(enabled) {
  widgets.forEach(w => {
    if (!w.isDestroyed()) {
      w.webContents.send('toggle-enabled', enabled);
    }
  });
}

function checkPermissions() {
  try {
    const hasAccess = systemPreferences.isTrustedAccessibilityClient(false);
    accessibilityEnabled = hasAccess;
    return hasAccess;
  } catch (error) {
    console.error('Error checking accessibility permission:', error);
    accessibilityEnabled = false;
    return false;
  }
}

function promptForAccessibilityPermission() {
  try {
    const hasAccess = systemPreferences.isTrustedAccessibilityClient(true);
    accessibilityEnabled = hasAccess;
    return hasAccess;
  } catch (error) {
    console.error('Error prompting for accessibility permission:', error);
    accessibilityEnabled = false;
    return false;
  }
}

function ensureAccessibilityPermission() {
  if (accessibilityEnabled) {
    return true;
  }

  const hasAccess = checkPermissions();
  if (hasAccess) {
    const settings = store.get('settings');
    if (settings.autoDisabledDueToPermission) {
      store.set('settings', { ...settings, enabled: true, autoDisabledDueToPermission: false });
      broadcastEnabledState(true);
      if (monitoringCoordinator) {
        monitoringCoordinator.start();
      }
    }
    return true;
  }

  const prompted = promptForAccessibilityPermission();
  if (!prompted) {
    const dialog = require('electron').dialog;
    dialog.showMessageBox({
      type: 'warning',
      title: 'Accessibility Permission Needed',
      message: 'Auto-Approver will stay paused until accessibility access is enabled.',
      detail: 'Open System Settings → Privacy & Security → Accessibility, unlock the pane, and enable Electron (Auto-Approver).',
      buttons: ['OK']
    });
    const settings = store.get('settings');
    if (settings.enabled) {
      store.set('settings', { ...settings, enabled: false, autoDisabledDueToPermission: true });
    } else {
      store.set('settings', { ...settings, autoDisabledDueToPermission: true });
    }
    broadcastEnabledState(false);
    return false;
  }

  const settings = store.get('settings');
  if (settings.autoDisabledDueToPermission) {
    store.set('settings', { ...settings, enabled: true, autoDisabledDueToPermission: false });
    broadcastEnabledState(true);
    if (monitoringCoordinator) {
      monitoringCoordinator.start();
    }
  }

  return true;
}

// Create floating widget window
function createWidget(display = screen.getPrimaryDisplay()) {
  const { width, height } = display.workAreaSize;

  const widget = new BrowserWindow({
    width: 200,
    height: 80,
    x: width - 220,
    y: 20,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    fullscreenable: false,
    hasShadow: true,
    visibleOnAllWorkspaces: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  // Set window level to stay on top of fullscreen apps
  if (process.platform === 'darwin') {
    widget.setAlwaysOnTop(true, 'floating');
    widget.setVisibleOnAllWorkspaces(true, {
      visibleOnFullScreen: true
    });
  }

  widget.loadFile('renderer/widget.html');

  // Prevent window from being hidden
  widgets.push(widget);

  widget.on('closed', () => {
    widgets = widgets.filter(w => w !== widget);
  });

  return widget;
}

// Create settings window
function createSettingsWindow() {
  if (settingsWindow && !settingsWindow.isDestroyed()) {
    settingsWindow.focus();
    return;
  }

  settingsWindow = new BrowserWindow({
    width: 800,
    height: 600,
    title: 'Auto-Approver Settings',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  settingsWindow.loadFile('renderer/settings.html');

  settingsWindow.on('closed', () => {
    settingsWindow = null;
  });
}

// Create activity log window
function createActivityLogWindow() {
  if (activityLogWindow && !activityLogWindow.isDestroyed()) {
    activityLogWindow.focus();
    return;
  }

  activityLogWindow = new BrowserWindow({
    width: 900,
    height: 700,
    title: 'Activity Log',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  activityLogWindow.loadFile('renderer/activity-log.html');

  activityLogWindow.on('closed', () => {
    activityLogWindow = null;
  });
}

// Create system tray
function createTray() {
  // Use native image if icon doesn't exist
  const iconPath = path.join(__dirname, 'assets', 'tray-icon.png');
  const fs = require('fs');

  let trayIcon;
  if (fs.existsSync(iconPath)) {
    trayIcon = iconPath;
  } else {
    // Create a simple native icon placeholder
    const { nativeImage } = require('electron');
    const base64Icon =
      'iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAb0lEQVQ4T7XTsQmAIBBF0WdI6Ech6BCMoFuI0B3YBU21QjAK2g6S4s+Q0BM9jzPwB0cP3niMBJ5gBRnDiFWvGKc4JwBdtkqEFjILDGVMACcl9NDPwCzW3P4J7kJ8nACh1q8EwYywTQlMd8RQ9K3i9WrCx7MvwCFBtFq2au5fQAAAABJRU5ErkJggg==';
    trayIcon = nativeImage.createFromDataURL(`data:image/png;base64,${base64Icon}`);
    trayIcon.setTemplateImage(true);
  }

  tray = new Tray(trayIcon);
  if (process.platform === 'darwin') {
    tray.setTitle('AA');
  }

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'New Widget',
      click: () => createWidget()
    },
    {
      label: 'Settings',
      click: createSettingsWindow
    },
    { type: 'separator' },
    {
      label: 'Enable Auto-Approval',
      type: 'checkbox',
      checked: store.get('settings.enabled'),
      click: (menuItem) => {
        if (menuItem.checked) {
          const hasPermission = ensureAccessibilityPermission();
          if (!hasPermission) {
            menuItem.checked = false;
            return;
          }
        } else {
          const settings = store.get('settings');
          store.set('settings', { ...settings, autoDisabledDueToPermission: false });
        }

        const settings = store.get('settings');
        store.set('settings', { ...settings, enabled: menuItem.checked });
        widgets.forEach(w => {
          if (!w.isDestroyed()) {
            w.webContents.send('toggle-enabled', menuItem.checked);
          }
        });

        if (monitoringCoordinator) {
          if (menuItem.checked) {
            monitoringCoordinator.start();
          } else {
            monitoringCoordinator.stop();
          }
        }
      }
    },
    { type: 'separator' },
    {
      label: 'Activity Log',
      click: createActivityLogWindow
    },
    { type: 'separator' },
    {
      label: 'Quit',
      click: () => {
        app.quit();
      }
    }
  ]);

  tray.setContextMenu(contextMenu);
  tray.setToolTip('Auto-Approver');
}

// IPC Handlers
ipcMain.handle('get-settings', () => {
  return store.get('settings');
});

ipcMain.handle('update-settings', (event, settings) => {
  store.set('settings', settings);
  return true;
});

ipcMain.handle('get-activity-log', () => {
  return store.get('activityLog', []);
});

ipcMain.handle('add-activity-log', (event, entry) => {
  const log = store.get('activityLog', []);
  log.unshift({
    ...entry,
    timestamp: new Date().toISOString()
  });

  // Keep only last 1000 entries
  if (log.length > 1000) {
    log.pop();
  }

  store.set('activityLog', log);
  return true;
});

ipcMain.handle('check-permissions', async () => {
  return await checkPermissions();
});

ipcMain.handle('close-widget', (event) => {
  const widget = BrowserWindow.fromWebContents(event.sender);
  if (widget) {
    widget.close();
  }
});

ipcMain.handle('minimize-widget', (event) => {
  const widget = BrowserWindow.fromWebContents(event.sender);
  if (widget) {
    widget.setSize(50, 50);
  }
});

ipcMain.handle('restore-widget', (event) => {
  const widget = BrowserWindow.fromWebContents(event.sender);
  if (widget) {
    widget.setSize(200, 80);
  }
});

ipcMain.handle('start-monitoring', async () => {
  const hasPermission = ensureAccessibilityPermission();
  if (!hasPermission) {
    return false;
  }

  if (!monitoringCoordinator) {
    monitoringCoordinator = new MonitoringCoordinator(store, (data) => {
      // Notify all widgets of approval detection
      widgets.forEach(w => {
        if (!w.isDestroyed()) {
          w.webContents.send('approval-detected', data);
        }
      });
    });
  }
  monitoringCoordinator.start();
  return true;
});

ipcMain.handle('stop-monitoring', () => {
  if (monitoringCoordinator) {
    monitoringCoordinator.stop();
  }
  return true;
});

ipcMain.handle('get-monitoring-status', () => {
  if (!monitoringCoordinator) {
    return { isRunning: false };
  }
  return monitoringCoordinator.getStatus();
});

// App lifecycle
app.whenReady().then(async () => {
  const hasPermission = checkPermissions();
  createTray();
  createWidget();

  // Initialize monitoring coordinator
  monitoringCoordinator = new MonitoringCoordinator(store, (data) => {
    // Notify all widgets of approval detection
    widgets.forEach(w => {
      if (!w.isDestroyed()) {
        w.webContents.send('approval-detected', data);
      }
    });
  });

  // Start monitoring if enabled
  const settings = store.get('settings');
  if (settings.enabled && hasPermission) {
    monitoringCoordinator.start();
  } else if (!hasPermission) {
    store.set('settings', { ...settings, enabled: false, autoDisabledDueToPermission: true });
    broadcastEnabledState(false);
  }

  app.on('activate', () => {
    if (widgets.length === 0) {
      createWidget();
    }
  });
});

app.on('window-all-closed', (e) => {
  e.preventDefault(); // Keep app running in tray
});

app.on('before-quit', () => {
  // Cleanup
  if (monitoringCoordinator) {
    monitoringCoordinator.stop();
  }
  if (tray) {
    tray.destroy();
  }
});
