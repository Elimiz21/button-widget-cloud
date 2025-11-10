const { exec } = require('child_process');
const util = require('util');
const execPromise = util.promisify(exec);
const fs = require('fs').promises;
const path = require('path');
const os = require('os');

class OCRMonitor {
  constructor(settings, onApprovalDetected) {
    this.settings = settings;
    this.onApprovalDetected = onApprovalDetected;
    this.isMonitoring = false;
    this.monitoringInterval = null;
    this.tempDir = path.join(os.tmpdir(), 'auto-approver');
  }

  async start() {
    if (this.isMonitoring) return;
    this.isMonitoring = true;

    // Create temp directory for screenshots
    try {
      await fs.mkdir(this.tempDir, { recursive: true });
    } catch (error) {
      console.error('Error creating temp directory:', error);
    }

    console.log('Starting OCR Monitor...');

    // Poll for dialogs every 1 second (less frequent than accessibility API)
    this.monitoringInterval = setInterval(async () => {
      if (this.settings.enabled) {
        await this.checkForApprovalDialogsOCR();
      }
    }, 1000);
  }

  stop() {
    if (!this.isMonitoring) return;
    this.isMonitoring = false;

    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = null;
    }

    console.log('Stopped OCR Monitor');
  }

  async checkForApprovalDialogsOCR() {
    try {
      // Capture screen region (center area where dialogs typically appear)
      const screenshot = await this.captureDialogRegion();

      if (!screenshot) return;

      // Perform OCR on the screenshot
      const text = await this.performOCR(screenshot);

      if (!text) return;

      // Check if text contains approval patterns
      const approvalMatch = this.findApprovalInText(text);

      if (approvalMatch && !this.isBlacklisted(text)) {
        // Find button coordinates and click
        const clicked = await this.clickApprovalButton(approvalMatch);

        if (clicked) {
          this.onApprovalDetected({
            app: 'Browser (OCR)',
            button: approvalMatch,
            action: 'clicked-ocr',
            timestamp: new Date().toISOString()
          });
        }
      }
    } catch (error) {
      console.error('Error in OCR monitoring:', error);
    }
  }

  async captureDialogRegion() {
    try {
      // Get screen dimensions
      const { stdout: dimensions } = await execPromise(
        `system_profiler SPDisplaysDataType | grep Resolution`
      );

      // Parse dimensions (rough approach)
      const match = dimensions.match(/(\d+)\s*x\s*(\d+)/);
      if (!match) return null;

      const width = parseInt(match[1]);
      const height = parseInt(match[2]);

      // Capture center region where dialogs appear (40% of screen)
      const x = Math.floor(width * 0.3);
      const y = Math.floor(height * 0.3);
      const w = Math.floor(width * 0.4);
      const h = Math.floor(height * 0.4);

      const screenshotPath = path.join(this.tempDir, `screenshot-${Date.now()}.png`);

      // Use screencapture to capture the region
      await execPromise(
        `screencapture -R${x},${y},${w},${h} -x "${screenshotPath}"`
      );

      return screenshotPath;
    } catch (error) {
      console.error('Error capturing screen:', error);
      return null;
    }
  }

  async performOCR(imagePath) {
    try {
      // Use Apple's Vision framework via Swift for OCR
      const swiftScript = `
import Vision
import AppKit

let url = URL(fileURLWithPath: "${imagePath}")
guard let image = NSImage(contentsOf: url),
      let tiffData = image.tiffRepresentation,
      let bitmap = NSBitmapImageRep(data: tiffData),
      let cgImage = bitmap.cgImage else {
    print("")
    exit(1)
}

let request = VNRecognizeTextRequest()
request.recognitionLevel = .accurate
request.usesLanguageCorrection = true

let handler = VNImageRequestHandler(cgImage: cgImage, options: [:])
try handler.perform([request])

guard let observations = request.results else {
    print("")
    exit(0)
}

let text = observations.compactMap { observation in
    observation.topCandidates(1).first?.string
}.joined(separator: "\\n")

print(text)
`;

      const swiftPath = path.join(this.tempDir, 'ocr.swift');
      await fs.writeFile(swiftPath, swiftScript);

      const { stdout } = await execPromise(
        `swift "${swiftPath}"`,
        { timeout: 5000 }
      );

      // Clean up
      await fs.unlink(imagePath).catch(() => {});
      await fs.unlink(swiftPath).catch(() => {});

      return stdout.trim();
    } catch (error) {
      console.error('Error performing OCR:', error);
      return null;
    }
  }

  findApprovalInText(text) {
    const lowerText = text.toLowerCase();

    // Check priority patterns first
    for (const pattern of this.settings.priorityPatterns) {
      if (lowerText.includes(pattern.toLowerCase())) {
        return pattern;
      }
    }

    // Check regular approval patterns
    for (const pattern of this.settings.approvalPatterns) {
      if (lowerText.includes(pattern.toLowerCase())) {
        return pattern;
      }
    }

    return null;
  }

  isBlacklisted(text) {
    const lowerText = text.toLowerCase();
    return this.settings.blacklistPatterns.some(pattern =>
      lowerText.includes(pattern.toLowerCase())
    );
  }

  async clickApprovalButton(approvalText) {
    try {
      // Use AppleScript to click the button with the detected text
      // This works across applications including browsers
      const script = `
        tell application "System Events"
          set frontApp to first application process whose frontmost is true
          tell frontApp
            try
              set theButton to first button of window 1 whose title contains "${approvalText}"
              click theButton
              return true
            on error
              -- Try alternative: button whose description contains text
              try
                set theButton to first button of window 1 whose description contains "${approvalText}"
                click theButton
                return true
              on error
                return false
              end try
            end try
          end tell
        end tell
      `;

      const { stdout } = await execPromise(`osascript -e '${script}'`);
      return stdout.trim() === 'true';
    } catch (error) {
      console.error('Error clicking button via OCR:', error);
      return false;
    }
  }
}

module.exports = OCRMonitor;
