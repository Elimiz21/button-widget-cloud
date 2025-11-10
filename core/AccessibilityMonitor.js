const { exec } = require('child_process');
const util = require('util');
const execPromise = util.promisify(exec);
const fs = require('fs');
const path = require('path');
const os = require('os');

const logPath = path.join(os.homedir(), 'Library', 'Logs', 'auto-approver.log');

function debugLog(...parts) {
  const message = `[${new Date().toISOString()}] ${parts.join(' ')}\n`;
  try {
    fs.appendFileSync(logPath, message);
  } catch (error) {
    console.error('Failed to append debug log:', error.message);
  }
  console.log(...parts);
}

class AccessibilityMonitor {
  constructor(settings, onApprovalDetected) {
    this.settings = settings;
    this.onApprovalDetected = onApprovalDetected;
    this.isMonitoring = false;
    this.monitoringInterval = null;
    this.lastCheckedElements = new Set();
  }

  async start() {
    if (this.isMonitoring) return;
    this.isMonitoring = true;

    debugLog('[AccessibilityMonitor] Starting');

    // Poll for UI changes every 500ms
    this.monitoringInterval = setInterval(async () => {
      if (this.settings.enabled) {
        await this.checkForApprovalDialogs();
      }
    }, 500);
  }

  stop() {
    if (!this.isMonitoring) return;
    this.isMonitoring = false;

    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = null;
    }

