# Noteify — The Ultimate Study App

A fully responsive web mockup of a Duolingo-inspired study application that scans student notes and generates personalized quizzes. This is a **UI mockup** built with plain HTML, CSS, and JavaScript — no frameworks, no build tools, no AI features yet.

## Quick Start

1. Open `index.html` in any modern browser (Chrome, Firefox, Safari, Edge)
2. Navigate between all 10 pages using the sidebar (desktop) or bottom nav (mobile)
3. No server required — works directly from the file system

## Pages

| Page | File | Description |
|------|------|-------------|
| **Home** | `index.html` | Welcome banner, daily quests with progress bars, study streak widget, quick-access cards, recent activity feed |
| **Journey** | `journey.html` | Duolingo-style winding skill tree with unit sections, level nodes (completed/current/locked), click-to-expand units |
| **Profile** | `profile.html` | User stats dashboard with 4 animated stat counters, Chart.js charts (quizzes/week, accuracy trend, time by subject, XP/day), 30-day study heatmap |
| **Friends** | `friends.html` | Friend request cards with accept/decline, searchable friend list with online/offline status, mutual friends count |
| **Badges** | `badges.html` | Achievement grid with 8 badges, locked/unlocked states, progress bars on locked badges, filter tabs (All/Unlocked/Locked), detail modal on click |
| **Leagues** | `leagues.html` | Diamond League leaderboard with trophy hero section, rank medals (gold/silver/bronze), current user highlight, advance line, staggered animations |
| **Shop** | `shop.html` | Sand Dollar store with balance display, category tabs (Power-Ups/Cosmetics/Quiz Packs), purchase confirmation modal, toast notifications, live balance updates |
| **Notes** | `notes.html` | Note management with folder sidebar, grid/list view toggle, search and sort, drag-and-drop upload zone, note cards with subject tags |
| **Calendar** | `calendar.html` | Monthly calendar grid with navigation, color-coded event dots by subject, day click shows events in modal, upcoming deadlines sidebar with countdown |
| **Pricing** | `pricing.html` | Subscription tier cards (Free/Mid-Tier/Premium), monthly/yearly billing toggle, feature comparison table, FAQ accordion, upgrade confirmation modal |

## Design System

### Color Palette
| Token | Hex | Usage |
|-------|-----|-------|
| Navy | `#173143` | Headers, dark accents, button text on green |
| Teal | `#236477` | Links, secondary accents, focus rings |
| Sage Light | `#cfe0da` | Card backgrounds, progress bar tracks |
| Green Bright | `#7dad3e` | Primary buttons, active nav, CTAs |
| Green Dark | `#4b6c2f` | Hover states |
| Sage Green | `#a8c383` | Sidebar background |
| Cream | `#fffef7` | Page background |
| Text | `#1c1c1c` | Body text |

### Typography
- **Headings:** Poppins (400–800 weights)
- **Body:** Outfit (300–700 weights)
- Loaded from Google Fonts with `preconnect` for performance

### Accessibility
- WCAG AA contrast: `#173143` navy text on `#7dad3e` green buttons (white on green fails at ~3.14:1)
- `aria-current="page"` on active nav links
- `aria-label` on icon buttons and sections
- `aria-expanded` on dropdown toggles
- Focus-visible outlines using `#236477` teal
- `prefers-reduced-motion` disables all animations
- Modal focus trap with Escape key close

## File Structure

