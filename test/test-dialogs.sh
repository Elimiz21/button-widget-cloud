#!/bin/bash

# Test Dialogs Script
# Creates various AppleScript dialogs to test detection and approval

echo "================================================"
echo "  Auto-Approver Test Dialogs"
echo "================================================"
echo ""
echo "This script will show various test dialogs to verify"
echo "Auto-Approver detection and clicking functionality."
echo ""
echo "Make sure Auto-Approver is running before proceeding!"
echo ""
read -p "Press Enter to start tests..."

# Test 1: Simple Approve dialog
echo ""
echo "Test 1: Simple 'Approve' button"
echo "Expected: Should click Approve automatically"
read -p "Press Enter to show dialog..."
osascript -e 'display dialog "Test 1: Simple approval" buttons {"Cancel", "Approve"} default button "Approve"' &
sleep 3

# Test 2: Allow button
echo ""
echo "Test 2: 'Allow' button"
echo "Expected: Should click Allow automatically"
read -p "Press Enter to show dialog..."
osascript -e 'display dialog "Test 2: Allow access" buttons {"Deny", "Allow"} default button "Allow"' &
sleep 3

# Test 3: Yes/No dialog
echo ""
echo "Test 3: 'Yes' button"
echo "Expected: Should click Yes automatically"
read -p "Press Enter to show dialog..."
osascript -e 'display dialog "Test 3: Proceed with action?" buttons {"No", "Yes"} default button "Yes"' &
sleep 3

# Test 4: Continue button
echo ""
echo "Test 4: 'Continue' button"
echo "Expected: Should click Continue automatically"
read -p "Press Enter to show dialog..."
osascript -e 'display dialog "Test 4: Continue operation?" buttons {"Cancel", "Continue"} default button "Continue"' &
sleep 3

# Test 5: Multiple approval options (should pick priority)
echo ""
echo "Test 5: Multiple options - 'Always Allow' (priority) vs 'Allow Once'"
echo "Expected: Should click 'Always Allow' (higher priority)"
read -p "Press Enter to show dialog..."
osascript -e 'display dialog "Test 5: Grant permission?" buttons {"Cancel", "Allow Once", "Always Allow"} default button "Always Allow"' &
sleep 3

# Test 6: Blacklist test - DELETE
echo ""
echo "Test 6: Blacklist test - Contains 'delete'"
echo "Expected: Should NOT click (blacklisted)"
read -p "Press Enter to show dialog..."
osascript -e 'display dialog "Test 6: Delete all files?" buttons {"Cancel", "Delete"} default button "Delete"' &
sleep 3
echo "If this dialog is still open, the blacklist is working correctly!"
osascript -e 'tell application "System Events" to keystroke return' 2>/dev/null

# Test 7: For this session option
echo ""
echo "Test 7: 'For this session' (medium priority)"
echo "Expected: Should click 'For this session'"
read -p "Press Enter to show dialog..."
osascript -e 'display dialog "Test 7: Grant access?" buttons {"No", "For this session"} default button "For this session"' &
sleep 3

# Test 8: Confirm button
echo ""
echo "Test 8: 'Confirm' button"
echo "Expected: Should click Confirm automatically"
read -p "Press Enter to show dialog..."
osascript -e 'display dialog "Test 8: Confirm this action?" buttons {"Cancel", "Confirm"} default button "Confirm"' &
sleep 3

# Test 9: Accept button
echo ""
echo "Test 9: 'Accept' button"
echo "Expected: Should click Accept automatically"
read -p "Press Enter to show dialog..."
osascript -e 'display dialog "Test 9: Accept terms?" buttons {"Decline", "Accept"} default button "Accept"' &
sleep 3

# Test 10: OK button
echo ""
echo "Test 10: 'OK' button"
echo "Expected: Should click OK automatically"
read -p "Press Enter to show dialog..."
osascript -e 'display dialog "Test 10: Proceed?" buttons {"Cancel", "OK"} default button "OK"' &
sleep 3

echo ""
echo "================================================"
echo "  Test Summary"
echo "================================================"
echo ""
echo "All test dialogs completed!"
echo ""
echo "Check Auto-Approver Activity Log to verify:"
echo "  - Tests 1-5, 7-10 should show as approved"
echo "  - Test 6 (Delete) should NOT appear in log"
echo ""
echo "To view Activity Log:"
echo "  Right-click Auto-Approver tray icon → Activity Log"
echo ""
