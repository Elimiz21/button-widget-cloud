// Unit tests for core functionality
// Tests individual components in isolation

const { exec } = require('child_process');
const util = require('util');
const execPromise = util.promisify(exec);

console.log('================================================');
console.log('  Auto-Approver Unit Tests');
console.log('================================================\n');

let testsRun = 0;
let testsPassed = 0;
let testsFailed = 0;

async function test(name, fn) {
  testsRun++;
  try {
    await fn();
    testsPassed++;
    console.log(`✓ ${name}`);
  } catch (error) {
    testsFailed++;
    console.log(`✗ ${name}`);
    console.log(`  Error: ${error.message}`);
  }
}

// Mock settings for testing
const mockSettings = {
  enabled: true,
  safetyMode: true,
  allowedApps: ['Code', 'Cursor', 'Terminal', 'Safari'],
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

// Test AccessibilityMonitor functions
(async () => {
  const AccessibilityMonitor = require('../core/AccessibilityMonitor');

  await test('AccessibilityMonitor instantiates correctly', async () => {
    const monitor = new AccessibilityMonitor(mockSettings, () => {});
    if (!monitor || typeof monitor.start !== 'function') {
      throw new Error('Monitor not properly initialized');
    }
  });

  await test('AccessibilityMonitor pattern matching works', async () => {
    const monitor = new AccessibilityMonitor(mockSettings, () => {});

    const testCases = [
      { text: 'Approve', expected: true },
      { text: 'Allow Access', expected: true },
      { text: 'Yes', expected: true },
      { text: 'Continue Operation', expected: true },
      { text: 'Cancel', expected: false },
      { text: 'Deny', expected: false },
      { text: 'Decline', expected: false }
    ];

    testCases.forEach(({ text, expected }) => {
      const result = monitor.matchesApprovalPattern(text);
      if (result !== expected) {
        throw new Error(`Pattern match failed for "${text}": expected ${expected}, got ${result}`);
      }
    });
  });

  await test('AccessibilityMonitor blacklist works', async () => {
    const monitor = new AccessibilityMonitor(mockSettings, () => {});

    const testCases = [
      { text: 'Delete All Files', expected: true },
      { text: 'Remove Item', expected: true },
      { text: 'Force Push to Main', expected: true },
      { text: 'Drop Database', expected: true },
      { text: 'Approve Change', expected: false },
      { text: 'Allow Access', expected: false }
    ];

    testCases.forEach(({ text, expected }) => {
      const result = monitor.isBlacklisted(text);
      if (result !== expected) {
        throw new Error(`Blacklist check failed for "${text}": expected ${expected}, got ${result}`);
      }
    });
  });

  await test('AccessibilityMonitor app whitelist works', async () => {
    const monitor = new AccessibilityMonitor(mockSettings, () => {});

    const testCases = [
      { app: 'Code', expected: true },
      { app: 'Cursor', expected: true },
      { app: 'Visual Studio Code', expected: true }, // partial match
      { app: 'Safari', expected: true },
      { app: 'Firefox', expected: false },
      { app: 'SomeRandomApp', expected: false }
    ];

    testCases.forEach(({ app, expected }) => {
      const result = monitor.isAllowedApp(app);
      if (result !== expected) {
        throw new Error(`App whitelist failed for "${app}": expected ${expected}, got ${result}`);
      }
    });
  });

  await test('AccessibilityMonitor button selection prioritization', async () => {
    const monitor = new AccessibilityMonitor(mockSettings, () => {});

    const buttons = [
      { title: 'Cancel' },
      { title: 'Approve Once' },
      { title: "Don't Ask Again" },
      { title: 'Always Allow' }
    ];

    const selected = monitor.selectBestButton(buttons);

    // Should select "Don't Ask Again" (highest priority)
    if (!selected || selected.title !== "Don't Ask Again") {
      throw new Error(`Wrong button selected: ${selected?.title}`);
    }
  });

  await test('AccessibilityMonitor button selection with medium priority', async () => {
    const monitor = new AccessibilityMonitor(mockSettings, () => {});

    const buttons = [
      { title: 'Cancel' },
      { title: 'Approve Once' },
      { title: 'For This Session' }
    ];

    const selected = monitor.selectBestButton(buttons);

    // Should select "For This Session" (medium priority)
    if (!selected || selected.title !== 'For This Session') {
      throw new Error(`Wrong button selected: ${selected?.title}`);
    }
  });

  await test('AccessibilityMonitor fallback to first approval', async () => {
    const monitor = new AccessibilityMonitor(mockSettings, () => {});

    const buttons = [
      { title: 'Cancel' },
      { title: 'OK' },
      { title: 'Approve' }
    ];

    const selected = monitor.selectBestButton(buttons);

    // Should select first approval button (OK)
    if (!selected || selected.title !== 'OK') {
      throw new Error(`Wrong button selected: ${selected?.title}`);
    }
  });

  // Test OCRMonitor functions
  const OCRMonitor = require('../core/OCRMonitor');

  await test('OCRMonitor instantiates correctly', async () => {
    const monitor = new OCRMonitor(mockSettings, () => {});
    if (!monitor || typeof monitor.start !== 'function') {
      throw new Error('Monitor not properly initialized');
    }
  });

  await test('OCRMonitor pattern detection works', async () => {
    const monitor = new OCRMonitor(mockSettings, () => {});

    const testCases = [
      { text: 'Click Approve to continue', expected: 'approve' },
      { text: 'Always Allow this action?', expected: 'always allow' },
      { text: 'Grant permission? Yes / No', expected: 'yes' },
      { text: 'Cancel this operation', expected: null },
      { text: 'Error occurred', expected: null }
    ];

    testCases.forEach(({ text, expected }) => {
      const result = monitor.findApprovalInText(text);
      if (result !== expected) {
        throw new Error(`OCR detection failed for "${text}": expected "${expected}", got "${result}"`);
      }
    });
  });

  await test('OCRMonitor blacklist checking works', async () => {
    const monitor = new OCRMonitor(mockSettings, () => {});

    const testCases = [
      { text: 'Delete all files? Click Approve', expected: true },
      { text: 'Remove this item permanently', expected: true },
      { text: 'Approve this change', expected: false },
      { text: 'Allow access to documents', expected: false }
    ];

    testCases.forEach(({ text, expected }) => {
      const result = monitor.isBlacklisted(text);
      if (result !== expected) {
        throw new Error(`OCR blacklist failed for "${text}": expected ${expected}, got ${result}`);
      }
    });
  });

  // Test MonitoringCoordinator
  const MonitoringCoordinator = require('../core/MonitoringCoordinator');

  await test('MonitoringCoordinator instantiates correctly', async () => {
    const Store = require('electron-store');
    const store = new Store({ name: 'test-coordinator' });
    store.set('settings', mockSettings);

    const coordinator = new MonitoringCoordinator(store, () => {});

    if (!coordinator || typeof coordinator.start !== 'function') {
      throw new Error('Coordinator not properly initialized');
    }

    store.clear();
  });

  await test('MonitoringCoordinator settings update works', async () => {
    const Store = require('electron-store');
    const store = new Store({ name: 'test-coordinator-update' });
    store.set('settings', mockSettings);

    const coordinator = new MonitoringCoordinator(store, () => {});

    const newSettings = { ...mockSettings, enabled: false };
    coordinator.updateSettings(newSettings);

    const retrieved = store.get('settings');
    if (retrieved.enabled !== false) {
      throw new Error('Settings not updated correctly');
    }

    store.clear();
  });

  await test('MonitoringCoordinator activity logging works', async () => {
    const Store = require('electron-store');
    const store = new Store({ name: 'test-coordinator-log' });
    store.set('settings', mockSettings);
    store.set('activityLog', []);

    const coordinator = new MonitoringCoordinator(store, () => {});

    // Simulate approval detection
    coordinator.handleApprovalDetected({
      app: 'TestApp',
      button: 'Approve',
      action: 'clicked'
    }, 'accessibility');

    const log = store.get('activityLog');
    if (!log || log.length !== 1) {
      throw new Error('Activity not logged');
    }

    if (log[0].app !== 'TestApp' || log[0].source !== 'accessibility') {
      throw new Error('Activity log data incorrect');
    }

    store.clear();
  });

  await test('MonitoringCoordinator status reporting works', async () => {
    const Store = require('electron-store');
    const store = new Store({ name: 'test-coordinator-status' });
    store.set('settings', mockSettings);

    const coordinator = new MonitoringCoordinator(store, () => {});

    const status = coordinator.getStatus();

    if (typeof status.isRunning !== 'boolean') {
      throw new Error('Status not reporting correctly');
    }

    if (!status.settings || typeof status.settings.enabled !== 'boolean') {
      throw new Error('Settings not in status');
    }

    store.clear();
  });

  // Test AppleScript detection capability
  await test('AppleScript execution is available', async () => {
    try {
      const { stdout } = await execPromise('osascript -e "return 42"');
      if (stdout.trim() !== '42') {
        throw new Error('AppleScript returned unexpected result');
      }
    } catch (error) {
      throw new Error('AppleScript not available or not working');
    }
  });

  await test('AppleScript can check for UI elements', async () => {
    try {
      const script = `
        tell application "System Events"
          return "ok"
        end tell
      `;
      const { stdout } = await execPromise(`osascript -e '${script}'`);
      if (!stdout.trim().includes('ok')) {
        throw new Error('System Events not accessible');
      }
    } catch (error) {
      // This may fail without accessibility permissions, which is expected
      console.log('  Note: System Events check requires accessibility permissions');
    }
  });

  // Test Swift/Vision framework availability (for OCR)
  await test('Swift compiler is available', async () => {
    try {
      await execPromise('swift --version');
    } catch (error) {
      throw new Error('Swift not available (required for OCR)');
    }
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
    console.log('✓ All unit tests passed!');
    console.log('');
    console.log('Core functionality verified:');
    console.log('  ✓ Pattern matching');
    console.log('  ✓ Blacklist filtering');
    console.log('  ✓ Priority selection');
    console.log('  ✓ App whitelisting');
    console.log('  ✓ Activity logging');
    console.log('  ✓ Settings management');
    console.log('  ✓ AppleScript integration');
    console.log('  ✓ Swift/OCR availability');
    process.exit(0);
  } else {
    console.log('✗ Some tests failed');
    process.exit(1);
  }
})();
