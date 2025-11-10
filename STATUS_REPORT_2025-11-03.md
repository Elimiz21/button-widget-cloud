# Auto-Approver Widget – Status Report (November 3, 2025)

## Current State
- **Issue:** Auto-approver still does not automatically confirm the AppleScript-based approval dialog triggered via `osascript -e 'display dialog ...'`.
- **Impact:** Quickstart step “Basic Approval Test” fails unless the user clicks “Approve” manually.
- **Reproduction:**
  1. Start the widget (`npm start`).
  2. Run `osascript -e 'display dialog "Do you want to approve?" buttons {"No", "Approve"} default button "Approve"'` in a second terminal tab.
  3. Dialog remains open; auto-click does not occur.

## What Changed Today
1. **Permission & Startup Handling**
   - `main.js`: Ensures required helper apps stay whitelisted, re-enables monitoring on launch when permissions are already granted, and keeps the widget in sync with accessibility state.
   - `core/MonitoringCoordinator.js`: Guarantees stored settings flip to `enabled: true` every time monitoring starts, preventing the coordinators from staying idle.

2. **Auto-Approval Detection Upgrades**
   - `core/AccessibilityMonitor.js`:
     - Added persistent debug logging (`~/Library/Logs/auto-approver.log`).
     - Expanded candidate-app scanning to include `System Events`, `osascript`, and fallback direct-click paths.
     - Implemented pattern-based button discovery across windows and sheets, plus a direct click fallback when enumeration fails.

3. **Config Reset**
   - Reset persisted configuration (`~/Library/Application Support/auto-approver/config.json`) to match new defaults and keep the app active after restarts.

## Debug Evidence
- Log excerpts (`~/Library/Logs/auto-approver.log`) show repeated scans of `osascript` but no button titles returned:
  ```
  [AccessibilityMonitor] Buttons found for osascript: none
  ```
- In-command AppleScript probes confirm `System Events` sometimes refuses UI queries (“No user interaction allowed”), which blocks enumeration of AppleScript dialog buttons in non-interactive contexts.

## Fixes Attempted (Chronological)
1. **Allowed App Expansion:** Added helper processes (`osascript`, `Script Editor`, `System Events`) to the whitelist.
2. **Tray Icon + Active State Reset:** Installed a fallback tray icon and forced `enabled` to `true` on start when permissions exist.
3. **Logging & Diagnostics:** Introduced detailed logging to trace every detection cycle.
4. **Window/Sheet Search:** Updated button discovery to traverse all windows and sheets, logging raw AppleScript results.
5. **Pattern-Based Button Searches:** Iterated through priority/approval patterns to find matches despite missing enumerations.
6. **Direct Click Fallback:** Attempted direct AppleScript clicks on matching button titles when enumeration still returns empty.
7. **Automated QA Scripts:** Repeated local `AccessibilityMonitor.checkForApprovalDialogs()` runs with spawned dialogs; some runs succeed in sandbox test code, but live app still misses the dialog on user machine due to empty enumerations.

## Root Cause (Suspected)
macOS occasionally denies `System Events` access to AppleScript-helper (“osascript”) UI elements when the script is launched headless from Terminal without an active run loop, returning empty button sets or “No user interaction allowed.” The monitor cannot click buttons it cannot see, so dialog remains.

## Next Steps
1. Investigate using `AXUIElementCopyAttributeValue` via a small native helper to avoid AppleScript restrictions.
2. Experiment with launching `osascript` dialogs using `with icon 1` or explicit `activate` to verify if visibility improves.
3. Consider adding a temporary AppleScript poll that explicitly sends `click button "Approve"` to `System Events` each cycle, bypassing enumeration entirely.
4. Re-run Quickstart test after implementing whichever approach successfully accesses the UI tree consistently.

## Notes for Future Work
- Debug log file grows quickly; rotate or truncate periodically.
- Ensure user understands noise in `npm start` terminal is expected while debugging.
- Revisit OCR monitor once accessibility path is stable; current focus is Accessibility API reliability.
