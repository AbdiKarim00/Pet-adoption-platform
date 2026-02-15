# UI Design Quick Reference

## Design System
- **Theme**: Modern Java Swing UX/UI
- **Style**: Clean, professional, desktop-application aesthetic

## Key Visual Elements

### Verified Status Badge
```
Icon: Blue Paw SVG
Color: #0066CC (Blue)
Usage: Next to verified organizations everywhere
```

### Authentication
```
Method: Auth.js (NextAuth.js)
Providers:
  - Email/Password (primary)
  - Google OAuth
  - Facebook OAuth
  - Twitter/X OAuth
  - GitHub OAuth (optional)
```

## Color Palette
```
Primary:    #0066CC (Blue - verified badges, CTAs)
Secondary:  #6C757D (Gray)
Success:    #28A745 (Green)
Warning:    #FFC107 (Amber)
Danger:     #DC3545 (Red)
Background: #F5F5F5 (Light gray)
Surface:    #FFFFFF (White)
Text:       #212529 (Dark gray)
```

## Components to Build

### Core UI Components
1. **VerifiedBadge** - Blue paw SVG with tooltip
2. **SocialLoginButtons** - OAuth provider buttons
3. **AuthProvider** - Auth.js configuration wrapper

### Where to Show Verified Badge
- Organization name in listings
- Organization profile pages
- Search results
- Pet listing cards (for the organization)
- Application review screens

## Technical Stack
- **Frontend**: Next.js + TypeScript + Auth.js
- **Authentication**: Auth.js (NextAuth.js) v4+
- **Icons**: react-icons or custom SVG components
- **Styling**: Tailwind CSS (configured for Java Swing theme)

## Files Updated
- `.kiro/specs/pawsconnect-kenya/DESIGN_NOTES.md` - Detailed design notes
- `.kiro/specs/pawsconnect-kenya/design.md` - Updated design document
- `.kiro/specs/pawsconnect-kenya/tasks.md` - Updated implementation tasks

---
**Note**: This is a quick reference. See DESIGN_NOTES.md in the spec folder for complete details.
