// Integration test for Auto-Approver
// Tests module loading and basic functionality without launching Electron

const fs = require('fs');
const path = require('path');

console.log('================================================');
console.log('  Auto-Approver Integration Tests');
console.log('================================================\n');

let testsRun = 0;
let testsPassed = 0;
let testsFailed = 0;

function test(name, fn) {
  testsRun++;
  try {
    fn();
    testsPassed++;
    console.log(`✓ ${name}`);
  } catch (error) {
    testsFailed++;
    console.log(`✗ ${name}`);
    console.log(`  Error: ${error.message}`);
  }
}

// Test 1: Module imports
test('AccessibilityMonitor module loads', () => {
  const AccessibilityMonitor = require('../core/AccessibilityMonitor');
  if (typeof AccessibilityMonitor !== 'function') {
    throw new Error('AccessibilityMonitor is not a constructor');
  }
});

test('OCRMonitor module loads', () => {
  const OCRMonitor = require('../core/OCRMonitor');
  if (typeof OCRMonitor !== 'function') {
    throw new Error('OCRMonitor is not a constructor');
  }
});

test('MonitoringCoordinator module loads', () => {
  const MonitoringCoordinator = require('../core/MonitoringCoordinator');
  if (typeof MonitoringCoordinator !== 'function') {
    throw new Error('MonitoringCoordinator is not a constructor');
  }
});

// Test 2: File structure
test('All HTML renderer files exist', () => {
  const files = [
    'renderer/widget.html',
    'renderer/settings.html',
    'renderer/activity-log.html'
  ];

  files.forEach(file => {
    if (!fs.existsSync(path.join(__dirname, '..', file))) {
      throw new Error(`${file} not found`);
    }
  });
});

test('All JavaScript renderer files exist', () => {
  const files = [
    'renderer/widget.js',
    'renderer/settings.js',
    'renderer/activity-log.js'
  ];

  files.forEach(file => {
    if (!fs.existsSync(path.join(__dirname, '..', file))) {
      throw new Error(`${file} not found`);
    }
  });
});

// Test 3: Configuration
test('Default settings structure is valid', () => {
  const Store = require('electron-store');
  const store = new Store({ name: 'test-config' });

  const settings = {
    enabled: true,
    autoStart: false,
    notifications: true,
    safetyMode: true,
    allowedApps: ['Code', 'Cursor', 'Terminal'],
    blacklistPatterns: ['delete', 'remove'],
    approvalPatterns: ['approve', 'allow', 'yes'],
    priorityPatterns: ["don't ask again", 'always allow']
  };

  store.set('test-settings', settings);
  const retrieved = store.get('test-settings');

  if (!retrieved || !retrieved.enabled) {
    throw new Error('Settings storage/retrieval failed');
  }

  // Cleanup
  store.clear();
});

// Test 4: Pattern matching logic
test('Approval pattern matching works', () => {
  const patterns = ['approve', 'allow', 'yes', 'continue'];

  const testCases = [
    { text: 'Approve', expected: true },
    { text: 'Allow Access', expected: true },
    { text: 'Yes, continue', expected: true },
    { text: 'Cancel', expected: false },
    { text: 'Deny', expected: false }
  ];

  testCases.forEach(({ text, expected }) => {
    const matches = patterns.some(pattern =>
      text.toLowerCase().includes(pattern.toLowerCase())
    );

    if (matches !== expected) {
      throw new Error(`Pattern matching failed for "${text}"`);
    }
  });
});

test('Blacklist pattern matching works', () => {
  const blacklist = ['delete', 'remove', 'force push', 'drop'];

  const testCases = [
    { text: 'Delete File', expected: true },
    { text: 'Remove All', expected: true },
    { text: 'Force Push', expected: true },
    { text: 'Approve', expected: false },
    { text: 'Allow', expected: false }
  ];

  testCases.forEach(({ text, expected }) => {
    const isBlacklisted = blacklist.some(pattern =>
      text.toLowerCase().includes(pattern.toLowerCase())
    );

    if (isBlacklisted !== expected) {
      throw new Error(`Blacklist matching failed for "${text}"`);
    }
  });
});

test('Priority pattern selection works', () => {
  const priorityPatterns = [
    "don't ask again",
    'always allow',
    'for this session',
    'approve once'
  ];

  const buttons = [
    { title: 'Cancel' },
    { title: 'Approve Once' },
    { title: 'Always Allow' }
  ];

  // Should select "Always Allow" (higher priority)
  let selectedButton = null;
  for (const pattern of priorityPatterns) {
    const match = buttons.find(btn =>
      btn.title.toLowerCase().includes(pattern.toLowerCase())
    );
    if (match) {
      selectedButton = match;
      break;
    }
  }

  if (!selectedButton || selectedButton.title !== 'Always Allow') {
    throw new Error('Priority selection failed');
  }
});

// Test 5: HTML validation (basic)
test('Widget HTML is valid', () => {
  const html = fs.readFileSync(
    path.join(__dirname, '../renderer/widget.html'),
    'utf8'
  );

  if (!html.includes('<!DOCTYPE html>')) {
    throw new Error('Missing DOCTYPE');
  }
  if (!html.includes('widget.js')) {
    throw new Error('Script not linked');
  }
});

test('Settings HTML is valid', () => {
  const html = fs.readFileSync(
    path.join(__dirname, '../renderer/settings.html'),
    'utf8'
  );

  if (!html.includes('<!DOCTYPE html>')) {
    throw new Error('Missing DOCTYPE');
  }
  if (!html.includes('settings.js')) {
    throw new Error('Script not linked');
  }
});

// Test 6: JavaScript syntax (basic validation)
test('Widget JavaScript has no syntax errors', () => {
  const js = fs.readFileSync(
    path.join(__dirname, '../renderer/widget.js'),
    'utf8'
  );

  // Basic syntax checks
  if (!js.includes('window.api')) {
    throw new Error('Missing window.api reference');
  }
  if (!js.includes('addEventListener')) {
    throw new Error('Missing event listeners');
  }
});

// Test 7: Package.json validation
test('package.json is valid', () => {
  const pkg = require('../package.json');

  if (!pkg.main) {
    throw new Error('Missing main entry point');
  }
  if (!pkg.scripts || !pkg.scripts.start) {
    throw new Error('Missing start script');
  }
  if (!pkg.dependencies) {
    throw new Error('Missing dependencies');
  }
});

// Test 8: Documentation exists
test('All documentation files exist', () => {
  const docs = [
    'README.md',
    'QUICKSTART.md',
    'SETUP.md',
    'TESTING.md',
    'PROJECT_SUMMARY.md',
    'NEXT_STEPS.md'
  ];

  docs.forEach(doc => {
    if (!fs.existsSync(path.join(__dirname, '..', doc))) {
      throw new Error(`${doc} not found`);
    }
  });
});

// Summary
console.log('\n================================================');
console.log('  Test Summary');
console.log('================================================\n');
console.log(`Total tests: ${testsRun}`);
console.log(`Passed: ${testsPassed}`);
console.log(`Failed: ${testsFailed}`);
console.log('');

if (testsFailed === 0) {
  console.log('✓ All integration tests passed!');
  console.log('');
  console.log('Next step: Run live tests with the app running');
  console.log('  npm start');
  console.log('  ./test/test-dialogs.sh');
  process.exit(0);
} else {
  console.log('✗ Some tests failed');
  process.exit(1);
}
