const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('api', {
  // Settings
  getSettings: () => ipcRenderer.invoke('get-settings'),
  updateSettings: (settings) => ipcRenderer.invoke('update-settings', settings),

  // Activity Log
  getActivityLog: () => ipcRenderer.invoke('get-activity-log'),
  addActivityLog: (entry) => ipcRenderer.invoke('add-activity-log', entry),

  // Permissions
  checkPermissions: () => ipcRenderer.invoke('check-permissions'),

  // Widget controls
  closeWidget: () => ipcRenderer.invoke('close-widget'),
  minimizeWidget: () => ipcRenderer.invoke('minimize-widget'),
  restoreWidget: () => ipcRenderer.invoke('restore-widget'),

  // Listen for events from main process
  onToggleEnabled: (callback) => {
    ipcRenderer.on('toggle-enabled', (event, enabled) => callback(enabled));
  },

  onApprovalDetected: (callback) => {
    ipcRenderer.on('approval-detected', (event, data) => callback(data));
  },

  // Monitor controls
  startMonitoring: () => ipcRenderer.invoke('start-monitoring'),
  stopMonitoring: () => ipcRenderer.invoke('stop-monitoring'),
  getMonitoringStatus: () => ipcRenderer.invoke('get-monitoring-status')
});
