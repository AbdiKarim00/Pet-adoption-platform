#!/usr/bin/env python3
"""
Batch update console statements to use logger
Run from frontend directory: python3 scripts/batch-update-console.py
"""

import os
import re
from pathlib import Path

# Files to update
FILES_TO_UPDATE = [
    'src/app/auth/login/page.tsx',
    'src/app/auth/register/page.tsx',
    'src/app/auth/forgot-password/page.tsx',
    'src/app/auth/reset-password/page.tsx',
    'src/app/dashboard/page.tsx',
    'src/app/applications/page.tsx',
    'src/app/applications/[id]/page.tsx',
    'src/app/applications/create/page.tsx',
    'src/app/applications/manage/page.tsx',
    'src/app/applications/review/[id]/page.tsx',
    'src/app/pets/page.tsx',
    'src/app/pets/[id]/page.tsx',
    'src/app/pets/[id]/health/page.tsx',
    'src/app/organizations/page.tsx',
    'src/app/organization/create/page.tsx',
    'src/app/organization/profile/page.tsx',
    'src/app/foster/profile/[id]/page.tsx',
]

def add_logger_import(content):
    """Add logger import if not present"""
    if 'from \'@/lib/logger\'' in content or 'from "@/lib/logger"' in content:
        return content
    
    # Find the last import statement
    import_pattern = r'^import .+ from .+;$'
    lines = content.split('\n')
    last_import_idx = -1
    
    for i, line in enumerate(lines):
        if re.match(import_pattern, line.strip()):
            last_import_idx = i
    
    if last_import_idx >= 0:
        lines.insert(last_import_idx + 1, "import { logger } from '@/lib/logger';")
        return '\n'.join(lines)
    
    return content

def replace_console_error(content):
    """Replace console.error with logger.error"""
    # Pattern: console.error('message', error)
    pattern1 = r"console\.error\('([^']+)'(?:,\s*(\w+))?\);"
    replacement1 = r"logger.error('\1', \2 as Error);" if r'\2' else r"logger.error('\1');"
    
    # Pattern: console.error("message", error)
    pattern2 = r'console\.error\("([^"]+)"(?:,\s*(\w+))?\);'
    replacement2 = r'logger.error("\1", \2 as Error);' if r'\2' else r'logger.error("\1");'
    
    # Pattern: console.error(`message`, error)
    pattern3 = r'console\.error\(`([^`]+)`(?:,\s*(\w+))?\);'
    replacement3 = r'logger.error(`\1`, \2 as Error);' if r'\2' else r'logger.error(`\1`);'
    
    content = re.sub(pattern1, replacement1, content)
    content = re.sub(pattern2, replacement2, content)
    content = re.sub(pattern3, replacement3, content)
    
    return content

def update_file(filepath):
    """Update a single file"""
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
        
        original_content = content
        
        # Add logger import
        content = add_logger_import(content)
        
        # Replace console statements
        content = replace_console_error(content)
        
        if content != original_content:
            with open(filepath, 'w', encoding='utf-8') as f:
                f.write(content)
            print(f"✅ Updated: {filepath}")
            return True
        else:
            print(f"⏭️  Skipped (no changes): {filepath}")
            return False
    except Exception as e:
        print(f"❌ Error updating {filepath}: {e}")
        return False

def main():
    print("🚀 Starting batch console statement update...\n")
    
    updated_count = 0
    skipped_count = 0
    error_count = 0
    
    for filepath in FILES_TO_UPDATE:
        if os.path.exists(filepath):
            if update_file(filepath):
                updated_count += 1
            else:
                skipped_count += 1
        else:
            print(f"⚠️  File not found: {filepath}")
            error_count += 1
    
    print(f"\n📊 Summary:")
    print(f"   Updated: {updated_count}")
    print(f"   Skipped: {skipped_count}")
    print(f"   Errors: {error_count}")
    print(f"\n✨ Done!")

if __name__ == '__main__':
    main()
