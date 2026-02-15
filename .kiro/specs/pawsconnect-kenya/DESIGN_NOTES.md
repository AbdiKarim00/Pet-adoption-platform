# Design Notes: PawsConnect Kenya

## UI/UX Design System

### Theme
- **Design System**: Modern Java Swing UX/UI theme
- Clean, professional interface with familiar desktop application aesthetics
- Focus on usability and accessibility

### Visual Indicators

#### Verified Status Badge
- **Icon**: Blue paw SVG
- **Usage**: Display next to verified shelters and rescuers
- **Purpose**: Quick visual indicator of verified organization status
- **Color**: Blue (#0066CC or similar)
- **Placement**: 
  - Next to organization name in listings
  - On organization profile pages
  - In search results

## Authentication

### Login Options
- **Primary**: Email/Password authentication
- **Social Authentication**: Using Auth.js (NextAuth.js)
  - Google OAuth
  - Facebook OAuth
  - Twitter/X OAuth
  - GitHub OAuth (optional, for developer community)

### Auth.js Integration
- Implement Auth.js for unified authentication flow
- Support both credential-based and OAuth providers
- Maintain JWT token compatibility with existing backend
- Store OAuth provider information in user profile

## Implementation Notes

### Frontend Components to Create
1. **VerifiedBadge Component**
   - Blue paw SVG icon
   - Tooltip showing "Verified Organization"
   - Reusable across all pages

2. **SocialLoginButtons Component**
   - Individual buttons for each OAuth provider
   - Consistent styling with Java Swing theme
   - Loading states and error handling

3. **AuthProvider Setup**
   - Configure Auth.js with multiple providers
   - Handle OAuth callbacks
   - Sync with backend JWT system

### Backend Updates Needed
1. Add OAuth provider fields to User model
2. Create OAuth callback endpoints
3. Link OAuth accounts to existing users
4. Support account linking (same email, different providers)

## Color Palette (Java Swing Inspired)

- **Primary**: #0066CC (Blue - for verified badges, primary actions)
- **Secondary**: #6C757D (Gray - for secondary elements)
- **Success**: #28A745 (Green - for success states)
- **Warning**: #FFC107 (Amber - for warnings)
- **Danger**: #DC3545 (Red - for errors)
- **Background**: #F5F5F5 (Light gray)
- **Surface**: #FFFFFF (White)
- **Text Primary**: #212529 (Dark gray)
- **Text Secondary**: #6C757D (Medium gray)

## Assets Needed

### SVG Icons
- Blue paw icon for verified status
- Social provider logos (Google, Facebook, Twitter, GitHub)
- Standard UI icons (menu, close, search, etc.)

## Dependencies to Add

### Frontend
```json
{
  "next-auth": "^4.x.x",
  "@auth/core": "^0.x.x",
  "react-icons": "^4.x.x" // For social icons
}
```

### Backend
- OAuth client libraries if needed for token verification
- Additional user fields for OAuth provider data

## Future Considerations
- Add more OAuth providers based on user demand
- Implement account linking UI
- Add "Sign in with Apple" for iOS users
- Consider WhatsApp authentication for Kenyan market
