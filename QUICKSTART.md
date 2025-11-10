# Quick Start Guide

## Get Running in 3 Minutes

### Step 1: Install (30 seconds)
```bash
npm install
```

### Step 2: Verify (10 seconds)
```bash
node test-structure.js
```

You should see all ✓ checkmarks.

### Step 3: Launch (5 seconds)
```bash
npm start
```

## What You'll See

1. **System Tray Icon**: Look for the app in your menu bar (may appear as blank icon - this is normal)

2. **Floating Widget**: A small dark widget appears in the top-right corner showing:
   - "Auto-Approver" title
   - Green status indicator
   - "0 approvals" counter
   - Pause and Log buttons

3. **Permission Dialog**: macOS will ask for Accessibility access
   - Click "Open System Preferences"
   - Enable Auto-Approver in Accessibility list
   - Restart the app

## First Test

Try this simple test to verify detection works:

```bash
# Open a new terminal and run:
osascript -e 'display dialog "Do you want to approve?" buttons {"No", "Approve"} default button "Approve"'
```

Watch the widget - it should detect and click "Approve" automatically!

## Using with Claude Code

1. Launch Claude Code in your terminal:
   ```bash
   claude-code
   ```

2. Give it a task that requires file modifications:
   ```
   "Create a new Python file with a hello world function"
   ```

3. Watch Auto-Approver automatically approve the file creation

## Controls

- **Pause**: Click to temporarily disable auto-approval
- **Log**: View recent activity
- **Minimize**: Shrink to small indicator
- **Close**: Remove widget (app stays in tray)

## System Tray Menu

Right-click the tray icon:
- **New Widget**: Create additional widgets
- **Settings**: Configure behavior
- **Enable Auto-Approval**: Toggle on/off
- **Activity Log**: View full history
- **Quit**: Exit application

## Settings Overview

Access via tray menu → Settings:

### Must Configure
- **Allowed Applications**: Add your editor/IDE names
  - Default includes: Code, Cursor, Terminal, Safari, Chrome, Firefox
  - Add yours if different (e.g., "iTerm", "Brave")

### Safety (Recommended)
- **Safety Mode**: Keep enabled
- **Blacklist Patterns**: Words to never approve
  - Default: delete, remove, force push, drop database
  - Add more if needed

### Patterns (Advanced)
- **Approval Patterns**: Words that trigger detection
- **Priority Patterns**: Preferred options when multiple choices exist

## Troubleshooting

### Widget Not Detecting Approvals?

1. **Check Permissions**:
   ```
   System Preferences → Security & Privacy → Privacy → Accessibility
   ```
   Ensure Auto-Approver is enabled

2. **Check Settings**:
   - Is "Enable Auto-Approval" checked in tray menu?
   - Is the widget showing "Paused"? Click Resume
   - Is your app in "Allowed Applications" list?

3. **Test Detection**:
   Run the test dialog command above to verify basic functionality

### Widget Not Visible?

- It appears in the top-right corner by default
- Try creating a new widget: Tray Menu → New Widget
- Make sure it's not minimized (look for tiny dot indicator)

### Buttons Not Being Clicked?

1. Check if Safety Mode is blocking (look in Activity Log)
2. Verify button text matches approval patterns
3. Ensure app has Accessibility permissions

## Next Steps

1. **Configure for your workflow**:
   - Add your specific apps to whitelist
   - Customize approval patterns
   - Set up blacklist for your use case

2. **Test with your tools**:
   - Claude Code
   - Cursor
   - Browser-based editors
   - Other AI assistants

3. **Monitor activity**:
   - Check Activity Log regularly
   - Verify correct approvals
   - Adjust patterns as needed

## Tips

- **Multiple Monitors**: Create separate widgets for each screen
- **Keyboard Position**: Place widget near where dialogs typically appear
- **Quick Pause**: Use Pause button when you need manual control
- **Review Log**: Periodically check what's being approved
- **Safe Testing**: Start with Safety Mode enabled

## Getting Help

1. Check console output:
   ```bash
   npm start 2>&1 | tee debug.log
   ```

2. Review Activity Log in the app

3. See [TESTING.md](TESTING.md) for detailed troubleshooting

4. See [SETUP.md](SETUP.md) for comprehensive guide

## What's Next?

Once you've verified basic functionality:
- Configure settings for your specific needs
- Test with your primary AI coding assistant
- Adjust patterns based on actual approvals
- Set up multiple widgets if using multiple monitors
- Enable auto-start for convenience

## Success Indicators

You'll know it's working when:
- ✅ Widget shows green "Active" status
- ✅ Counter increments when approvals are made
- ✅ Activity Log shows approval entries
- ✅ Notifications appear (if enabled)
- ✅ You can maintain flow while coding!

---

**Need more detail?** See full documentation:
- [SETUP.md](SETUP.md) - Detailed installation
- [TESTING.md](TESTING.md) - Testing procedures
- [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) - Technical overview
- [README.md](README.md) - User documentation
