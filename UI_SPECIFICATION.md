# 🎨 UI/UX Design Specification

> **World-Class Chat Application Design System**  
> **Standard:** WhatsApp, Telegram, Messenger, Discord Level  
> **Platforms:** iOS, Android, Web (Responsive)

---

## 📋 Table of Contents

1. [Design System](#1-design-system)
2. [Color Palette](#2-color-palette)
3. [Typography](#3-typography)
4. [Spacing & Layout](#4-spacing--layout)
5. [Screen Inventory](#5-screen-inventory)
6. [Component Library](#6-component-library)
7. [Mobile App Screens](#7-mobile-app-screens)
8. [Web Screens](#8-web-screens)
9. [Feature Specifications](#9-feature-specifications)
10. [Animations & Interactions](#10-animations--interactions)

---

## 1. Design System

### 1.1 Design Philosophy

```
┌─────────────────────────────────────────────────────────────────┐
│                    DESIGN PRINCIPLES                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  1. CLARITY FIRST                                               │
│     Every element has a purpose. No decoration without function.│
│                                                                  │
│  2. SPEED & RESPONSIVENESS                                        │
│     60fps animations. <100ms feedback. Instant message send.     │
│                                                                  │
│  3. ACCESSIBILITY                                                 │
│     WCAG AA compliant. Color contrast 4.5:1 minimum.             │
│     Support screen readers, reduced motion, dark mode.           │
│                                                                  │
│  4. CONSISTENCY                                                   │
│     Same patterns across all platforms. Predictable UX.            │
│                                                                  │
│  5. CONTEXTUAL POWER                                              │
│     Simple by default, powerful when needed. Progressive disclosure│
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 1.2 Platform Differences

| Feature | Mobile (iOS/Android) | Web (Desktop) | Web (Mobile) |
|---------|---------------------|---------------|--------------|
| Navigation | Bottom Tab Bar | Sidebar + Top Nav | Bottom Sheet |
| Gestures | Swipe to reply/delete | Right-click menu | Long press |
| Call UI | Full screen overlay | Floating widget | Full screen |
| Input | Native keyboard | Rich text editor | Native keyboard |

---

## 2. Color Palette

### 2.1 Primary Colors

```
┌─────────────────────────────────────────────────────────────────┐
│                    PRIMARY PALETTE                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│   Ocean Blue (Primary Brand)                                     │
│   ████████ #2563EB (main)      - Buttons, Links, Active states   │
│   ████████ #1D4ED8 (dark)      - Hover, Pressed                  │
│   ████████ #3B82F6 (light)     - Backgrounds, Highlights         │
│   ████████ #DBEAFE (pale)      - Subtle backgrounds              │
│                                                                  │
│   Midnight Black (Foundation)                                    │
│   ████████ #0F172A (900)       - Primary text, Headers          │
│   ████████ #1E293B (800)       - Cards, Surfaces                │
│   ████████ #334155 (700)       - Secondary text                 │
│   ████████ #475569 (600)       - Placeholder text               │
│   ████████ #64748B (500)       - Disabled states                │
│   ████████ #94A3B8 (400)       - Subtle icons                   │
│   ████████ #CBD5E1 (300)       - Borders, Dividers              │
│   ████████ #E2E8F0 (200)       - Light backgrounds              │
│   ████████ #F1F5F9 (100)       - Page background                │
│   ████████ #F8FAFC (50)        - Subtle backgrounds             │
│                                                                  │
│   Neon Mint (Accent)                                             │
│   ████████ #10B981 (main)      - Online indicator, Success      │
│   ████████ #059669 (dark)      - Hover states                   │
│   ████████ #34D399 (light)     - Highlights                     │
│   ████████ #D1FAE5 (pale)      - Success backgrounds            │
│                                                                  │
│   Signal Green (Message Status)                                  │
│   ████████ #22C55E (double check) - Seen indicator              │
│   ████████ #94A3B8 (single check) - Sent indicator              │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 2.2 Semantic Colors

```
┌─────────────────────────────────────────────────────────────────┐
│                    SEMANTIC COLORS                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│   Success    ████████ #10B981  - Success messages, Online       │
│   Warning    ████████ #F59E0B  - Warnings, Pending states       │
│   Error      ████████ #EF4444  - Errors, Delete, Missed call    │
│   Info       ████████ #3B82F6  - Info banners, Tips             │
│                                                                  │
│   Incoming Call  ████████ #10B981  - Ringing indicator          │
│   Outgoing Call  ████████ #2563EB  - Calling indicator          │
│   Missed Call    ████████ #EF4444  - Missed call badge          │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 2.3 Dark Mode Colors

```
┌─────────────────────────────────────────────────────────────────┐
│                    DARK MODE PALETTE                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│   Background   ████████ #0F172A  - Page background                │
│   Surface 1    ████████ #1E293B  - Cards, Input fields          │
│   Surface 2    ████████ #334155  - Elevated cards, Modals       │
│   Surface 3    ████████ #475569  - Hover states                 │
│                                                                  │
│   Text Primary    ████████ #F8FAFC  - Headlines, Messages        │
│   Text Secondary  ████████ #CBD5E1  - Timestamps, Hints          │
│   Text Muted      ████████ #94A3B8  - Disabled, Placeholders     │
│                                                                  │
│   Primary (same)  ████████ #3B82F6  - Buttons, Links             │
│   Accent (same)   ████████ #10B981  - Online, Success            │
│                                                                  │
│   Incoming Bubble  ████████ #334155  - Other user's messages     │
│   Outgoing Bubble  ████████ #2563EB  - My messages               │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 3. Typography

### 3.1 Font Stack

```typescript
// Primary Font
fontFamily: {
  sans: ['Inter', 'SF Pro Display', 'Roboto', 'system-ui', 'sans-serif'],
  mono: ['JetBrains Mono', 'SF Mono', 'monospace'],
}

// Weights
fontWeight: {
  regular: 400,
  medium: 500,
  semibold: 600,
  bold: 700,
}
```

### 3.2 Type Scale

| Level | Size | Weight | Line Height | Usage |
|-------|------|--------|-------------|-------|
| H1 | 32px / 2rem | Bold (700) | 1.2 | Screen titles |
| H2 | 24px / 1.5rem | Semibold (600) | 1.3 | Section headers |
| H3 | 20px / 1.25rem | Semibold (600) | 1.4 | Card titles |
| H4 | 18px / 1.125rem | Medium (500) | 1.4 | List headers |
| Body | 16px / 1rem | Regular (400) | 1.5 | Messages, content |
| Small | 14px / 0.875rem | Regular (400) | 1.5 | Timestamps, metadata |
| XSmall | 12px / 0.75rem | Medium (500) | 1.4 | Badges, labels |
| Tiny | 10px / 0.625rem | Medium (500) | 1.2 | Status indicators |

---

## 4. Spacing & Layout

### 4.1 Spacing Scale

```
4px  (xs)   - Icon padding, tight gaps
8px  (sm)   - Compact spacing, icon margins
12px (md)   - Default spacing, card padding
16px (lg)   - Section padding, comfortable gaps
20px (xl)   - Large gaps, section breaks
24px (2xl)  - Card margins, major sections
32px (3xl)  - Page padding, hero spacing
48px (4xl)  - Major divisions, page breaks
```

### 4.2 Breakpoints

```typescript
// Tailwind breakpoints
screens: {
  'sm': '640px',   // Mobile landscape
  'md': '768px',   // Tablet
  'lg': '1024px',  // Small desktop
  'xl': '1280px',  // Desktop
  '2xl': '1536px', // Large desktop
}

// Mobile App
// iPhone SE: 375px
// iPhone 14: 390px
// iPhone 14 Pro Max: 430px
```

### 4.3 Grid System

```
Mobile:  4-column grid  |  Gap: 16px  |  Margin: 16px
Tablet:  8-column grid  |  Gap: 24px  |  Margin: 24px
Desktop: 12-column grid |  Gap: 24px  |  Margin: 32px (max: 1280px container)
```

---

## 5. Screen Inventory

### 5.1 Mobile App Screens (iOS/Android)

#### Authentication Flow
| # | Screen Name | Key Features |
|---|-------------|--------------|
| 1 | **SplashScreen** | Logo animation, version, loading state |
| 2 | **WelcomeScreen** | Brand tagline, Login CTA, Register CTA |
| 3 | **LoginScreen** | Email, Password, Forgot Password, Biometric |
| 4 | **RegisterScreen** | Name, Email, Password, Terms checkbox |
| 5 | **OtpVerificationScreen** | 6-digit input, Resend timer, Keyboard |
| 6 | **ForgotPasswordScreen** | Email input, Send OTP button |
| 7 | **ResetPasswordScreen** | New password, Confirm password |

#### Main App (Bottom Tab Navigation)
| # | Screen Name | Key Features |
|---|-------------|--------------|
| 8 | **ChatListScreen** | List of chats, Search, New chat FAB, Stories |
| 9 | **CallsScreen** | Call history, Tabs (All/Missed), Call button |
| 10 | **ContactsScreen** | Contact list, Search, Invite friends |
| 11 | **SettingsScreen** | Profile, Preferences, About, Logout |

#### Chat Screens
| # | Screen Name | Key Features |
|---|-------------|--------------|
| 12 | **ChatDetailScreen** | Messages, Input, Attachments, Header |
| 13 | **ChatInfoScreen** | Group info, Members, Media, Mute, Leave |
| 14 | **NewChatScreen** | Contact list, Create group, Search |
| 15 | **CreateGroupScreen** | Group name, Add members, Group avatar |
| 16 | **GroupSettingsScreen** | Edit name, Add/remove members, Admin |

#### Call Screens
| # | Screen Name | Key Features |
|---|-------------|--------------|
| 17 | **IncomingCallScreen** | Caller info, Accept/Reject, Ringing UI |
| 18 | **OutgoingCallScreen** | Calling..., Cancel, Ringing animation |
| 19 | **ActiveCallScreen** | Video grid, Controls, Duration, Minimize |
| 20 | **CallSummaryScreen** | Duration, Rate call, Redial option |

#### Media & Attachments
| # | Screen Name | Key Features |
|---|-------------|--------------|
| 21 | **CameraScreen** | Capture photo/video, Flash, Flip, Send |
| 22 | **MediaGalleryScreen** | Grid view, Select multiple, Send |
| 23 | **MediaViewerScreen** | Full screen, Zoom, Download, Share |
| 24 | **VoiceRecorderScreen** | Record audio, Waveform, Send |
| 25 | **LocationPickerScreen** | Map, Current location, Send |
| 26 | **ContactShareScreen** | Select contact, Send vCard |
| 27 | **DocumentPickerScreen** | File browser, Multiple select |

#### Profile & Settings
| # | Screen Name | Key Features |
|---|-------------|--------------|
| 28 | **ProfileScreen** | Avatar, Name, Bio, Phone, Edit |
| 29 | **EditProfileScreen** | Change name, Avatar upload, Bio |
| 30 | **PrivacySettingsScreen** | Last seen, Read receipts, Blocked |
| 31 | **NotificationSettingsScreen** | Sounds, Vibration, Preview |
| 32 | **ChatSettingsScreen** | Wallpaper, Font size, Backup |
| 33 | **StorageSettingsScreen** | Usage, Clear cache, Auto-download |
| 34 | **SecuritySettingsScreen** | 2FA, App lock, Sessions |
| 35 | **AboutScreen** | Version, Help, Terms, Privacy Policy |
| 36 | **BlockedUsersScreen** | List, Unblock option |
| 37 | **LanguageScreen** | Language selector, RTL support |
| 38 | **ThemeScreen** | Light/Dark/Auto, Accent color |

#### Search & Discovery
| # | Screen Name | Key Features |
|---|-------------|--------------|
| 39 | **SearchScreen** | Global search, Filters, Recent |
| 40 | **SearchResultsScreen** | Chats, Messages, Contacts tabs |
| 41 | **DiscoverScreen** | Channels, Featured, Trending |

#### Additional Screens
| # | Screen Name | Key Features |
|---|-------------|--------------|
| 42 | **QRCodeScreen** | My QR, Scan QR, Share contact |
| 43 | **InviteFriendsScreen** | Share link, Contacts to invite |
| 44 | **HelpScreen** | FAQ, Contact support, Report bug |
| 45 | **ArchivedChatsScreen** | List of archived, Unarchive |

**Total Mobile Screens: 45**

---

### 5.2 Web Screens (Desktop)

#### Layout Structure
```
┌─────────────────────────────────────────────────────────────────┐
│  Web Layout (Desktop)                                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────┐  ┌────────────────────────────────────────────┐  │
│  │          │  │  Header (Search, Profile, Notifications)   │  │
│  │          │  ├────────────────────────────────────────────┤  │
│  │  Sidebar │  │                                            │  │
│  │  (Chat   │  │                                            │  │
│  │   List)  │  │           Chat / Settings / Calls          │  │
│  │          │  │                                            │  │
│  │          │  │                                            │  │
│  │          │  │                                            │  │
│  │          │  ├────────────────────────────────────────────┤  │
│  │          │  │  Input Area (Message composer)             │  │
│  └──────────┘  └────────────────────────────────────────────┘  │
│                                                                  │
│  Sidebar width: 360px (fixed)                                     │
│  Chat area: Flexible                                            │
│  Breakpoint: Show/hide sidebar at < 768px                       │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

#### Web Screens
| # | Screen Name | Key Features |
|---|-------------|--------------|
| 1 | **WebLoginScreen** | Centered card, QR login option, OAuth |
| 2 | **WebMainLayout** | Sidebar + Chat area, Responsive |
| 3 | **WebChatList** | Similar to mobile, hover states |
| 4 | **WebChatArea** | Messages, composer, header |
| 5 | **WebCallsPanel** | Call history, Start call button |
| 6 | **WebContactsPanel** | Contact grid, Import, Search |
| 7 | **WebSettingsPanel** | Settings categories, Forms |
| 8 | **WebProfilePanel** | Profile edit, Avatar crop |
| 9 | **WebSearchOverlay** | Modal search, Results |
| 10 | **WebActiveCallOverlay** | Floating or full-screen call |

**Total Web Screens: 10 (consolidated layout)**

---

## 6. Component Library

### 6.1 Reusable Button Components

```typescript
// Button Component Specification
interface ButtonProps {
  variant: 'primary' | 'secondary' | 'ghost' | 'danger' | 'success';
  size: 'sm' | 'md' | 'lg' | 'icon';
  state: 'default' | 'hover' | 'pressed' | 'disabled' | 'loading';
  children: React.ReactNode;
  leftIcon?: IconName;
  rightIcon?: IconName;
  fullWidth?: boolean;
  onPress: () => void;
}

// Usage Examples
<Button variant="primary" size="md">Send Message</Button>
<Button variant="secondary" size="icon" leftIcon="Phone" />
<Button variant="danger" size="sm">Delete</Button>
<Button variant="ghost" size="lg" fullWidth>Cancel</Button>
```

#### Button Variants

| Variant | Background | Text | Border | Usage |
|---------|------------|------|--------|-------|
| Primary | #2563EB | White | None | Main actions (Send, Call) |
| Secondary | Transparent | #2563EB | 1px #2563EB | Alternative actions |
| Ghost | Transparent | #475569 | None | Subtle actions |
| Danger | #EF4444 | White | None | Delete, Block |
| Success | #10B981 | White | None | Confirm, Online |

#### Button Sizes

| Size | Height | Padding | Font | Usage |
|------|--------|---------|------|-------|
| sm | 32px | 12px 16px | 14px | Compact UI, tags |
| md | 40px | 16px 24px | 16px | Default buttons |
| lg | 48px | 20px 32px | 16px | Hero CTAs |
| icon | 40px | 12px | - | Icon-only buttons |

### 6.2 Input Components

```typescript
// TextInput Specification
interface TextInputProps {
  variant: 'outlined' | 'filled' | 'underlined';
  size: 'sm' | 'md' | 'lg';
  label?: string;
  placeholder: string;
  error?: string;
  helper?: string;
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
  secure?: boolean;
  multiline?: boolean;
  maxLength?: number;
  autoFocus?: boolean;
}

// Specialized Inputs
<OtpInput length={6} autoFocus />
<SearchInput placeholder="Search messages..." />
<MessageComposer placeholder="Type a message" />
<PhoneInput countryCode="BD" />
```

### 6.3 Card Components

```typescript
// Card Variants
interface CardProps {
  variant: 'chat' | 'contact' | 'call' | 'setting' | 'message';
  elevation: 'none' | 'sm' | 'md' | 'lg';
  padding: 'none' | 'sm' | 'md' | 'lg';
  interactive?: boolean;
  selected?: boolean;
}

// Chat Card
<ChatCard
  avatar="https://..."
  name="John Doe"
  lastMessage="Hey, are you coming?"
  timestamp="10:30 AM"
  unreadCount={3}
  isOnline={true}
  isTyping={false}
  isPinned={true}
  isMuted={false}
/>

// Message Bubble
<MessageBubble
  variant="outgoing" | "incoming"
  content="Hello!"
  timestamp="10:30 AM"
  status="sent" | "delivered" | "seen"
  replyTo?: Message;
  reactions?: Reaction[];
/>
```

### 6.4 Avatar Component

```typescript
interface AvatarProps {
  src?: string;
  name: string;
  size: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  status?: 'online' | 'offline' | 'away' | 'busy' | 'calling';
  statusPosition?: 'bottom-right' | 'bottom-left';
  badge?: number;
  group?: string[]; // For group avatar
}

// Sizes
xs: 24px   // List items, compact
sm: 32px   // Chat list
md: 40px   // Chat header
lg: 56px   // Profile, call screen
xl: 80px   // Profile edit
2xl: 120px // Full screen profile
```

### 6.5 List Components

```typescript
// List Item Variants
<ListItem
  leading={<Avatar />}
  title="John Doe"
  subtitle="Last seen 5 min ago"
  trailing={<Badge count={3} />}
  onPress={() => {}}
  selected={false}
  divider={true}
/>

// Section List
<SectionList
  sections={[
    { title: "Online", data: [...] },
    { title: "Offline", data: [...] }
  ]}
  renderItem={ContactItem}
  renderSectionHeader={SectionHeader}
/>
```

### 6.6 Modal/Dialog Components

```typescript
// Modal Types
<BottomSheet />           // Mobile: Slide up from bottom
<CenterModal />           // Desktop: Center of screen
<SidePanel />             // Desktop: Slide from right
<ActionSheet />           // Mobile: iOS-style actions
<Toast />                 // Temporary notifications
<Snackbar />              // Persistent action messages
```

### 6.7 Call UI Components

```typescript
// Incoming Call Overlay
<IncomingCall
  caller={user}
  callType="video" | "audio"
  onAccept={() => {}}
  onReject={() => {}}
  onMessage={() => {}} // Send "Can't talk now"
/>

// Active Call Controls
<CallControls
  isMuted={false}
  isSpeakerOn={true}
  isVideoOn={true}
  onToggleMute={() => {}}
  onToggleSpeaker={() => {}}
  onToggleVideo={() => {}}
  onEndCall={() => {}}
/>

// Video Grid
<VideoGrid
  participants={[
    { id: 'local', stream, isLocal: true, isPinned: true },
    { id: 'remote', stream, isLocal: false }
  ]}
  layout="pip" | "grid" | "fullscreen"
/>
```

### 6.8 Navigation Components

```typescript
// Mobile Bottom Tab
<BottomTabBar
  tabs={[
    { icon: 'Chat', label: 'Chats', badge: 5 },
    { icon: 'Call', label: 'Calls', badge: 0 },
    { icon: 'Contacts', label: 'People' },
    { icon: 'Settings', label: 'Settings' }
  ]}
  activeIndex={0}
/>

// Web Sidebar
<Sidebar
  header={<SearchInput />}
  sections={[
    { title: 'All Chats', items: [...] },
    { title: 'Archived', items: [...] }
  ]}
  footer={<UserProfilePreview />}
/>
```

---

## 7. Mobile App Screens (Detailed)

### 7.1 ChatListScreen (Main Screen)

```
┌─────────────────────────────────────┐
│ ≡  ChatApp        🔍        📷  ⋮  │  ← Header
├─────────────────────────────────────┤
│ ● ● ● ● ● ● ● ● ● ● ● ● ● ● ● ● ●  │  ← Stories (horizontal scroll)
│ Story Story Story Story Story Story  │
├─────────────────────────────────────┤
│                                     │
│ ┌────┐                              │
│ │ 🖼️ │ John Doe          10:30 ✓✓  │  ← Chat item
│ └────┘ Hey, are you...      🔵  3  │
│                                     │
│ ┌────┐                              │
│ │ 🖼️ │ Jane Smith        09:15 ✓   │  ← Unread badge
│ └────┘ See you tomorrow!      🟢  1│  ← Online indicator
│                                     │
│ ┌────┐                              │
│ │ 🖼️ │ Family Group      Yesterday │  ← Group chat
│ └────️ │ Mom: [Photo]              │
│                                     │
│ ┌────┐                              │
│ │ 🖼️ │ Work Team       2 days ago  │  ← Muted (🔇 icon)
│ └────️ │ 🔇 Project update...      │
│                                     │
│                                     │
│                                     │
│                                     │
│       ┌───────┐                     │
│       │   ✎   │                     │  ← FAB (New Chat)
│       └───────┘                     │
│                                     │
└─────────────────────────────────────┘
         [💬]  [📞]  [👥]  [⚙️]        ← Bottom Tabs
```

**Features:**
- Pull to refresh
- Swipe to archive/pin/delete
- Long press for context menu
- Search filters (All, Unread, Groups)
- Floating action button (New chat)

### 7.2 ChatDetailScreen

```
┌─────────────────────────────────────┐
│ ←  John Doe           📞  📹  ⋮    │  ← Header
│     🟢 Online                       │
├─────────────────────────────────────┤
│                                     │
│         Yesterday                 │  ← Date separator
│                                     │
│   ┌─────────────┐                   │
│   │ Hey!        │                   │  ← Incoming
│   │        9:30 │                   │
│   └─────────────┘                   │
│                                     │
│              ┌──────────────┐      │
│              │ Hi there! 👋  │      │  ← Outgoing
│              │        9:31 ✓✓│      │
│              └──────────────┘      │
│                                     │
│   ┌──────────────────┐              │
│   │ Are we still on  │              │
│   │ for tonight?     │              │
│   │             9:32 │              │
│   └──────────────────┘              │
│     👍  ❤️  😂  (tap to react)      │  ← Reactions (on long press)
│                                     │
│              ┌──────────┐          │
│              │ Yup!     │          │
│              │    9:35 ✓│          │
│              │ [Photo]  │          │  ← Image message
│              │    9:36 ✓✓│          │
│              └──────────┘          │
│                                     │
│     Jane is typing...             │  ← Typing indicator
│                                     │
├─────────────────────────────────────┤
│ 📎  ┌────────────────────┐  📷  🎤 │  ← Composer
│     │ Type a message...  │         │
│     └────────────────────┘         │
└─────────────────────────────────────┘
```

**Features:**
- Swipe right to reply
- Swipe left for more options
- Long press for message actions
- Double tap to react
- Tap image to view full screen
- Voice message slide to record
- Input mentions (@username)

### 7.3 IncomingCallScreen

```
┌─────────────────────────────────────┐
│                                     │
│                                     │
│         ┌─────────────┐             │
│         │             │             │
│         │   Avatar    │             │
│         │   (Large)   │             │
│         │             │             │
│         └─────────────┘             │
│                                     │
│         John Doe                    │
│         Incoming call...            │
│                                     │
│         📱 Video Call               │
│                                     │
│                                     │
│                                     │
│                                     │
│    ┌─────────┐      ┌─────────┐     │
│    │   📹    │      │   📵    │     │
│    │  Accept │      │ Decline│     │
│    │ (Green) │      │ (Red)  │     │
│    └─────────┘      └─────────┘     │
│                                     │
│         ┌─────────┐                 │
│         │ 💬 Reply │                 │
│         └─────────┘                 │
│                                     │
└─────────────────────────────────────┘
```

### 7.4 ActiveCallScreen

```
┌─────────────────────────────────────┐
│                                     │
│ ┌─────────────────────────────────┐ │
│ │                                 │ │
│ │      Remote Video (Large)       │ │
│ │                                 │ │
│ │      ┌─────────┐                │ │
│ │      │  Local  │                │ │  ← Picture-in-picture
│ │      │  Video  │                │ │
│ │      │ (Small) │                │ │
│ │      └─────────┘                │ │
│ │                                 │ │
│ └─────────────────────────────────┘ │
│                                     │
│    John Doe              05:23     │
│                                     │
│    ┌────┐ ┌────┐ ┌────┐ ┌────┐    │
│    │ 🎤 │ │ 📷 │ │ 🔊 │ │ 📱 │    │
│    │Mute│ │Video│ │Speaker│ │Flip│   │
│    └────┘ └────┘ └────┘ └────┘    │
│                                     │
│         ┌─────────┐                 │
│         │   📵    │                 │
│         │  End    │                 │
│         │ (Red)   │                 │
│         └─────────┘                 │
│                                     │
└─────────────────────────────────────┘
```

---

## 8. Web Screens (Detailed)

### 8.1 WebMainLayout

```
┌─────────────────────────────────────────────────────────────────────┐
│                                                                     │
│ ┌─────────────┐  ┌────────────────────────────────────────────────┐│
│ │             │  │ 🔍 Search...              🔔 👤              ││
│ │  ChatApp    │  ├────────────────────────────────────────────────┤│
│ │             │  │                                                ││
│ │  🔍 Search  │  │                                                ││
│ │             │  │              Chat Messages                     ││
│ │  All Chats  │  │                                                ││
│ │  ⭐ Starred │  │                                                ││
│ │  📁 Archived│  │                                                ││
│ │             │  │                                                ││
│ ├─────────────┤  │                                                ││
│ │             │  │              Message Composer                  ││
│ │  Chat List  │  │ ┌──────────────────────────────────┐  📎 📷 🎤 ││
│ │             │  │ │ Type a message...                │         ││
│ │ ┌─────────┐ │  │ └──────────────────────────────────┘         ││
│ │ │ 👤 John │ │  └────────────────────────────────────────────────┘│
│ │ │ Msg...  │ │                                                  ││
│ │ └─────────┘ │                                                  ││
│ │ ┌─────────┐ │                                                  ││
│ │ │ 👤 Jane │ │                                                  ││
│ │ │ Msg...  │ │                                                  ││
│ │ └─────────┘ │                                                  ││
│ │     ...     │                                                  ││
│ │             │                                                  ││
│ ├─────────────┤                                                  ││
│ │ 👤 Profile  │                                                  ││
│ └─────────────┘                                                  ││
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

### 8.2 Active Call (Web Floating Widget)

```
┌────────────────────────────────────┐
│ ┌────────────────────────────────┐ │
│ │  📹 Active Call - John Doe     │ │
│ │  05:23                    ✕    │ │
│ ├────────────────────────────────┤ │
│ │                                │ │
│ │     [Video or Avatar]          │ │
│ │                                │ │
│ ├────────────────────────────────┤ │
│ │  🎤  📷  📵  🔊              │ │
│ └────────────────────────────────┘ │
│                                    │
│ Draggable, minimizable to corner   │
└────────────────────────────────────┘
```

---

## 9. Feature Specifications

### 9.1 Core Chat Features

| Feature | Priority | Description | Backend Support |
|---------|----------|-------------|-----------------|
| Send text message | P0 | Basic text input, enter to send | ✅ Socket `send_message` |
| Send emoji | P0 | Emoji picker, recently used | ✅ Text message |
| Reply to message | P0 | Swipe/click to reply, thread indicator | ✅ `replyTo` field |
| Forward message | P0 | Select chats to forward | ✅ Client-side |
| Copy message | P0 | Long press/click to copy | ✅ Client-side |
| Delete message | P1 | Delete for me/everyone | ✅ REST API |
| Edit message | P2 | Edit within 15 minutes | ❌ Needs implementation |
| Pin message | P2 | Pin important messages | ❌ Needs implementation |
| Star message | P2 | Bookmark messages | ❌ Needs implementation |

### 9.2 Media Features

| Feature | Priority | Description | Backend Support |
|---------|----------|-------------|-----------------|
| Send image | P0 | Camera/gallery, multiple select | ✅ `type: image` |
| Send video | P0 | Record/send video, compress | ✅ `type: video` |
| Send audio | P1 | Voice message recorder | ✅ `type: audio` |
| Send document | P1 | PDF, docs, any file | ✅ `type: file` |
| Send location | P2 | Share current location | ✅ Text with location URL |
| Send contact | P2 | Share vCard | ✅ Text with contact |
| Camera | P1 | In-app camera capture | ⚠️ Client only |
| Image editor | P2 | Crop, draw, add text | ⚠️ Client only |

### 9.3 Call Features

| Feature | Priority | Description | Backend Support |
|---------|----------|-------------|-----------------|
| Audio call | P0 | 1-on-1 voice call | ✅ WebRTC + Socket |
| Video call | P0 | 1-on-1 video call | ✅ WebRTC + Socket |
| Group call | P2 | 3-4 people mesh | ⚠️ Client mesh |
| Call history | P1 | List of calls, duration | ✅ Call model |
| Missed calls | P1 | Badge, notification | ✅ Status tracking |
| Call recording | P3 | Record calls | ❌ Needs SFU |
| Screen share | P2 | Share screen in call | ⚠️ WebRTC getDisplayMedia |

### 9.4 Group Features

| Feature | Priority | Description | Backend Support |
|---------|----------|-------------|-----------------|
| Create group | P0 | Name, avatar, add members | ✅ `chatService.createGroupChat` |
| Add member | P0 | Admin only | ✅ `addMemberToGroup` |
| Remove member | P1 | Admin only | ⚠️ Needs endpoint |
| Leave group | P1 | Any member | ✅ `leaveGroup` |
| Group info | P1 | View members, media | ✅ REST API |
| Group admin | P2 | Transfer admin, multiple admins | ⚠️ Needs implementation |
| Group description | P2 | About text | ❌ Needs field |
| Group permissions | P3 | Who can add, send messages | ❌ Needs implementation |

### 9.5 Settings Features

| Feature | Priority | Description | Backend Support |
|---------|----------|-------------|-----------------|
| Profile edit | P0 | Name, avatar, bio | ✅ User model |
| Privacy settings | P1 | Last seen, read receipts | ⚠️ Needs fields |
| Notifications | P1 | Sounds, vibration | ⚠️ Client-side |
| Chat wallpaper | P2 | Background customization | ⚠️ Client-side |
| Storage management | P2 | Clear cache, auto-download | ⚠️ Client-side |
| Dark mode | P1 | Light/dark/auto theme | ⚠️ Client-side |
| Language | P2 | Multiple languages | ⚠️ i18n needed |
| Security | P2 | 2FA, app lock | ❌ Needs 2FA |

---

## 10. Animations & Interactions

### 10.1 Micro-interactions

| Interaction | Animation | Duration | Easing |
|-------------|-----------|----------|--------|
| Button press | Scale to 0.95 | 100ms | ease-out |
| Button release | Scale to 1.0 | 150ms | spring |
| Message send | Slide up + fade | 200ms | ease-out |
| Message receive | Slide in from left | 250ms | ease-out |
| Typing indicator | Bounce dots | 600ms | infinite |
| Pull to refresh | Rotate spinner | 1000ms | linear |
| Tab switch | Fade crossfade | 200ms | ease-in-out |
| Modal open | Slide up + fade | 300ms | ease-out |
| Modal close | Slide down + fade | 200ms | ease-in |
| Call connect | Pulse ring | 1500ms | infinite |
| Call accept | Scale up | 400ms | spring |

### 10.2 Gesture Specifications (Mobile)

| Gesture | Action | Threshold | Feedback |
|---------|--------|-----------|----------|
| Swipe right (message) | Reply | 80px | Haptic light |
| Swipe left (message) | More options | 80px | Haptic light |
| Swipe left (chat) | Archive | 100px | Color change |
| Long press (message) | Context menu | 500ms | Haptic medium |
| Pull down (chat list) | Refresh | 60px | Spinner |
| Pinch (image) | Zoom | - | Smooth scale |
| Double tap (message) | React | - | Heart animation |
| Tap avatar | View profile | - | Navigate |

### 10.3 Loading States

```typescript
// Skeleton Loading
<Skeleton variant="chat" count={5} />  // 5 chat rows
<Skeleton variant="message" count={10} /> // 10 messages

// Shimmer effect
background: linear-gradient(
  90deg,
  #f0f0f0 25%,
  #e0e0e0 50%,
  #f0f0f0 75%
);
animation: shimmer 1.5s infinite;

// Pull to refresh
<RefreshControl
  refreshing={isLoading}
  onRefresh={onRefresh}
  tintColor="#2563EB"
  title="Pull to refresh"
/>
```

---

## 📱 Responsive Design Matrix

| Component | Mobile (< 768px) | Tablet (768-1024px) | Desktop (> 1024px) |
|-----------|------------------|---------------------|-------------------|
| Navigation | Bottom tabs | Bottom tabs | Left sidebar |
| Chat List | Full screen | 40% width | 30% width (360px) |
| Chat Area | Full screen | 60% width | 70% width |
| Call UI | Full screen | Full screen | Floating widget |
| Input | Bottom fixed | Bottom fixed | Bottom fixed |
| Settings | Full screen list | Two-pane | Two-pane |

---

## 🎨 Design Tokens (CSS Variables)

```css
:root {
  /* Colors */
  --color-primary: #2563EB;
  --color-primary-dark: #1D4ED8;
  --color-primary-light: #3B82F6;
  --color-primary-pale: #DBEAFE;
  
  --color-accent: #10B981;
  --color-accent-dark: #059669;
  --color-accent-light: #34D399;
  
  --color-error: #EF4444;
  --color-warning: #F59E0B;
  --color-success: #10B981;
  
  /* Text */
  --text-primary: #0F172A;
  --text-secondary: #475569;
  --text-muted: #94A3B8;
  
  /* Backgrounds */
  --bg-page: #F8FAFC;
  --bg-card: #FFFFFF;
  --bg-input: #F1F5F9;
  
  /* Spacing */
  --space-xs: 4px;
  --space-sm: 8px;
  --space-md: 16px;
  --space-lg: 24px;
  --space-xl: 32px;
  
  /* Typography */
  --font-sans: 'Inter', system-ui, sans-serif;
  --text-sm: 14px;
  --text-base: 16px;
  --text-lg: 18px;
  
  /* Effects */
  --shadow-sm: 0 1px 2px rgba(0,0,0,0.05);
  --shadow-md: 0 4px 6px rgba(0,0,0,0.1);
  --shadow-lg: 0 10px 15px rgba(0,0,0,0.1);
  
  /* Radius */
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-full: 9999px;
}

/* Dark Mode */
[data-theme="dark"] {
  --color-primary: #3B82F6;
  --text-primary: #F8FAFC;
  --text-secondary: #CBD5E1;
  --bg-page: #0F172A;
  --bg-card: #1E293B;
}
```

---

## ✅ Implementation Checklist

### Phase 1: Core (Week 1-2)
- [ ] Design system setup (colors, typography)
- [ ] Button component (all variants)
- [ ] Input components
- [ ] Avatar component
- [ ] Navigation structure

### Phase 2: Auth (Week 2-3)
- [ ] Splash screen
- [ ] Login screen
- [ ] Register screen
- [ ] OTP screen
- [ ] Auth flow integration

### Phase 3: Chat (Week 3-5)
- [ ] Chat list screen
- [ ] Chat detail screen
- [ ] Message composer
- [ ] Message bubbles
- [ ] Socket integration

### Phase 4: Features (Week 5-7)
- [ ] Media picker
- [ ] Camera integration
- [ ] Call UI
- [ ] WebRTC integration
- [ ] Settings screens

### Phase 5: Polish (Week 7-8)
- [ ] Animations
- [ ] Dark mode
- [ ] Accessibility
- [ ] Performance optimization
- [ ] Testing

---

**This specification provides a complete blueprint for building a world-class chat UI. All screens, components, and features are documented for implementation.**
