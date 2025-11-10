// Simple test to verify project structure and dependencies
const fs = require('fs');
const path = require('path');

console.log('Testing Auto-Approver Project Structure...\n');

const requiredFiles = [
  'main.js',
  'preload.js',
  'package.json',
  'core/AccessibilityMonitor.js',
  'core/OCRMonitor.js',
  'core/MonitoringCoordinator.js',
  'renderer/widget.html',
  'renderer/widget.js',
  'renderer/settings.html',
  'renderer/settings.js',
  'renderer/activity-log.html',
  'renderer/activity-log.js'
];

let allGood = true;

requiredFiles.forEach(file => {
  const fullPath = path.join(__dirname, file);
  if (fs.existsSync(fullPath)) {
    console.log(`✓ ${file}`);
  } else {
    console.log(`✗ ${file} - MISSING`);
    allGood = false;
  }
});

console.log('\nTesting module imports...\n');

try {
  const Store = require('electron-store');
  console.log('✓ electron-store');
} catch (e) {
  console.log('✗ electron-store:', e.message);
  allGood = false;
}

try {
  const AccessibilityMonitor = require('./core/AccessibilityMonitor');
  console.log('✓ AccessibilityMonitor');
} catch (e) {
  console.log('✗ AccessibilityMonitor:', e.message);
  allGood = false;
}

try {
  const OCRMonitor = require('./core/OCRMonitor');
  console.log('✓ OCRMonitor');
} catch (e) {
  console.log('✗ OCRMonitor:', e.message);
  allGood = false;
}

try {
  const MonitoringCoordinator = require('./core/MonitoringCoordinator');
  console.log('✓ MonitoringCoordinator');
} catch (e) {
  console.log('✗ MonitoringCoordinator:', e.message);
  allGood = false;
}

console.log('\n' + (allGood ? '✓ All checks passed!' : '✗ Some checks failed'));
console.log('\nYou can now run: npm start');
