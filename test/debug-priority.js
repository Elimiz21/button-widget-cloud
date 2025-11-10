// Debug script to understand priority selection

const AccessibilityMonitor = require('../core/AccessibilityMonitor');

const mockSettings = {
  enabled: true,
  safetyMode: true,
  allowedApps: ['Code'],
  blacklistPatterns: ['delete'],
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

const monitor = new AccessibilityMonitor(mockSettings, () => {});

const buttons = [
  { title: 'Cancel' },
  { title: 'Approve Once' },
  { title: "Don't Ask Again" },
  { title: 'Always Allow' }
];

console.log('Testing button selection...\n');
console.log('Buttons:', buttons.map(b => b.title));
console.log('\nPriority patterns (in order):');
mockSettings.priorityPatterns.forEach((p, i) => console.log(`  ${i+1}. "${p}"`));

console.log('\nApproval patterns:', mockSettings.approvalPatterns);

console.log('\nChecking which buttons match approval patterns:');
buttons.forEach(button => {
  const matches = monitor.matchesApprovalPattern(button.title);
  console.log(`  "${button.title}" -> ${matches}`);
});

console.log('\nPriority matching process:');
for (const priorityPattern of mockSettings.priorityPatterns) {
  console.log(`\n  Looking for pattern: "${priorityPattern}"`);
  buttons.forEach(button => {
    const titleLower = button.title.toLowerCase();
    const patternLower = priorityPattern.toLowerCase();
    const matches = titleLower.includes(patternLower);
    if (matches) {
      console.log(`    ✓ "${button.title}" matches!`);
    }
  });

  const match = buttons.find(button =>
    button.title.toLowerCase().includes(priorityPattern.toLowerCase())
  );
  if (match) {
    console.log(`    → Would select: "${match.title}"`);
    break;
  }
}

const selected = monitor.selectBestButton(buttons);
console.log(`\nFinal selection: "${selected?.title}"`);
console.log(`Expected: "Don't Ask Again"`);
console.log(`Match: ${selected?.title === "Don't Ask Again" ? '✓' : '✗'}`);
