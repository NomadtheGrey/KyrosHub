# Multi-App Ecosystem Design Guidelines

## Design Approach
**System-Based Approach** - Creating a cohesive design language across multiple independent applications under one umbrella. Reference: Linear's clean utility aesthetic + Notion's consistent component library + Vercel's minimalist precision.

## Core Design Principles

### Unified Identity System
All apps share identical:
- Global navigation/header structure
- Footer with credits, developer tools link, donation button
- Theme control positioning and styling
- Code dump button appearance
- Modal/popup designs
- Typography and spacing systems

### Individual App Expression
Each app maintains unique:
- Primary content area layouts
- Feature-specific components
- Hero sections that reflect app purpose
- Accent interactions relevant to app function

## Typography System
**Font Stack**: Inter (primary) + JetBrains Mono (code/technical)

**Scale**:
- Headings: text-4xl (app titles), text-2xl (section headers), text-xl (component titles)
- Body: text-base (primary content), text-sm (secondary/meta)
- Code/Technical: text-sm with mono font

**Hierarchy**: Use font weight (font-medium, font-semibold, font-bold) over size variation where possible

## Layout & Spacing System
**Core Units**: Tailwind scale of 2, 4, 8, 12, 16 (as in p-2, gap-4, my-8, etc.)

**Standard Spacing**:
- Section padding: py-16 desktop, py-8 mobile
- Component gaps: gap-8 major sections, gap-4 related items
- Container: max-w-6xl with px-4 horizontal padding

**Grid Philosophy**: Consistent 12-column grid for all apps, individual apps choose column spans based on content needs

## Shared Component Library

### Global Header
- Fixed/sticky positioning across all apps
- Contains: App logo/name, theme toggle (right-aligned), navigation if multi-page
- Height: h-16
- Border bottom for separation

### Universal Footer
- Multi-column layout: About/Links | Quick Actions | Developer/Credits
- Includes: Credits link, developer tools access, donation button
- Social links where relevant
- Height: Auto with py-12 padding

### Code Dump Button
- Prominent placement: top-right of relevant code containers
- Icon-first design with optional label
- Consistent size and hover states across all apps

### Theme Control
- Toggle switch design
- Position: Header right section, before user menu if present
- Persistent state across app sessions

### Modal System
- Centered overlay with backdrop blur
- Standard widths: max-w-lg (small), max-w-2xl (medium), max-w-4xl (large)
- Consistent close button positioning (top-right)
- Smooth fade-in/scale animation

### Donation Button/Page
- Button: Prominent but non-intrusive (footer or settings area)
- Page: Single-column max-w-2xl layout
- Includes: Value proposition, options, thank you state

### Developer Tools/Credits Modal
- Compact design showing: Version, build info, component registry
- Credits section with contributor acknowledgments
- Technical details in monospace font

## Per-App Variability Framework

### Hero Sections
Each app creates hero appropriate to purpose:
- Tool/Utility apps: Minimal header with quick-start CTA
- Content apps: Featured content grid or showcase
- Landing pages: Value proposition with demo/screenshot

**Hero Images**: Use when showcasing product/results. Descriptive alt text required. Backdrop blur on overlaid buttons.

### Content Layouts
Apps choose from approved patterns:
- Dashboard: 2-3 column responsive grid
- Documentation: Sidebar + main content
- Tool interface: Full-width workspace
- Gallery: Masonry or grid layout

## Interactive Elements

### Buttons
**Primary**: Solid background, medium weight text, px-6 py-2.5 padding
**Secondary**: Outlined, same padding
**Ghost**: Transparent, hover background
All buttons: Rounded corners (rounded-lg), smooth transitions

### Forms
- Consistent input heights: h-10
- Label positioning: Above input, text-sm weight-medium
- Focus states: Ring offset pattern
- Error states: Red accent with icon + message

### Cards
- Rounded-xl corners
- Subtle border or shadow (never both)
- Padding: p-6 for content cards
- Hover states: Subtle lift or border color shift

## Responsive Behavior
**Breakpoints**: sm (640px), md (768px), lg (1024px), xl (1280px)

**Mobile-First Adaptations**:
- Headers: Collapse to hamburger at md breakpoint
- Multi-column grids: Stack to single column below md
- Sidebars: Convert to slide-over/drawer below lg
- Footer: Stack columns vertically below md

## Animation & Interaction
**Minimal Motion Philosophy**: Use animation purposefully, never decoratively

**Approved Animations**:
- Page/modal transitions: 200ms fade + scale
- Dropdown/accordion: 150ms slide
- Button feedback: Immediate scale/color shift
- Loading states: Simple spinner or skeleton

**Prohibited**: Auto-playing carousels, parallax, excessive scroll effects

## Accessibility Standards
- Minimum touch targets: 44×44px
- Color contrast: WCAG AA minimum
- Keyboard navigation: Full support with visible focus states
- Screen reader: Semantic HTML, ARIA labels on interactive elements
- Skip links for main content

## Images
Include images decisively in hero sections for product/tool apps showing interface previews or results. Use authentic screenshots over generic stock imagery. Apply backdrop-blur-sm to any buttons overlaying hero images.

---

**Implementation Strategy**: Build shared components once, distribute via npm package or shared component library. Each app imports and composes them with app-specific content.