#!/bin/bash

# Build verification script
# Run this to verify the project is ready to launch

echo "================================================"
echo "  Auto-Approver Widget - Build Verification"
echo "================================================"
echo ""

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

ERRORS=0
WARNINGS=0

# Check Node.js
echo "Checking Node.js..."
if command -v node &> /dev/null; then
    NODE_VERSION=$(node -v)
    echo -e "${GREEN}✓${NC} Node.js found: $NODE_VERSION"
else
    echo -e "${RED}✗${NC} Node.js not found"
    ERRORS=$((ERRORS+1))
fi

# Check npm
echo "Checking npm..."
if command -v npm &> /dev/null; then
    NPM_VERSION=$(npm -v)
    echo -e "${GREEN}✓${NC} npm found: $NPM_VERSION"
else
    echo -e "${RED}✗${NC} npm not found"
    ERRORS=$((ERRORS+1))
fi

# Check node_modules
echo "Checking dependencies..."
if [ -d "node_modules" ]; then
    echo -e "${GREEN}✓${NC} node_modules directory exists"
else
    echo -e "${RED}✗${NC} node_modules not found - run 'npm install'"
    ERRORS=$((ERRORS+1))
fi

# Check Electron
if [ -d "node_modules/electron" ]; then
    echo -e "${GREEN}✓${NC} Electron installed"
else
    echo -e "${RED}✗${NC} Electron not found"
    ERRORS=$((ERRORS+1))
fi

# Check project structure
echo ""
echo "Checking project structure..."

REQUIRED_FILES=(
    "main.js"
    "preload.js"
    "package.json"
    "core/AccessibilityMonitor.js"
    "core/OCRMonitor.js"
    "core/MonitoringCoordinator.js"
    "renderer/widget.html"
    "renderer/widget.js"
    "renderer/settings.html"
    "renderer/settings.js"
    "renderer/activity-log.html"
    "renderer/activity-log.js"
)

for file in "${REQUIRED_FILES[@]}"; do
    if [ -f "$file" ]; then
        echo -e "${GREEN}✓${NC} $file"
    else
        echo -e "${RED}✗${NC} $file - MISSING"
        ERRORS=$((ERRORS+1))
    fi
done

# Check documentation
echo ""
echo "Checking documentation..."

DOCS=(
    "README.md"
    "QUICKSTART.md"
    "SETUP.md"
    "TESTING.md"
    "PROJECT_SUMMARY.md"
    "NEXT_STEPS.md"
)

for doc in "${DOCS[@]}"; do
    if [ -f "$doc" ]; then
        echo -e "${GREEN}✓${NC} $doc"
    else
        echo -e "${YELLOW}⚠${NC} $doc - Missing (optional)"
        WARNINGS=$((WARNINGS+1))
    fi
done

# Check for tray icon
echo ""
echo "Checking assets..."
if [ -f "assets/tray-icon.png" ]; then
    echo -e "${GREEN}✓${NC} Tray icon found"
else
    echo -e "${YELLOW}⚠${NC} Tray icon not found (app will use placeholder)"
    echo "  See assets/ICON_INSTRUCTIONS.md to add an icon"
    WARNINGS=$((WARNINGS+1))
fi

# Test module imports
echo ""
echo "Testing module imports..."
node test-structure.js | grep -E "^✓|^✗" | while read line; do
    if [[ $line == *"✓"* ]]; then
        echo -e "${GREEN}$line${NC}"
    else
        echo -e "${RED}$line${NC}"
    fi
done

# Summary
echo ""
echo "================================================"
echo "  Verification Summary"
echo "================================================"

if [ $ERRORS -eq 0 ] && [ $WARNINGS -eq 0 ]; then
    echo -e "${GREEN}✓ All checks passed!${NC}"
    echo ""
    echo "You're ready to launch:"
    echo "  npm start"
elif [ $ERRORS -eq 0 ]; then
    echo -e "${YELLOW}⚠ $WARNINGS warnings${NC}"
    echo ""
    echo "App is functional but has optional items missing."
    echo "You can still launch with: npm start"
else
    echo -e "${RED}✗ $ERRORS errors, $WARNINGS warnings${NC}"
    echo ""
    echo "Please fix errors before launching."
    if [ ! -d "node_modules" ]; then
        echo "Run: npm install"
    fi
fi

echo ""