```
noteify/
├── index.html              # Home page
├── journey.html            # Learning path
├── profile.html            # User stats + charts
├── friends.html            # Social features
├── badges.html             # Achievements
├── leagues.html            # Leaderboard
├── shop.html               # Sand Dollar store
├── notes.html              # Note management
├── calendar.html           # Schedule + events
├── pricing.html            # Subscription pricing
├── css/
│   ├── variables.css       # Design tokens (colors, spacing, typography, shadows, radii)
│   ├── reset.css           # Modern CSS reset
│   ├── base.css            # Element defaults (body, headings, links)
│   ├── layout.css          # Sidebar (260px), header (64px), bottom nav, main grid
│   ├── components.css      # Buttons, cards, progress bars, avatars, modals, tags, toasts
│   ├── utilities.css       # Flex, grid, spacing, text, visibility helpers
│   ├── animations.css      # Keyframes + prefers-reduced-motion
│   ├── responsive.css      # Breakpoints: 768px (tablet), 1280px (desktop)
│   └── pages/
│       ├── home.css        # Welcome banner, quest cards, streak widget, quick cards
│       ├── journey.css     # Skill tree, level nodes, connectors, winding path
│       ├── profile.css     # Profile header, stats grid, chart cards, heatmap
│       ├── friends.css     # Request cards, friend list, status dots
│       ├── badges.css      # Badge grid, locked/unlocked states, shine animation
│       ├── leagues.css     # Hero section, leaderboard rows, rank medals
│       ├── shop.css        # Balance display, shop cards, premium section
│       ├── notes.css       # Folder sidebar, note cards, upload zone, toolbar
│       ├── calendar.css    # Calendar grid, event dots, upcoming sidebar
│       └── pricing.css     # Pricing cards, billing toggle, comparison table, FAQ
├── js/
│   ├── app.js              # Page detection, init calls
│   ├── navigation.js       # Sidebar active states, hamburger menu, More dropdown, bottom nav
│   ├── modal.js            # Open/close, overlay click, Escape, focus trap
│   ├── animations.js       # IntersectionObserver scroll animations, progress bars, toasts
│   ├── utils.js            # $(), $$(), formatNumber(), debounce(), formatDate(), etc.
│   └── pages/
│       ├── home.js         # Quest rendering, streak animation, recent activity
│       ├── journey.js      # Unit sections, level nodes, collapse/expand, auto-scroll
│       ├── profile.js      # Stat counters, Chart.js (4 charts), study heatmap
│       ├── friends.js      # Friend requests (accept/decline), live search, list rendering
│       ├── badges.js       # Badge grid, filter tabs, detail modal, badge icons
│       ├── leagues.js      # Leaderboard with rank medals, staggered animation
│       ├── shop.js         # Category tabs, purchase flow, balance updates
│       ├── notes.js        # Folders, search/sort, grid/list toggle, upload zone
│       ├── calendar.js     # Monthly grid, navigation, day events, upcoming list
│       └── pricing.js      # Billing toggle, card rendering, comparison table, FAQ accordion
├── data/
│   └── mock-data.js        # All mock data in global NOTEIFY namespace
└── assets/
    ├── favicon.svg         # App favicon
    └── images/
        ├── logo.svg        # Noteify logo
        └── avatars/
            └── default.png # Placeholder avatar
```

## Responsive Design

| Breakpoint | Layout |
|------------|--------|
| **< 768px** (Mobile) | Sidebar hidden, 64px bottom nav visible, single-column cards, hamburger menu |
| **768px–1279px** (Tablet) | Collapsed 72px icon-only sidebar, bottom nav hidden, 2-column grids |
| **≥ 1280px** (Desktop) | Full 260px sidebar with labels, multi-column grids, side panels |

## Interactive Features

### All Pages
- Sidebar navigation with active states and "More" dropdown
- Mobile bottom nav with "More" panel for additional pages
- Header bar with XP counter, Sand Dollar balance, notification bell, avatar
- Modal system (overlay click + Escape key to close, focus trap)
- Toast notification system (auto-dismiss after 3 seconds)
- Scroll-triggered fade-in animations (IntersectionObserver)
- Progress bar fill animations on scroll

### Home Page
- Time-of-day greeting ("Good morning/afternoon/evening")
- Daily quest cards with animated progress bars and XP/SD rewards
- Study streak counter animation (counts up from 0 to 7)
- 7-day streak circles with staggered fill animation
- Quick-access cards with gradient backgrounds and hover lift

### Journey Page
- Collapsible unit sections with chevron rotation
- Winding skill tree path with alternating node offsets
- Node states: completed (green + check), current (pulsing), locked (grey + lock)
- Click node to open detail modal with stats and Review/Start button
- Auto-scrolls to current level on page load

### Profile Page
- 4 animated stat counters (Total XP, Streak, Quizzes, Accuracy)
- 4 Chart.js charts (bar, line, doughnut, bar) — Chart.js loaded via CDN
- 30-day study heatmap with 4 intensity levels and hover zoom

### Friends Page
- Horizontally scrollable friend request cards
- Accept/decline with shrink/fade animation and toast feedback
- Live search filtering with debounced input
- Online/offline status dots on friend avatars

