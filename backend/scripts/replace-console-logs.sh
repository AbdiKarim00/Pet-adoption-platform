#!/bin/bash

# Script to find all remaining console.log and console.error statements
# This helps track progress of Phase 1 implementation

echo "=== Searching for console statements in backend/src ==="
echo ""

echo "Files with console.log:"
grep -r "console\.log" backend/src --exclude-dir=__tests__ --exclude-dir=node_modules -l | wc -l

echo ""
echo "Files with console.error:"
grep -r "console\.error" backend/src --exclude-dir=__tests__ --exclude-dir=node_modules -l | wc -l

echo ""
echo "Total console statements:"
grep -r "console\." backend/src --exclude-dir=__tests__ --exclude-dir=node_modules | wc -l

echo ""
echo "=== Breakdown by file ==="
grep -r "console\." backend/src --exclude-dir=__tests__ --exclude-dir=node_modules -c | grep -v ":0$"