    debugLog('[AccessibilityMonitor] Stopped');
  }

  async checkForApprovalDialogs() {
    try {
      // Get frontmost application
      const frontApp = await this.getFrontmostApp();
      const candidateApps = new Set();

      if (frontApp) {
        candidateApps.add(frontApp);
      }
      candidateApps.add('System Events');
      candidateApps.add('osascript');

      debugLog('[AccessibilityMonitor] Candidate apps:', Array.from(candidateApps).join(', '));

      for (const appName of candidateApps) {
        debugLog('[AccessibilityMonitor] Checking app:', appName);
        if (!appName || !this.isAllowedApp(appName)) {
          debugLog('[AccessibilityMonitor] Skipping app (not allowed):', appName);
          continue;
        }

        const buttons = await this.findApprovalButtons(appName);
        debugLog('[AccessibilityMonitor] Buttons found for', appName + ':', buttons.map(b => b.title).join(', ') || 'none');

        if (buttons.length === 0 && appName.toLowerCase().includes('osascript')) {
          const directClick = await this.tryDirectApprovalClick(appName);
          if (directClick) {
            debugLog('[AccessibilityMonitor] Direct click matched for', appName, 'button', `"${directClick}"`);
            this.onApprovalDetected({
              app: appName,
              button: directClick,
              action: 'clicked',
              timestamp: new Date().toISOString()
            });
            return;
          }
        }

        if (buttons.length > 0) {
          const bestButton = this.selectBestButton(buttons);
          debugLog('[AccessibilityMonitor] Best button for', appName + ':', bestButton?.title || 'none');

          if (bestButton && !this.isBlacklisted(bestButton.title)) {
            await this.clickButton(bestButton, appName);

            this.onApprovalDetected({
              app: appName,
              button: bestButton.title,
              action: 'clicked',
              timestamp: new Date().toISOString()
            });

            debugLog('[AccessibilityMonitor] Click succeeded for', appName, 'button', `"${bestButton.title}"`);
            return;
          }
        }
      }
    } catch (error) {
      console.error('Error checking for approval dialogs:', error);
      debugLog('[AccessibilityMonitor] Error checking dialogs:', error.message);
    }
  }

  async getFrontmostApp() {
    try {
      const script = `
        tell application "System Events"
          set frontApp to name of first application process whose frontmost is true
          return frontApp
        end tell
      `;

      const { stdout } = await execPromise(`osascript -e '${script}'`);
      return stdout.trim();
    } catch (error) {
      console.error('Error getting frontmost app:', error);
      debugLog('[AccessibilityMonitor] Error getting frontmost app:', error.message);
      return null;
    }
  }

  async findApprovalButtons(appName) {
    try {
      const patterns = [
        ...new Set([
          ...(this.settings.priorityPatterns || []),
          ...(this.settings.approvalPatterns || [])
        ])
      ];

      const buttons = [];
      const seenTitles = new Set();

      for (const pattern of patterns) {
        const title = await this.findButtonTitle(appName, pattern);
        if (title && !seenTitles.has(title.toLowerCase())) {
          seenTitles.add(title.toLowerCase());
          buttons.push({ title });
        }
      }

      debugLog('[AccessibilityMonitor] Pattern search results for', appName + ':', buttons.map(b => b.title).join(', ') || '<none>');

      return buttons.filter(button => this.matchesApprovalPattern(button.title));
    } catch (error) {
      console.error('Error finding buttons:', error);
      debugLog('[AccessibilityMonitor] Error finding buttons in', appName + ':', error.message);
      return [];
    }
  }

  async findButtonTitle(appName, pattern) {
    try {
      const escapedPattern = pattern.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
      const script = `
        on findButton(appName, buttonPattern)
          tell application "System Events"
            tell process appName
              try
                set allWindows to windows
                repeat with theWindow in allWindows
                  try
                    set matchButton to first button of theWindow whose title contains buttonPattern
                    return title of matchButton
                  end try
                  try
                    set sheetList to sheets of theWindow
                    repeat with theSheet in sheetList
                      try
                        set matchButton to first button of theSheet whose title contains buttonPattern
                        return title of matchButton
                      end try
                    end repeat
                  end try
                end repeat
              end try
              try
                set matchButton to first button whose title contains buttonPattern
                return title of matchButton
              end try
            end tell
          end tell
          return ""
        end findButton

        set foundTitle to findButton("${appName}", "${escapedPattern}")
        return foundTitle
      `;

      const { stdout } = await execPromise(`osascript -e '${script}'`);
      const title = stdout.trim();
      if (title) {
        debugLog('[AccessibilityMonitor] Found button match for pattern', `"${pattern}"`, 'in', appName, '->', `"${title}"`);
      }
      return title || null;
    } catch (error) {
      debugLog('[AccessibilityMonitor] Error matching pattern', `"${pattern}"`, 'in', appName + ':', error.message);
      return null;
    }
  }

  matchesApprovalPattern(text) {
    const lowerText = text.toLowerCase();
    return this.settings.approvalPatterns.some(pattern =>
      lowerText.includes(pattern.toLowerCase())
    );
  }

  isBlacklisted(text) {
    const lowerText = text.toLowerCase();
    return this.settings.blacklistPatterns.some(pattern =>
      lowerText.includes(pattern.toLowerCase())
    );
  }

  selectBestButton(buttons) {
    // First check priority patterns (highest priority options)
    // These may or may not match standard approval patterns
    for (const priorityPattern of this.settings.priorityPatterns) {
      const match = buttons.find(button =>
        button.title.toLowerCase().includes(priorityPattern.toLowerCase())
      );
      if (match) return match;
    }

    // If no priority match, filter to only approval buttons
    const approvalButtons = buttons.filter(button =>
      this.matchesApprovalPattern(button.title)
    );

    if (approvalButtons.length === 0) {
      return null; // No approval buttons found
    }

    // Return first approval button
    return approvalButtons[0];
  }

  async clickButton(button, appNameOverride = null) {
    try {
      const targetApp = appNameOverride || (await this.getFrontmostApp());

      const script = `
        tell application "System Events"
          tell process "${targetApp}"
            repeat with theWindow in windows
              try
                set matchingButton to first button of theWindow whose title is "${button.title}"
                click matchingButton
                return "clicked-window"
              end try
              try
                set sheetButtons to buttons of sheets of theWindow
                repeat with sheetGroup in sheetButtons
                  repeat with sheetButton in sheetGroup
                    if title of sheetButton is "${button.title}" then
                      click sheetButton
                      return "clicked-sheet"
                    end if
                  end repeat
                end repeat
              end try
            end repeat

            -- Try generic prompt windows (dialogs without standard window entry)
            try
              set matchingButton to first button whose title is "${button.title}"
              click matchingButton
              return "clicked-generic"
            end try

            return "not-found"
          end tell
        end tell
      `;

      const { stdout } = await execPromise(`osascript -e '${script}'`);
      debugLog('[AccessibilityMonitor] Click attempt result for', targetApp + ':', stdout.trim());
      if (stdout.trim() === 'not-found') {
        throw new Error('Button not found for click');
      }
    } catch (error) {
      console.error('Error clicking button:', error);
      debugLog('[AccessibilityMonitor] Error clicking button', `"${button.title}"`, 'in', appNameOverride || 'front app', ':', error.message);
      throw error;
    }
  }

  isAllowedApp(appName) {
    if (!this.settings.allowedApps || this.settings.allowedApps.length === 0) {
      return true; // If no whitelist, allow all
    }
    return this.settings.allowedApps.some(allowed =>
      appName.toLowerCase().includes(allowed.toLowerCase())
    );
  }

  async tryDirectApprovalClick(appName) {
    const patterns = [
      ...new Set([
        ...(this.settings.priorityPatterns || []),
        ...(this.settings.approvalPatterns || [])
      ])
    ];

    try {
      const patternList = patterns
        .map(p => `"${p.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`)
        .join(', ');

      const script = `
        tell application "System Events"
          tell process "${appName}"
            set patternList to {${patternList}}
            repeat with buttonPattern in patternList
              try
                set allWindows to windows
                repeat with theWindow in allWindows
                  try
                    set matchedButton to first button of theWindow whose title contains buttonPattern
                    click matchedButton
                    return buttonPattern
                  end try
                  try
                    set sheetList to sheets of theWindow
                    repeat with theSheet in sheetList
                      try
                        set matchedButton to first button of theSheet whose title contains buttonPattern
                        click matchedButton
                        return buttonPattern
                      end try
                    end repeat
                  end try
                end repeat
              end try
              try
                set matchedButton to first button whose title contains buttonPattern
                click matchedButton
                return buttonPattern
              end try
            end repeat
          end tell
        end tell
        return ""
      `;

      const { stdout } = await execPromise(`osascript -e '${script}'`);
      const clicked = stdout.trim();
      if (clicked) {
        debugLog('[AccessibilityMonitor] tryDirectApprovalClick succeeded with pattern', clicked);
        return clicked;
      }
    } catch (error) {
      debugLog('[AccessibilityMonitor] tryDirectApprovalClick error:', error.message);
    }

    return null;
  }
}

module.exports = AccessibilityMonitor;
