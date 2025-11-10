const AccessibilityMonitor = require('./AccessibilityMonitor');
const OCRMonitor = require('./OCRMonitor');

class MonitoringCoordinator {
  constructor(store, onApprovalDetected) {
    this.store = store;
    this.onApprovalDetected = onApprovalDetected;
    this.accessibilityMonitor = null;
    this.ocrMonitor = null;
    this.isRunning = false;
  }

  start() {
    if (this.isRunning) return;

    const current = this.store.get('settings');
    const settings = { ...current, enabled: true };
    this.store.set('settings', settings);

    // Initialize monitors
    this.accessibilityMonitor = new AccessibilityMonitor(
      settings,
      (data) => this.handleApprovalDetected(data, 'accessibility')
    );

    this.ocrMonitor = new OCRMonitor(
      settings,
      (data) => this.handleApprovalDetected(data, 'ocr')
    );

    // Start both monitors
    this.accessibilityMonitor.start();
    this.ocrMonitor.start();

    this.isRunning = true;
    console.log('Monitoring coordinator started');
  }

  stop() {
    if (!this.isRunning) return;

    const current = this.store.get('settings');
    this.store.set('settings', { ...current, enabled: false });

    if (this.accessibilityMonitor) {
      this.accessibilityMonitor.stop();
    }

    if (this.ocrMonitor) {
      this.ocrMonitor.stop();
    }

    this.isRunning = false;
    console.log('Monitoring coordinator stopped');
  }

  updateSettings(newSettings) {
    const settings = { ...this.store.get('settings'), ...newSettings };
    this.store.set('settings', settings);

    // Update monitors if they exist
    if (this.accessibilityMonitor) {
      this.accessibilityMonitor.settings = settings;
    }

    if (this.ocrMonitor) {
      this.ocrMonitor.settings = settings;
    }

    // Restart if enabled state changed
    if (this.isRunning && !settings.enabled) {
      this.stop();
    } else if (!this.isRunning && settings.enabled) {
      this.start();
    }
  }

  handleApprovalDetected(data, source) {
    console.log(`Approval detected via ${source}:`, data);

    // Add to activity log
    const log = this.store.get('activityLog', []);
    log.unshift({
      ...data,
      source,
      timestamp: new Date().toISOString()
    });

    // Keep only last 1000 entries
    if (log.length > 1000) {
      log.pop();
    }

    this.store.set('activityLog', log);

    // Notify callback
    if (this.onApprovalDetected) {
      this.onApprovalDetected({ ...data, source });
    }
  }

  getStatus() {
    return {
      isRunning: this.isRunning,
      accessibilityActive: this.accessibilityMonitor?.isMonitoring || false,
      ocrActive: this.ocrMonitor?.isMonitoring || false,
      settings: this.store.get('settings')
    };
  }
}

module.exports = MonitoringCoordinator;
