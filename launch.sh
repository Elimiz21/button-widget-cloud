#!/bin/bash

# Launch script for Auto-Approver Widget
# This provides a friendly way to start the app with helpful messages

clear

cat << "EOF"
╔════════════════════════════════════════════════════╗
║                                                    ║
║         🚀 Auto-Approver Widget Launcher 🚀       ║
║                                                    ║
║     Automatic approval for AI coding assistants    ║
║                                                    ║
╚════════════════════════════════════════════════════╝
EOF

echo ""
echo "Checking system..."
echo ""

# Quick verification
if [ ! -d "node_modules" ]; then
    echo "❌ Dependencies not installed!"
    echo "Run: npm install"
    exit 1
fi

if [ ! -f "main.js" ]; then
    echo "❌ Main file not found!"
    echo "Are you in the correct directory?"
    exit 1
fi

echo "✓ All checks passed"
echo ""

# Show quick tips
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Quick Tips:"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "  📍 Look for the widget in the top-right corner"
echo "  🔔 Grant Accessibility permission when prompted"
echo "  ⚙️  Right-click tray icon for Settings"
echo "  ⏸️  Click Pause to temporarily disable"
echo "  📋 View Activity Log for audit trail"
echo ""
echo "Test with:"
echo "  osascript -e 'display dialog \"Test\" buttons {\"Cancel\", \"Approve\"} default button \"Approve\"'"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Ask to continue
echo "Ready to launch Auto-Approver?"
echo "(Press Enter to continue, Ctrl+C to cancel)"
read

echo ""
echo "🚀 Launching..."
echo ""

# Launch with npm start
npm start
