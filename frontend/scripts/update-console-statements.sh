#!/bin/bash

# Script to help identify files that still need console statement updates
# Run from frontend directory: bash scripts/update-console-statements.sh

echo "🔍 Scanning for console statements in frontend/src..."
echo ""

# Find all console.log statements
echo "📝 console.log statements:"
grep -r "console\.log" src/ --include="*.ts" --include="*.tsx" | wc -l
echo ""

# Find all console.error statements
echo "❌ console.error statements:"
grep -r "console\.error" src/ --include="*.ts" --include="*.tsx" | wc -l
echo ""

# Find all console.warn statements
echo "⚠️  console.warn statements:"
grep -r "console\.warn" src/ --include="*.ts" --include="*.tsx" | wc -l
echo ""

# Find all console.debug statements
echo "🐛 console.debug statements:"
grep -r "console\.debug" src/ --include="*.ts" --include="*.tsx" | wc -l
echo ""

echo "📊 Total console statements:"
grep -r "console\." src/ --include="*.ts" --include="*.tsx" | wc -l
echo ""

echo "📁 Files with console statements:"
grep -r "console\." src/ --include="*.ts" --include="*.tsx" -l | sort
echo ""

echo "✅ Files already updated (using logger):"
grep -r "import.*logger" src/ --include="*.ts" --include="*.tsx" -l | sort
echo ""

echo "Done! Update remaining files to use logger instead of console."
