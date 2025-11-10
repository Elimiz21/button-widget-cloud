# Testing Guide for Auto-Approver

## Quick Start

1. **Install dependencies** (if not already done):
   ```bash
   npm install
   ```

2. **Verify structure**:
   ```bash
   node test-structure.js
   ```

3. **Run the app**:
   ```bash
   npm start
   ```

## Manual Testing Checklist

### Initial Launch

- [ ] App launches without errors
- [ ] System tray icon appears (may be empty icon)
- [ ] Floating widget appears in top-right corner
- [ ] Permission dialog appears requesting Accessibility access

### Widget Functionality

- [ ] Widget displays status indicator (should be green if enabled)
- [ ] Widget shows "0 approvals" counter
- [ ] Widget has Pause, Log, Minimize, and Close buttons
- [ ] Pause button toggles between "Pause" and "Resume"
- [ ] Minimize button shrinks widget to small indicator
- [ ] Widget stays on top of other windows
- [ ] Widget can be dragged to different positions

### System Tray Menu

- [ ] Right-click tray icon shows menu
- [ ] "New Widget" creates additional widget instance
- [ ] "Settings" opens settings window
- [ ] "Enable Auto-Approval" checkbox toggles correctly
- [ ] "Activity Log" opens activity log window
- [ ] "Quit" closes the application

### Settings Window

- [ ] Settings window displays all sections
- [ ] Toggle switches work correctly
- [ ] Text inputs accept and save values
- [ ] "Save Settings" button shows success message
- [ ] "Reset to Defaults" restores default values
- [ ] Changes persist after closing and reopening

### Activity Log Window

- [ ] Activity log window displays empty state initially
- [ ] Statistics cards show correct counts
- [ ] Filter dropdowns are populated
- [ ] Refresh button works
- [ ] Auto-refresh updates log every 5 seconds

## Testing with Mock Dialogs

Since we can't easily trigger real AI assistant dialogs, you can test the detection logic manually:

### Test Accessibility API Detection

1. Open Terminal
2. Run Claude Code or another CLI tool
3. Open System Preferences while the app is running
4. Create a simple AppleScript dialog:

```bash
osascript -e 'display dialog "Would you like to approve this action?" buttons {"Cancel", "Approve"} default button "Approve"'
```

5. Watch the Auto-Approver widget to see if it detects the button

### Test OCR Detection

1. Open a browser (Safari, Chrome)
2. Create a test HTML page with approval buttons:

```html
<!DOCTYPE html>
<html>
<body>
  <h2>Test Approval Dialog</h2>
  <button style="padding: 20px; font-size: 18px;">Approve</button>
  <button style="padding: 20px; font-size: 18px;">Allow for this session</button>
</body>
</html>
```

3. Save and open in browser
4. Monitor if OCR detects the buttons

## Testing with Real AI Assistants

### Claude Code (Terminal)

1. Launch Claude Code in terminal:
   ```bash
   claude-code
   ```

2. Give it a task that requires file modifications
3. Watch for approval prompts
4. Verify Auto-Approver detects and clicks them
5. Check Activity Log for recorded approvals

### Cursor (Desktop App)

1. Open Cursor IDE
2. Start an AI-assisted task (Cmd+K or Cmd+I)
3. Request code changes that require approval
4. Verify automatic approval
5. Check widget counter increments

### Browser-Based (Claude.ai)

1. Open https://claude.ai in browser
2. Upload code files for analysis
3. Request modifications
4. Watch for approval dialogs
5. Verify OCR detection works

## Debugging

### Enable Developer Tools

Add this to the widget initialization in main.js:

```javascript
widget.webContents.openDevTools({ mode: 'detach' });
```

Then restart and check Console for errors.

### Check Logs

Monitor console output while running:
```bash
npm start 2>&1 | tee app.log
```

### Common Issues

**Issue**: "Accessibility check error"
- **Solution**: This is normal on first run. Grant accessibility permission in System Preferences.

**Issue**: Widget not detecting approvals
- **Solution**:
  1. Verify permissions are granted
  2. Check that app name is in Allowed Applications
  3. Verify approval patterns match button text
  4. Check Activity Log for blocked attempts

**Issue**: Buttons not being clicked
- **Solution**:
  1. Ensure app is not paused
  2. Check blacklist patterns
  3. Verify button text matches approval patterns

**Issue**: OCR not working
- **Solution**:
  1. Grant Screen Recording permission
  2. Verify Swift is available: `swift --version`
  3. Check temp directory permissions

## Performance Testing

### CPU Usage

Monitor CPU usage with Activity Monitor while running:
- Normal idle: < 5% CPU
- Active monitoring: < 10% CPU
- OCR active: < 15% CPU

### Memory Usage

Check memory footprint:
- Base app: ~50-80 MB
- Per widget: ~10-20 MB additional
- With monitoring: ~100-150 MB total

### Response Time

Measure approval detection and click time:
- Accessibility API: < 500ms typical
- OCR detection: 1-2 seconds typical

## Automated Testing (Future)

For future development, consider:

1. **Unit tests** for detection logic
2. **Integration tests** with mock dialogs
3. **E2E tests** with Spectron
4. **CI/CD** with GitHub Actions

## Reporting Issues

When reporting issues, include:

1. macOS version
2. App version
3. Console output/logs
4. Steps to reproduce
5. Activity log export
6. Screenshot of issue

## Success Criteria

The app is working correctly if:

- [x] Launches without errors
- [x] Creates floating widget
- [x] Detects system dialogs with "Approve" buttons
- [x] Clicks buttons automatically when enabled
- [x] Logs all approvals to Activity Log
- [x] Settings persist across restarts
- [x] Blacklist prevents dangerous operations
- [x] Pause button stops automatic approvals
- [x] Multiple widgets can coexist
