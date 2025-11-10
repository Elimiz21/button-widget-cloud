#!/bin/bash

# Simple script to create a basic tray icon using macOS built-in tools
# This creates a temporary icon until you design a proper one

echo "Creating temporary tray icon..."

# Create a simple 32x32 PNG using ImageMagick or built-in tools
# For now, we'll just note that the icon should be placed here

cat > assets/ICON_INSTRUCTIONS.md << 'EOF'
# Tray Icon Instructions

The app needs a tray icon at: `assets/tray-icon.png`

## Requirements
- Size: 16x16 or 32x32 pixels (or template with @2x variant)
- Format: PNG with transparency
- Style: Monochrome recommended for menu bar
- Template: Name with "Template" suffix for automatic dark mode support

## Quick Creation Options

### Option 1: Using SF Symbols (Recommended)
1. Open "SF Symbols" app (free from Apple)
2. Find a suitable icon (e.g., "checkmark.circle", "play.circle")
3. Export as PNG at 32x32

### Option 2: Using Preview
1. Create a new image in Preview (File → New from Clipboard)
2. Set size to 32x32 pixels
3. Draw a simple icon
4. Export as PNG

### Option 3: Use Figma/Sketch
1. Design 32x32 icon
2. Export as PNG with transparency

### Option 4: Download Free Icon
- https://www.flaticon.com
- https://icons8.com
- https://heroicons.com

## Naming Convention

For automatic dark mode support:
- Light mode: `tray-iconTemplate.png`
- Dark mode: `tray-iconTemplate@2x.png`

Or just use: `tray-icon.png` (works for both)

## Example Icon Ideas
- Checkmark in circle
- Lightning bolt (speed/automation)
- Robot face (AI assistant)
- Play button (automation)
- Shield (safety/approval)

## Current Status
The app works without an icon (shows blank placeholder).
Add your icon here to complete the UI.

EOF

echo "✓ Created instructions at assets/ICON_INSTRUCTIONS.md"
echo ""
echo "The app will work without an icon, but you should add one for better UX."
echo "See assets/ICON_INSTRUCTIONS.md for details."
