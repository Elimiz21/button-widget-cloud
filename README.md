# Auto-Approver Widget

> **Maintain your coding flow** by automatically approving AI assistant dialogs on macOS

An intelligent desktop widget that watches for approval prompts in AI coding assistants (Claude Code, Cursor, browser-based editors) and automatically clicks them for you, eliminating interruptions and maintaining your flow state.

![Status](https://img.shields.io/badge/status-MVP%20Complete-green)
![Platform](https://img.shields.io/badge/platform-macOS%2010.15%2B-blue)
![License](https://img.shields.io/badge/license-MIT-blue)

## ✨ Key Features

### 🎯 Core Functionality
- **Floating Widget**: Always-on-top overlay that monitors for approval dialogs
- **Dual Detection**: Uses both macOS Accessibility API (fast) and OCR (browser support)
- **Smart Selection**: Automatically chooses the most autonomous approval option
- **Multi-Instance**: Support for multiple widgets across different windows/monitors
- **Real-time Monitoring**: Detects and acts on approvals within 500ms-2s

### 🛡️ Safety & Control
- **Pause/Resume**: One-click toggle to disable auto-approval
- **Blacklist Patterns**: Blocks dangerous operations (delete, force push, etc.)
- **Whitelist Apps**: Restrict monitoring to specific applications
- **Activity Log**: Complete history with timestamps and filtering
- **Safety Mode**: Enable/disable protective checks

### 🎨 User Interface
- Minimalist floating widget with status indicator
- Comprehensive settings panel
- Activity log viewer with statistics
- System tray menu for quick access
- Draggable, minimizable, multiple instances

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Launch the App
```bash
npm start
```

### 3. Grant Permissions
- macOS will prompt for **Accessibility** access (required)
- Grant **Screen Recording** permission for OCR (recommended)
- System Preferences → Security & Privacy → Privacy

### 4. Test It!
Try this simple test:
```bash
osascript -e 'display dialog "Test approval" buttons {"Cancel", "Approve"} default button "Approve"'
```

The widget should automatically click "Approve"! 🎉

## 📖 Documentation

- **[QUICKSTART.md](QUICKSTART.md)** - Get running in 3 minutes
- **[SETUP.md](SETUP.md)** - Detailed installation and configuration
- **[TESTING.md](TESTING.md)** - Testing procedures and troubleshooting
- **[PROJECT_SUMMARY.md](PROJECT_SUMMARY.md)** - Technical architecture details
- **[NEXT_STEPS.md](NEXT_STEPS.md)** - What to do after installation

## 🎮 Usage

### With AI Coding Assistants

**Claude Code** (Terminal)
```bash
claude-code
# Auto-Approver will handle file operation approvals
```

**Cursor** (Desktop App)
- Use Cmd+K or Cmd+I for AI edits
- Auto-Approver handles approval dialogs
- Works seamlessly in the background

**Browser-Based** (Claude.ai, Codex)
- OCR detection works with any browser
- Monitors for visual approval prompts
- Automatically clicks detected buttons

### Widget Controls

- **Pause**: Temporarily disable auto-approval
- **Log**: View recent activity
- **Minimize**: Shrink to small indicator
- **Close**: Remove widget (app stays in tray)

### System Tray Menu

Right-click the tray icon:
- **New Widget**: Create additional widgets
- **Settings**: Configure behavior
- **Enable Auto-Approval**: Global toggle
- **Activity Log**: View full history
- **Quit**: Exit application

## ⚙️ Configuration

### Default Settings

```json
{
  "enabled": true,
  "safetyMode": true,
  "allowedApps": ["Code", "Cursor", "Terminal", "Safari", "Chrome", "Firefox"],
  "blacklistPatterns": ["delete", "remove", "force push", "drop database"],
  "approvalPatterns": ["approve", "allow", "yes", "continue", "accept", "confirm"],
  "priorityPatterns": ["don't ask again", "always allow", "for this session"]
}
```

### Customization

Access **Settings** to configure:
- **Allowed Applications**: Whitelist specific apps
- **Approval Patterns**: Words that trigger detection
- **Priority Patterns**: Preferred options for smart selection
- **Blacklist Patterns**: Operations to never approve
- **Safety Controls**: Enable/disable protective features

## 🏗️ How It Works

### Detection Methods

1. **Accessibility API (Primary)**
   - Monitors UI elements across applications
   - Fast detection (500ms polling)
   - Works with native and Electron apps
   - Best for: VS Code, Cursor, Terminal

2. **OCR (Fallback)**
   - Screen capture + Apple Vision Framework
   - Slower detection (1s polling)
   - Works with any visual content
   - Best for: Browser-based editors

### Smart Selection Logic

When multiple options are available, Auto-Approver prioritizes:
1. "Don't ask again" / "Always allow" (most autonomous)
2. "For this session" (session-long)
3. "Approve once" / "Yes" / "Allow" (single approval)

### Safety Features

- **Blacklist**: Prevents approval of dangerous operations
- **Pause Button**: Quick manual override
- **Activity Log**: Audit trail of all approvals
- **Whitelist**: Restrict to trusted applications

## 📊 Activity Monitoring

### Activity Log Features
- Real-time approval tracking
- Filter by application or detection method
- Statistics (total, today, this hour)
- Export capabilities (future)
- Auto-refresh every 5 seconds

### Console Debugging
```bash
npm start 2>&1 | tee debug.log
```

## 🔧 Technical Details

### Technology Stack
- **Electron**: Cross-platform desktop framework
- **Node.js**: Runtime environment
- **AppleScript**: System integration
- **Apple Vision Framework**: OCR text recognition
- **electron-store**: Persistent storage

### System Requirements
- **macOS**: 10.15 (Catalina) or later
- **Memory**: 100-150 MB typical
- **CPU**: < 10% typical usage
- **Permissions**: Accessibility (required), Screen Recording (recommended)

### Project Structure
```
auto-approver/
├── main.js                     # Electron main process
├── preload.js                  # IPC bridge
├── core/                       # Monitoring logic
│   ├── AccessibilityMonitor.js
│   ├── OCRMonitor.js
│   └── MonitoringCoordinator.js
└── renderer/                   # UI components
    ├── widget.html/js
    ├── settings.html/js
    └── activity-log.html/js
```

## 🐛 Troubleshooting

### Common Issues

**Widget not detecting approvals?**
- Check Accessibility permissions
- Verify app is in Allowed Applications list
- Ensure widget is not paused
- Test with simple dialog (see Quick Start)

**Buttons not being clicked?**
- Confirm Safety Mode isn't blocking
- Check blacklist patterns
- Verify approval patterns match button text

**App won't start?**
```bash
rm -rf node_modules
npm install
npm start
```

See [TESTING.md](TESTING.md) for comprehensive troubleshooting.

## 🎯 Development Status

- ✅ Core functionality complete
- ✅ Accessibility API integration
- ✅ OCR detection system
- ✅ Settings and configuration
- ✅ Activity logging
- ✅ Safety controls
- ⏳ Tray icon asset (placeholder exists)
- ⏳ User testing with AI assistants
- 📋 Future: Notifications, keyboard shortcuts, themes

## 🤝 Contributing

Contributions welcome! Areas for improvement:
- Custom tray icon design
- Additional approval patterns
- Detection method optimizations
- UI/UX enhancements
- Documentation improvements

## 📝 License

MIT License - See LICENSE file for details

## 🙏 Acknowledgments

Built with Electron, Node.js, AppleScript, and Apple Vision Framework.
Designed for developers who want to maintain flow state while using AI coding assistants.

## 📬 Support

- **Documentation**: See docs/ folder for detailed guides
- **Issues**: Check console logs and Activity Log
- **Testing**: Follow TESTING.md procedures
- **Setup Help**: See SETUP.md for comprehensive guide

---

**Made for developers, by developers** 🚀

Start coding without interruptions. Let Auto-Approver handle the approvals.
