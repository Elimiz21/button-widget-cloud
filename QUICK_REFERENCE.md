# Auto-Approver Quick Reference Card

## 🚀 Launch Commands

```bash
npm start                    # Launch app
./launch.sh                 # Launch with tips
./test/test-dialogs.sh      # Run test dialogs (app must be running)
```

## 🧪 Testing Commands

```bash
node test/integration-test.js   # Run integration tests (14 tests)
node test/unit-tests.js         # Run unit tests (17 tests)
./verify-build.sh               # Verify build status
node test-structure.js          # Verify project structure
```

## 📖 Documentation Quick Links

| File | Purpose | Quick Link |
|------|---------|------------|
| [README.md](README.md) | Main documentation | Start here |
| [QUICKSTART.md](QUICKSTART.md) | 3-minute setup | Fastest start |
| [SETUP.md](SETUP.md) | Detailed guide | Complete setup |
| [TESTING.md](TESTING.md) | Test procedures | Troubleshooting |
| [TEST_REPORT.md](TEST_REPORT.md) | Test results | What was tested |
| [FINAL_SUMMARY.md](FINAL_SUMMARY.md) | Complete overview | Everything |

## ⌨️ Quick Test Commands

```bash
# Test 1: Simple approval
osascript -e 'display dialog "Test" buttons {"Cancel", "Approve"} default button "Approve"'

# Test 2: Priority selection
osascript -e 'display dialog "Grant access?" buttons {"Cancel", "Allow Once", "Always Allow"} default button "Always Allow"'

# Test 3: Blacklist (should NOT click)
osascript -e 'display dialog "Delete files?" buttons {"Cancel", "Delete"} default button "Delete"'
```

## 🎮 Widget Controls

| Button | Action |
|--------|--------|
| **Pause** | Temporarily disable auto-approval |
| **Log** | View recent activity |
| **−** (Minimize) | Shrink to small indicator |
| **×** (Close) | Remove widget (app stays in tray) |

## 🔧 System Tray Menu

- **New Widget**: Create additional widget
- **Settings**: Open configuration
- **Enable Auto-Approval**: Global toggle
- **Activity Log**: View full history
- **Quit**: Exit application

## ⚙️ Default Settings

```json
{
  "enabled": true,
  "safetyMode": true,
  "allowedApps": ["Code", "Cursor", "Terminal", "Safari", "Chrome", "Firefox"],
  "blacklistPatterns": ["delete", "remove", "force push", "drop database"],
  "approvalPatterns": ["approve", "allow", "yes", "continue", "accept", "confirm", "ok", "proceed"],
  "priorityPatterns": ["don't ask again", "always allow", "for this session", "approve once"]
}
```

## 🎯 Priority Order

1. **"Don't ask again"** / "Never ask" (highest)
2. **"Always allow"** / "Always yes"
3. **"For this session"** / "This session"
4. **"Approve once"** / "Once"
5. **Standard approval** (approve, allow, yes, etc.)

## 🛡️ Blacklist (Default)

These patterns will NEVER be auto-approved:
- `delete`
- `remove`
- `force push`
- `drop database`

## ✅ Test Results

- **Integration Tests**: 14/14 ✅
- **Unit Tests**: 17/17 ✅
- **Total Tests**: 31 ✅
- **Bugs Fixed**: 1 ✅

## 📁 Key Files

| File | Lines | Purpose |
|------|-------|---------|
| main.js | 322 | Main app |
| core/AccessibilityMonitor.js | 201 | Detection |
| core/OCRMonitor.js | 157 | OCR |
| renderer/widget.html | 170 | UI |
| test/unit-tests.js | 17 tests | Tests |

## 🔍 Troubleshooting Quick Fixes

| Issue | Fix |
|-------|-----|
| Widget not detecting | Check Accessibility permissions |
| Buttons not clicking | Verify app not paused |
| App won't start | Run `npm install` |
| No approvals logged | Check app is in whitelist |

## 📊 System Requirements

- macOS 10.15+
- Node.js (v18+)
- Accessibility permission (required)
- Screen Recording permission (recommended)

## 🎓 Usage Patterns

### With Claude Code
```bash
claude-code
# Auto-Approver handles file operation approvals
```

### With Cursor
- Use Cmd+K or Cmd+I
- Auto-approvals happen automatically

### With Browser
- Open Claude.ai or other AI editor
- OCR detection handles browser dialogs

## 💾 Data Storage

- Settings: `~/Library/Application Support/auto-approver/config.json`
- Activity Log: Stored in same config file
- No external data transmission
- Everything stays local

## 🚨 Safety Features

- ✅ Pause button (quick disable)
- ✅ Blacklist (prevents dangerous ops)
- ✅ Activity log (audit trail)
- ✅ Whitelist (restrict apps)
- ✅ Local only (no network)

## 📈 Performance

- **Detection**: 0.5-2 seconds
- **Memory**: 100-150 MB
- **CPU**: < 10%
- **Polling**: 500ms (Accessibility), 1s (OCR)

## 🔑 Keyboard Shortcuts

Currently none - access via:
- Widget buttons
- System tray menu
- Settings panel

## 📞 Getting Help

1. Check [TESTING.md](TESTING.md) for troubleshooting
2. Review Activity Log for issues
3. Run verification: `./verify-build.sh`
4. Check console: `npm start 2>&1 | tee debug.log`

## 🎯 Success Indicators

You'll know it's working when:
- ✅ Widget shows green "Active" status
- ✅ Counter increments with approvals
- ✅ Activity Log shows entries
- ✅ Test dialogs close automatically
- ✅ You can code without interruptions!

---

**Quick Start**: `npm start` → Grant permissions → Test with: `./test/test-dialogs.sh`

**Status**: ✅ All 31 tests passing | ✅ Ready for use
