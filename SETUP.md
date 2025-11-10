# Auto-Approver Setup Guide

## Installation

### 1. Install Dependencies

```bash
npm install
```

### 2. Grant Permissions

On first launch, macOS will prompt you to grant the following permissions:

- **Accessibility Access**: Required to monitor and click buttons
  - Go to System Preferences → Security & Privacy → Privacy → Accessibility
  - Add and enable the Auto-Approver app

- **Screen Recording**: Required for OCR-based detection in browsers
  - Go to System Preferences → Security & Privacy → Privacy → Screen Recording
  - Add and enable the Auto-Approver app

### 3. Launch the App

```bash
npm start
```

The app will:
- Launch in the system tray
- Create a floating widget in the top-right corner
- Start monitoring for approval dialogs

## Usage

### Floating Widget

The floating widget displays:
- **Status Indicator**: Green (active), Orange (paused), Red (disabled)
- **Approval Counter**: Total number of approvals made
- **Pause Button**: Temporarily disable auto-approval
- **Log Button**: View recent activity
- **Minimize Button**: Shrink widget to a small indicator
- **Close Button**: Remove this widget instance

### System Tray Menu

Right-click the tray icon to access:
- **New Widget**: Create additional widgets for different windows
- **Settings**: Configure behavior and safety controls
- **Enable Auto-Approval**: Toggle globally
- **Activity Log**: View detailed approval history
- **Quit**: Exit the application

### Settings

Configure the app via Settings:

#### General
- **Enable Auto-Approval**: Master on/off switch
- **Show Notifications**: Display when approvals are made
- **Auto-start on Login**: Launch when you log in

#### Safety Controls
- **Safety Mode**: Enable blacklist checking
- **Blacklist Patterns**: Words that prevent auto-approval (e.g., "delete", "force push")

#### Allowed Applications
- Whitelist specific apps (leave empty to allow all)
- Examples: Code, Cursor, Terminal, Safari, Chrome

#### Approval Patterns
- **Detection Patterns**: Words that trigger approval detection
- **Priority Patterns**: Preferred options when multiple choices exist

## How It Works

### Detection Methods

1. **Accessibility API (Primary)**
   - Monitors UI elements across all applications
   - Fast and reliable
   - Works with native apps and Electron apps (VS Code, Cursor)

2. **OCR (Fallback)**
   - Captures screen regions
   - Uses Apple Vision framework
   - Works with browser-based editors

### Smart Selection

When multiple approval options are detected, the app prioritizes:
1. "Don't ask again" / "Always allow" (most autonomous)
2. "For this session" (session-long approval)
3. "Approve once" / "Yes" / "Allow" (single approval)

### Safety Features

- **Blacklist**: Prevents approval of dangerous operations
- **Pause Button**: Quick disable without closing the app
- **Activity Log**: Complete history of all approvals
- **Per-App Whitelist**: Restrict monitoring to specific applications

## Testing with AI Coding Assistants

### Claude Code (Terminal)

1. Launch Claude Code in your terminal
2. Position the widget near your terminal window
3. Run a task that requires approval
4. The widget will detect and approve automatically

### Cursor (Electron App)

1. Open Cursor
2. Launch Auto-Approver
3. Start an AI coding task
4. Watch the widget detect approval dialogs

### Browser-Based (Claude.ai, Codex)

1. Open your browser
2. Ensure Screen Recording permission is granted
3. Navigate to the AI coding assistant
4. The OCR monitor will detect approval prompts

## Troubleshooting

### "App not detecting approvals"

1. Check permissions (Accessibility and Screen Recording)
2. Verify the app is in your Allowed Applications list
3. Check that approval patterns match the button text
4. View Activity Log to see if detections are being blocked

### "Buttons not being clicked"

1. Ensure Safety Mode isn't blocking (check blacklist)
2. Verify the app is not paused
3. Try different detection patterns in Settings

### "App not staying on top"

1. Make sure "Always on Top" is enabled in macOS
2. Try restarting the widget
3. Check that you're not in fullscreen mode with another app

## Development

### Project Structure

```
auto-approver/
├── main.js                     # Electron main process
├── preload.js                  # IPC bridge
├── core/                       # Core logic
│   ├── AccessibilityMonitor.js # Accessibility API monitor
│   ├── OCRMonitor.js           # OCR-based monitor
│   └── MonitoringCoordinator.js # Coordinates both monitors
└── renderer/                   # UI files
    ├── widget.html/js          # Floating widget
    ├── settings.html/js        # Settings panel
    └── activity-log.html/js    # Activity log viewer
```

### Building for Distribution

```bash
npm run build:mac
```

This creates a `.dmg` installer in the `dist/` directory.

## Tips

1. **Multiple Widgets**: Create separate widgets for different monitors or windows
2. **Custom Patterns**: Add application-specific approval text to detection patterns
3. **Review Log**: Periodically check the activity log to ensure correct behavior
4. **Selective Monitoring**: Use the whitelist to limit monitoring to specific apps

## Known Limitations

- OCR detection is slower than Accessibility API (~1 second delay)
- Some browser extensions may interfere with button detection
- Fullscreen apps may require special window level settings
- Complex approval dialogs with multiple steps may not be fully automated

## Support

For issues or questions:
- Check the Activity Log for debugging information
- Review console output with Developer Tools
- File issues on the GitHub repository