### Badges Page
- 4-column grid (3-col tablet, 2-col mobile)
- Locked badges at 55% opacity with grayscale icons
- Unlocked badges with shine animation on icon
- Progress bars on locked badges showing progress toward goal
- Filter tabs: All / Unlocked / Locked
- Click any badge for detail modal

### Leagues Page
- Hero section with navy-to-teal gradient and trophy icon
- Gold/silver/bronze rank medals for top 3
- Dashed advance line after position 7
- Current user row highlighted with green background
- Staggered row fade-in animation

### Shop Page
- Teal-to-navy gradient balance display
- Category tabs: All Items / Power-Ups / Cosmetics / Quiz Packs
- Purchase flow: click Buy → confirmation modal → confirm → balance deducted → success toast
- Items show "disabled" state when user can't afford them

### Notes Page
- Folder sidebar (horizontal scroll on mobile)
- Search with debounced filtering by title/subject
- Sort by date, name, or subject
- Grid/list view toggle
- Drag-and-drop upload zone with visual feedback

### Calendar Page
- Monthly grid generated from JavaScript Date API
- Previous/Next month navigation + Today button
- Color-coded event dots (blue=Math, green=Science, brown=History, pink=English)
- Click any day to see events in a modal
- Upcoming deadlines sidebar with countdown ("Today", "Tomorrow", "in 3 days")

### Pricing Page
- Monthly/yearly billing toggle with animated knob
- 3 subscription tier cards rendered from mock data (Free, Mid-Tier, Premium)
- "Most Popular" badge on Premium tier, "Current Plan" state on Free tier
- Feature check/cross lists per tier with SVG icons
- Feature comparison table across all tiers
- FAQ accordion with open/close animation
- Upgrade button → confirmation modal → success toast
- Yearly pricing shows per-month breakdown note

## Tech Stack

- **HTML5** — Semantic markup with ARIA attributes
- **CSS3** — Custom properties, Grid, Flexbox, animations, `prefers-reduced-motion`
- **Vanilla JavaScript** — No frameworks, no build step
- **Chart.js** (CDN) — Only loaded on the Profile page for statistics charts
- **Google Fonts** — Poppins + Outfit with `preconnect`

## Mock Data

All data lives in `data/mock-data.js` as a global `NOTEIFY` object containing:
- User profile (Ava H., Level 1, 1,240 XP, 1,250 Sand Dollars, 7-day streak)
- 3 daily quests with progress tracking
- 3 recent activity items
- 8 friends + 3 friend requests
- 8 badges (3 unlocked, 5 locked with progress)
- 10-person leaderboard (Diamond League)
- 3 journey units with 13 levels total
- 9 shop items across 3 categories
- 7 notes across 4 subject folders
- 10 calendar events across February–March 2026
- Profile statistics (chart data, heatmap data)
- 3 subscription tiers (Free, Mid-Tier at $4.99/mo, Premium at $11.99/mo) with yearly discounts

## Development Progress

### Completed
- [x] **Phase 0:** Foundation — CSS architecture (8 shared files), JS infrastructure (5 shared files), mock data, app shell
- [x] **Phase 1:** Home page — Full index.html with welcome banner, quests, streak, quick-access, activity feed
- [x] **Phase 2:** Journey page — Winding skill tree with node states and unit sections
- [x] **Phase 3:** Profile page — Stats dashboard with Chart.js charts and study heatmap
- [x] **Phase 4:** Friends page — Friend requests, searchable friend list, status indicators
- [x] **Phase 5:** Badges page — Achievement grid with filter tabs and detail modals
- [x] **Phase 6:** Leagues page — Diamond League leaderboard with rank medals
- [x] **Phase 7:** Shop page — Sand Dollar store with purchase flow
- [x] **Phase 8:** Notes page — Note management with folders, search, upload zone
- [x] **Phase 9:** Calendar page — Monthly grid with events and upcoming deadlines
- [x] **Phase 10:** Polish — CSS class alignment, cross-page navigation, README
- [x] **Phase 11:** Pricing page — Subscription tiers, billing toggle, comparison table, FAQ, navigation links added across all 10 pages

### Not Yet Implemented
- [ ] AI-powered note scanning and quiz generation
- [ ] Real backend / database
- [ ] User authentication
- [ ] Real-time multiplayer features
- [ ] Push notifications
- [ ] Offline mode / PWA

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+
- Chrome Android, Safari iOS

## License

This is a mockup/prototype. All rights reserved.
