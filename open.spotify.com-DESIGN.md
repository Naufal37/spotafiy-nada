---
version: alpha
name: Open
description: |
  Spotify's design system embodies a dark, music-first aesthetic optimized for
  immersive listening experiences. The interface prioritizes content and
  playback controls over ornamental design, using a deep charcoal canvas
  (#121212) as the dominant surface. Bright, clean white text (#FFFFFF) ensures
  legibility and contrast against the dark backdrop. The system employs
  strategic use of color overlays and gradients—particularly warm earth tones
  and vibrant purples—to highlight editorial content and create visual hierarchy
  without cluttering the interface. Navigation remains subtle and secondary,
  allowing music and playlists to command attention. The design philosophy
  balances minimalism with expressiveness through typography scale, spacing
  precision, and carefully controlled elevation through surface color shifts
  rather than shadows.
source:
  url: "https://open.spotify.com/playlist/3DOAuSs58rWLETIeXGUyBN"
  pagesAnalyzed: 1
  extractedAt: 2026-11-22
  tokensMeasured: true
colors:
  primary: "#292929"
  canvas: "#121212"
  on-primary: "#B3B3B3"
  ink: "#FFFFFF"
  hairline: "#7C7C7C"
  accent-1: "#9E9EFF"
  neutral-1: "#000000"
  neutral-2: "#1F1F1F"
  neutral-3: "#555555"
typography:
  display:
    fontFamily: SpotifyMixUITitle
    fontSize: 72px
    fontWeight: 800
    letterSpacing: 0px
  heading:
    fontFamily: SpotifyMixUI
    fontSize: 16px
    fontWeight: 700
    letterSpacing: 0px
  body-xl:
    fontFamily: SpotifyMixUITitle
    fontSize: 24px
    fontWeight: 700
    letterSpacing: 0px
  body-lg:
    fontFamily: SpotifyMixUI
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: 0px
  body-md:
    fontFamily: SpotifyMixUI
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: 0px
  body-md-strong:
    fontFamily: SpotifyMixUI
    fontSize: 14px
    fontWeight: 700
    lineHeight: 1.5
    letterSpacing: 0px
  label:
    fontFamily: SpotifyMixUI
    fontSize: 13.3333px
    fontWeight: 400
    letterSpacing: 0px
  caption:
    fontFamily: SpotifyMixUI
    fontSize: 12px
    fontWeight: 400
    letterSpacing: 0px
rounded:
  none: 0px
  xs: 4px
  full: 9999px
spacing:
  xxs: 4px
  xs: 8px
  sm: 12px
  md: 16px
  lg: 20px
  xl: 24px
  xxl: 32px
  xxxl: 48px
  section: 64px
  band: 92px
borderWidths:
  thin: 1px
elevationStrategy: color-blocking
themes:
  derived: light   # the other theme is the site's measured palette
  light:
    bg: "#FBFBFB"
    surface: "#F1F1F1"
    surfaceRaised: "#E9E9E9"
    text: "#121212"
    textMuted: "#747474"
    border: "#D8D8D8"
    accent: "#292929"
    accentFg: "#FFFFFF"
    focusRing: "#292929"
    elevation: shadow
  dark:
    bg: "#121212"
    surface: "#111111"
    surfaceRaised: "#242424"
    text: "#FFFFFF"
    textMuted: "#ACACAC"
    border: "#7C7C7C"
    accent: "#666666"
    accentFg: "#FFFFFF"
    focusRing: "#292929"
    elevation: "border+surface"
gradients:
  - context: hero
    kind: linear
    value: "linear-gradient(in oklch, rgb(162, 154, 107), rgba(0, 0, 0, 0)), none"
  - context: section
    kind: linear
    value: "linear-gradient(90deg, rgb(175, 40, 150), rgb(80, 155, 245))"
  - context: section
    kind: linear
    value: "linear-gradient(in oklch, rgba(61, 53, 5, 0.7), rgba(0, 0, 0, 0)), none"
components:
  button-icon:
    textColor: "{colors.on-primary}"
    height: 48px
    padding: "12px 12px 12px 12px"
    fontSize: 16px
    fontFamily: SpotifyMixUI
    fontWeight: 400
    rounded: "50%"
    backgroundColor: "{colors.neutral-2}"
  button-icon-sm:
    typography: "{typography.label}"
    textColor: "{colors.on-primary}"
    height: 35px
    padding: "8px 8px 8px 8px"
    rounded: "{rounded.full}"
    backgroundColor: "{colors.neutral-2}"
  button-outline:
    textColor: "{colors.ink}"
    border: "1px solid {colors.hairline}"
    height: 32px
    padding: "4px 16px 4px 36px"
    fontSize: 14px
    fontFamily: SpotifyMixUI
    fontWeight: 700
    rounded: "{rounded.full}"
  button-text:
    typography: "{typography.heading}"
    textColor: "{colors.on-primary}"
    height: 48px
    rounded: "{rounded.full}"
  button-text-sm:
    textColor: "{colors.on-primary}"
    height: 32px
    fontSize: 14px
    fontFamily: SpotifyMixUI
    fontWeight: 700
    rounded: "{rounded.full}"
  badge-secondary:
    textColor: "{colors.ink}"
    height: 16px
    padding: "4px 4px 4px 4px"
    fontSize: 12px
    fontFamily: SpotifyMixUI
    fontWeight: 700
    rounded: "{rounded.xs}"
    backgroundColor: "rgba(255, 255, 255, 0.1)"
  navigation:
    textColor: "{colors.on-primary}"
    fontSize: 16px
    fontFamily: SpotifyMixUI
    fontWeight: 400
  link:
    textColor: "{colors.ink}"
    padding: "8px 8px 8px 8px"
    fontSize: 16px
    fontFamily: SpotifyMixUI
    fontWeight: 400
    rounded: "50%"
    backgroundColor: "{colors.primary}"
  link-sm:
    textColor: "{colors.ink}"
    fontSize: 16px
    fontFamily: SpotifyMixUI
    fontWeight: 400
states:
  other-hover:
    target: other
    state: hover
    textColor: "rgb(31, 150, 219)"
  other-focus:
    target: other
    state: focus
    outline: "{colors.neutral-1} solid 2px"
    outlineColor: "{colors.neutral-1}"
    outlineWidth: 2px
  link-focus:
    target: link
    state: focus
    outline: "{colors.neutral-1} solid 2px"
    outlineColor: "{colors.neutral-1}"
    outlineWidth: 2px
  link-hover:
    target: link
    state: hover
    textColor: "rgb(86, 86, 86)"
  button-hover:
    target: button
    state: hover
    opacity: 1
    textDecoration: underline
  other-disabled:
    target: other
    state: disabled
    opacity: 0.8
  button-active:
    target: button
    state: active
    textColor: "{colors.ink}"
    borderColor: "rgba(162, 192, 169, 0.5)"
    borderWidth: 1px
    backgroundColor: "rgb(44, 100, 21)"
  input-focus:
    target: input
    state: focus
    outline: "{colors.neutral-1} auto 1px"
    outlineColor: "{colors.neutral-1}"
    outlineWidth: 1px
  link-focus-visible:
    target: link
    state: focus-visible
    outline: "{colors.neutral-1} solid 2px"
    outlineColor: "{colors.neutral-1}"
    outlineWidth: 2px
  button-focus:
    target: button
    state: focus
    outline: "{colors.neutral-1} solid 2px"
    outlineColor: "{colors.neutral-1}"
    outlineWidth: 2px
breakpoints:
  - width: 375
    containerWidth: 63
    gridColumns: 3
    navLinksVisible: 31
    menuToggleVisible: true
    headingPx: 24
    bodyPx: 16
    sectionPaddingX: 20
  - width: 768
    containerWidth: 48
    gridColumns: 2
    navLinksVisible: 31
    menuToggleVisible: true
    headingPx: 24
    bodyPx: 16
    sectionPaddingX: 20
  - width: 1024
    containerWidth: 32
    gridColumns: 2
    navLinksVisible: 31
    menuToggleVisible: true
    headingPx: 32
    bodyPx: 16
    sectionPaddingX: 20
  - width: 1280
    containerWidth: 32
    gridColumns: 2
    navLinksVisible: 31
    menuToggleVisible: true
    headingPx: 48
    bodyPx: 16
    sectionPaddingX: 20
  - width: 1440
    containerWidth: 32
    gridColumns: 2
    navLinksVisible: 31
    menuToggleVisible: true
    headingPx: 48
    bodyPx: 16
    sectionPaddingX: 20
coverage:
  statesFound: 30
  gradientsFound: 3
  rolesUnassigned: 4
  archetypesUnnamed: 0
  archetypesDetected: 0
  responsiveMeasured: true
  stylesheetsBlocked: true
  semanticRampDeclared: false
---

# Design System Inspired by Spotify

## 1. Visual Theme & Atmosphere

Spotify's design system embodies a **dark, music-first aesthetic** optimized for immersive listening experiences. The interface prioritizes content and playback controls over ornamental design, using a deep charcoal canvas (`{colors.canvas}` — `#121212`) as the dominant surface. Bright, clean white text (`{colors.ink}` — `#FFFFFF`) ensures legibility and contrast against the dark backdrop. The system employs strategic use of color overlays and gradients—particularly warm earth tones and vibrant purples—to highlight editorial content and create visual hierarchy without cluttering the interface. Navigation remains subtle and secondary, allowing music and playlists to command attention. The design philosophy balances minimalism with expressiveness through typography scale, spacing precision, and carefully controlled elevation through surface color shifts rather than shadows.

**Key Characteristics**

- Deep, near-black canvas (`#121212`) with white typography for maximum contrast
- Accent colors used sparingly for call-to-action buttons and interactive highlights
- Pill-shaped and circular button forms (`{rounded.full}`) for a friendly, approachable feel
- Color-blocking for depth (surface color changes rather than shadows)
- Generous whitespace and consistent spacing grid for clarity
- Layered gradients on hero sections to create visual interest without transparency
- Icon-centric navigation with subtle text labels
- Mid-dark neutral accents (`{colors.on-primary}` — `#B3B3B3`) for secondary text and disabled states

## 2. Color Palette & Roles

### Primary
- **Primary / Brand** (`{colors.primary}` — `#292929`): Primary call-to-action fills, active states, and brand accent color throughout the interface

### Interactive
- **Accent (Decorative)** (`{colors.accent-1}` — `#9E9EFF`): Unassigned accent; used as decorative element in hero sections and gradients

### Neutral Scale
- **Canvas** (`{colors.canvas}` — `#121212`): Default page background and primary surface
- **Ink** (`{colors.ink}` — `#FFFFFF`): Primary text, headings, and high-contrast labels
- **On Primary** (`{colors.on-primary}` — `#B3B3B3`): Secondary text, metadata, and labels on brand surfaces
- **Hairline** (`{colors.hairline}` — `#7C7C7C`): 1px borders, dividers, and subtle separators

### Surface & Borders
- **Neutral Base** (`{colors.neutral-1}` — `#000000`): Deepest neutral, used in component backgrounds and button fills
- **Neutral Secondary** (`{colors.neutral-2}` — `#1F1F1F`): Elevated surface layer, slightly lighter than canvas
- **Neutral Tertiary** (`{colors.neutral-3}` — `#555555`): Mid-tone neutral for text hierarchy and secondary UI elements

## 3. Typography Rules

### Font Family

**Primary:** SpotifyMixUITitle (fallback: system-ui, -apple-system, sans-serif)
**Secondary:** SpotifyMixUI (fallback: system-ui, -apple-system, sans-serif)

### Hierarchy

| Role | Font | Size | Weight | Line Height | Letter Spacing | Notes |
|------|------|------|--------|-------------|----------------|-------|
| Display | SpotifyMixUITitle | 72px | 800 | Not measured | 0px | Hero headings and large titles |
| Body XL | SpotifyMixUITitle | 24px | 700 | Not measured | 0px | Large prominent text |
| Heading | SpotifyMixUI | 16px | 700 | Not measured | 0px | Section headings and subheadings |
| Label | SpotifyMixUI | 13.33px | 400 | Not measured | 0px | Form labels and UI metadata |
| Body MD | SpotifyMixUI | 14px | 400 | 1.5 | 0px | Body copy and standard text |
| Body MD Strong | SpotifyMixUI | 14px | 700 | 1.5 | 0px | Emphasized body text and bold labels |
| Body LG | SpotifyMixUI | 16px | 400 | 1.5 | 0px | Larger body text for prominence |
| Caption | SpotifyMixUI | 12px | 400 | Not measured | 0px | Small metadata, timestamps, and helper text |

### Principles

- **Contrast-first**: White text on dark backgrounds ensures readability and reduces eye strain during extended listening sessions
- **Weight hierarchy**: Bold weights (700, 800) signal importance; regular (400) weights maintain visual calm
- **Minimal decoration**: No tracking adjustments or letter-spacing manipulation; purely functional typography
- **Generous line-height**: 1.5 line height on body text improves legibility and breathing room
- **Display scale is bold**: Large display text uses maximum weight (800) to command attention and establish hierarchy

## 4. Component Stylings

### Buttons

**Primary (Icon)**
- Background: `{colors.neutral-2}` (`#1F1F1F`)
- Text color: `{colors.on-primary}` (`#B3B3B3`)
- Padding: `{spacing.sm}` (12px) on all sides
- Border radius: `{rounded.full}` (9999px)
- Width: 48px | Height: 48px
- Font: `{typography.heading}` (16px, weight 700)
- Box shadow: none
- Hover: opacity 1, text-decoration underline
- Focus: `2px solid {colors.neutral-1}` outline

**Primary (Icon Small)**
- Background: `{colors.neutral-2}` (`#1F1F1F`)
- Text color: `{colors.on-primary}` (`#B3B3B3`)
- Padding: `{spacing.xxs}` (8px) on all sides
- Border radius: `{rounded.full}` (9999px)
- Width: 35px | Height: 35px
- Font: `{typography.label}` (13.33px, weight 400)
- Box shadow: none

**Secondary (Outline)**
- Background: transparent
- Text color: `{colors.ink}` (`#FFFFFF`)
- Padding: `{spacing.xxs}` (4px) `{spacing.md}` (16px) `{spacing.xxs}` (4px) `{spacing.md}` (36px)
- Border: `{thin}` (1px) solid `{colors.hairline}` (`#7C7C7C`)
- Border radius: `{rounded.full}` (9999px)
- Width: 102px | Height: 32px
- Font: `{typography.body-md-strong}` (14px, weight 700)
- Box shadow: none
- Hover: color `#FFFFFF`, border-color `#1E96DB`, background-color `#1E96DB`
- Focus: `2px solid {colors.neutral-1}` outline

**Tertiary (Text)**
- Background: transparent
- Text color: `{colors.on-primary}` (`#B3B3B3`)
- Padding: 0px
- Border: none
- Border radius: `{rounded.full}` (9999px)
- Width: 153px | Height: 48px
- Font: `{typography.body-lg}` (16px, weight 700)
- Box shadow: none
- Hover: opacity 0.9

**Tertiary (Text Small)**
- Background: transparent
- Text color: `{colors.on-primary}` (`#B3B3B3`)
- Padding: 0px
- Border: none
- Border radius: `{rounded.full}` (9999px)
- Width: 129px | Height: 32px
- Font: `{typography.body-md-strong}` (14px, weight 700)
- Box shadow: none

### Cards & Containers

**List Row**
- Background: `{colors.canvas}` (`#121212`)
- Text color: `{colors.ink}` (`#FFFFFF`)
- Border: none
- Border radius: `{rounded.none}` (0px)
- Padding: variable row padding with column structure
- Metadata text color: `{colors.on-primary}` (`#B3B3B3`)
- Font: `{typography.body-md}` (14px, weight 400)

**Playlist Hero Section**
- Background: `linear-gradient(in oklch, rgb(162, 154, 107), rgba(0, 0, 0, 0)), none`
- Text color: `{colors.ink}` (`#FFFFFF`)
- Heading: `{typography.display}` (72px, weight 800)
- Subtext: `{typography.body-md}` (14px, weight 400) in `{colors.on-primary}` (`#B3B3B3`)

### Inputs & Forms

**Text Input**
- Background: `{colors.canvas}` (`#121212`)
- Text color: `{colors.ink}` (`#FFFFFF`)
- Border: `{rounded.none}` (0px)
- Border radius: `{rounded.none}` (0px)
- Padding: variable
- Font: `{typography.label}` (13.33px, weight 400)
- Focus: `1px solid {colors.neutral-1}` outline, border-color `#000000`
- Placeholder text: `{colors.on-primary}` (`#B3B3B3`)

**Search Field (Styled)**
- Placeholder: "What do you want to play?"
- Padding: `{spacing.md}` (16px) horizontally
- Font: `{typography.body-md}` (14px, weight 400)
- Background: `{colors.neutral-2}` (`#1F1F1F`)
- Border radius: `{rounded.full}` (9999px)
- Text color: `{colors.ink}` (`#FFFFFF`)

### Navigation

**Sidebar Navigation**
- Background: transparent
- Width: 331px
- Height: 754px (measured)
- Text color: `{colors.on-primary}` (`#B3B3B3`)
- Font: `{typography.body-lg}` (16px, weight 400)
- Links: underline on hover
- Active state: color shifts to `#1F96DB`
- Section padding: `{spacing.md}` (16px) vertical

**Top Navigation Bar**
- Background: `{colors.canvas}` (`#121212`)
- Height: 64px (standard)
- Text color: `{colors.ink}` (`#FFFFFF`)
- Links: 16px weight 400
- Hover: color `#1F96DB`, text-decoration underline

### Badges

**Secondary Badge**
- Background: `rgba(255, 255, 255, 0.1)`
- Text color: `{colors.ink}` (`#FFFFFF`)
- Padding: `{spacing.xxs}` (4px) on all sides
- Border: none
- Border radius: `{rounded.xs}` (4px)
- Width: 16px | Height: 16px
- Font: `{typography.caption}` (12px, weight 700)
- Box shadow: none

### Links

**Link (Icon)**
- Background: `{colors.primary}` (`#292929`)
- Text color: `{colors.ink}` (`#FFFFFF`)
- Padding: `{spacing.xs}` (8px) on all sides
- Border radius: `{rounded.full}` (9999px)
- Width: 40px | Height: 40px
- Font: `{typography.body-lg}` (16px, weight 400)
- Hover: color `#FFFFFF`, background-color `#FFFFFF`
- Focus: `2px solid {colors.neutral-1}` outline

**Link (Text)**
- Background: transparent
- Text color: `{colors.ink}` (`#FFFFFF`)
- Padding: 0px
- Border: none
- Font: `{typography.body-lg}` (16px, weight 400)
- Hover: color `#565656`, text-decoration none
- Focus: `2px solid {colors.neutral-1}` outline

### Footer

**Default Footer**
- Background: transparent
- Text color: `{colors.on-primary}` (`#B3B3B3`)
- Font: `{typography.body-lg}` (16px, weight 400)
- Width: 1045px
- Height: 421px (measured)
- Links: color `#FFFFFF`, hover underline
- Padding: `{spacing.lg}` (20px) horizontally, `{spacing.xxxl}` (48px) vertically

## 5. Layout Principles

### Spacing System

Base unit: **4px**

Scale progression:
- `{spacing.xxs}` = 4px — micro spacing, icon padding, tight button groups
- `{spacing.xs}` = 8px — small gaps, inline element spacing
- `{spacing.sm}` = 12px — component internal padding, light breathing room
- `{spacing.md}` = 16px — standard padding, section dividers, medium gaps
- `{spacing.lg}` = 20px — section horizontal padding, navigation gaps
- `{spacing.xl}` = 24px — larger groupings, card spacing
- `{spacing.xxl}` = 32px — major section breaks
- `{spacing.xxxl}` = 48px — footer spacing, large whitespace
- `{spacing.section}` = 64px — full-width section separation
- `{spacing.band}` = 92px — hero section bottom padding, promotional bands

### Grid & Container

- **Max width:** No hard max width; layout is fluid and left-aligned with sidebar
- **Sidebar navigation:** 331px fixed width on desktop, collapsible on mobile
- **Main content column:** Responsive; 63px at 375px, 48px at 768px, 32px at 1024px+
- **Grid columns:** 2–3 column flexible layout depending on content type (playlists, search results)
- **Section pattern:** Full-width bands with internal padding of `{spacing.lg}` (20px) horizontally

### Whitespace Philosophy

Spotify's layout prioritizes **generous breathing room around content**. Large displays and titles are given significant vertical space, and playback controls are isolated with breathing room. Sidebar spacing is relaxed with `{spacing.md}` (16px) gaps between sections. The hero section uses maximum `{spacing.band}` (92px) bottom padding to separate content hierarchy. Empty states (like "Create your first playlist") use centered, vertically-stacked layouts with ample whitespace to guide user attention.

### Border Radius Scale

- **Sharp** (`{rounded.none}` — 0px): Modals, inputs, list rows, full-width containers
- **Slight** (`{rounded.xs}` — 4px): Image thumbnails, badges
- **Pill/Circular** (`{rounded.full}` — 9999px): All button styles, search fields, icon buttons, link containers

### Border Widths

- **Thin** (`1px`): Used on outline buttons, hairline borders, focus outlines; standard divider thickness for `{colors.hairline}` elements

## 6. Depth & Elevation

**Elevation Strategy: Color-Blocking**

Spotify's design system achieves depth through **surface color variation rather than shadows**. Each layer is defined by a distinct background color shift:

| Level | Treatment | Use |
|-------|-----------|-----|
| Base (Canvas) | `#121212` | Default page background, primary reading surface |
| Elevated | `#1F1F1F` | Search bar, button backgrounds, secondary surfaces |
| Accent Layer | `#292929` | Primary brand accent, link containers, active states |
| Deepest | `#000000` | Icon button fills, maximum depth accent |

**Shadow Philosophy:** The system uses **no drop shadows**. Visual hierarchy is achieved through background color shifts and typography weight/scale rather than simulated depth. This creates a flat, modern aesthetic that feels lightweight and reduces visual noise.

### Opacity Levels

- **Standard opacity:** 1.0 (100%) — all interactive and content elements
- **Reduced opacity:** 0.3 (30%) — disabled states, secondary backgrounds (e.g., badge backgrounds `rgba(255, 255, 255, 0.1)`)
- **Hover opacity:** 0.9 (90%) — subtle button hover dimming on secondary buttons

### Z-index / Layering

| Layer | Z-index | Context |
|-------|---------|---------|
| Base | 1–4 | Standard page content, cards, components |
| Elevated | 5–6 | Modals, overlays, dropdown menus |
| Sticky/Fixed | 100 | Top navigation bar, persistent sidebar |

## 7. Do's and Don'ts

### Do

- **Use the color-blocking strategy** for depth: shift surface color (`#1F1F1F`, `#292929`) instead of adding shadows
- **Maintain high contrast** between text and background; `{colors.ink}` (`#FFFFFF`) on `{colors.canvas}` (`#121212`) is the standard
- **Use pill-shaped buttons** (`{rounded.full}` — 9999px) for all primary interactive elements (buttons, search, links)
- **Respect the spacing grid**: use multiples of `{spacing.xs}` (8px) for consistent alignment and rhythm
- **Employ generous whitespace** around headings and CTAs to establish visual hierarchy
- **Keep secondary text in** `{colors.on-primary}` (`#B3B3B3`) for metadata, timestamps, and helper text
- **Use `{colors.hairline}`** (`#7C7C7C`) for 1px dividers and subtle borders
- **Apply focus outlines** as `2px solid {colors.neutral-1}` on all interactive elements for accessibility
- **Layer gradients for hero sections** using the provided oklch and RGB gradient syntax for editorial impact
- **Keep buttons simple**: minimal padding, no shadows, rely on color and shape for recognition

### Don't

- **Don't use drop shadows**; the system does not employ them. Use only color-blocking and opacity shifts
- **Don't apply sharp corners** (`{rounded.none}` — 0px) to interactive buttons; pill-shaped (`{rounded.full}`) is the brand standard
- **Don't use pure black text** (`#000000`) on canvas (`#121212`); instead use `{colors.ink}` (`#FFFFFF`) for legibility
- **Don't create semantic color ramps** (error red, success green, warning yellow); Spotify does not expose these roles
- **Don't add decorative strokes** or thick borders to components; `{thin}` (1px) is the only border width in use
- **Don't exceed the padding scale** (xxs–xxxl); custom values break consistency
- **Don't ignore focus states**: all interactive elements must have a `2px solid {colors.neutral-1}` outline on :focus
- **Don't apply background color to text links**; they remain transparent until hover
- **Don't use the accent color** (`{colors.accent-1}` — `#9E9EFF`) for functional UI; reserve it for decorative gradients
- **Don't center-align body copy**; content should be left-aligned for readability
- **Don't add extra opacity layers**; only 1.0, 0.9, and 0.3 opacity levels exist in the system

## 8. Responsive Behavior

### Breakpoints

| Breakpoint | Viewport Width | Sidebar Visible | Content Padding-X | Largest Heading | Body Font | Key Changes |
|---|---|---|---|---|---|---|
| Small (Mobile) | 375px | Yes (collapsible) | `{spacing.lg}` (20px) | 24px | 16px | Single column, constrained width, full-width cards |
| Medium (Tablet) | 768px | Yes (collapsible) | `{spacing.lg}` (20px) | 24px | 16px | 2-column layout begins, reduced spacing on sidebar |
| Large (Desktop) | 1024px | Yes (fixed) | `{spacing.lg}` (20px) | 32px | 16px | 2-column flexible content grid, stable navigation |
| Extra Large (Desktop+) | 1280px+ | Yes (fixed) | `{spacing.lg}` (20px) | 48px | 16px | Maximum heading scale, full-width playlists, extended content |

### Touch Targets

- **Minimum interactive size:** 48px × 48px (measured on icon buttons)
- **Small interactive elements:** 32px × 32px minimum (measured on small icon buttons)
- **Link/button padding:** `{spacing.sm}` (12px) or greater on all sides for comfortable tap zones
- **Spacing between touch targets:** `{spacing.xs}` (8px) minimum to prevent accidental activation

### Collapsing Strategy

- **Mobile (≤768px):** Sidebar navigation collapses behind a toggle menu; main content expands to fill available width
- **Navigation links:** Remain visible at all breakpoints (31 links per measurement) but are reorganized vertically on mobile
- **Search bar:** Remains full-width and prominent across all breakpoints
- **Hero sections:** Scaling is proportional; heading sizes adjust from 24px (mobile) to 48px (desktop+)
- **Card grids:** Reflow from 3 columns → 2 columns → 1 column as viewport narrows
- **Footer:** Maintained below all breakpoints but reorganizes from multi-column to single column on mobile

## 9. Agent Prompt Guide

### Quick Color Reference

- **Primary / Brand CTA:** `{colors.primary}` (`#292929`) — Active states, brand accent
- **Canvas / Background:** `{colors.canvas}` (`#121212`) — Default page surface
- **Ink / Heading Text:** `{colors.ink}` (`#FFFFFF`) — Primary text and headings
- **Secondary Text:** `{colors.on-primary}` (`#B3B3B3`) — Metadata, labels, disabled text
- **Elevated Surface:** `{colors.neutral-2}` (`#1F1F1F`) — Search bar, secondary backgrounds
- **Deepest Neutral:** `{colors.neutral-1}` (`#000000`) — Icon button fills, maximum depth
- **Borders & Dividers:** `{colors.hairline}` (`#7C7C7C`) — 1px hairline strokes
- **Decorative Accent:** `{colors.accent-1}` (`#9E9EFF`) — Hero gradients only

### Iteration Guide

1. **Start with color-blocking, not shadows.** Every layer shift uses a background color change (`#121212` → `#1F1F1F` → `#292929` → `#000000`). Never add box-shadow.

2. **Buttons are always pill-shaped** (`{rounded.full}` — 9999px). Use these variants: icon (48px × 48px), icon-sm (35px × 35px), outline (secondary), text (tertiary).

3. **Typography has 7 role-based sizes**, measured exactly. Use `{typography.display}` (72px bold) for heroes, `{typography.body-md}` (14px regular) for body, `{typography.caption}` (12px) for metadata. Never deviate from the table.

4. **Spacing grid is strict**: xxs (4px), xs (8px), sm (12px), md (16px), lg (20px), xl (24px), xxl (32px), xxxl (48px), section (64px). All padding and margins must align to this scale.

5. **Focus outlines are mandatory**: `2px solid #000000` on all interactive elements (:focus, :focus-visible). No exceptions.

6. **Secondary text is always** `#B3B3B3` (`{colors.on-primary}`). Never use lighter or darker grays for labels, metadata, or disabled states.

7. **Opacity scale is limited**: 1.0 (default), 0.9 (hover), 0.3 (disabled/overlay). No intermediate values.

8. **Border radius is binary per role**: 0px (sharp: inputs, modals, lists) or 9999px (pill: buttons, search, links). The 4px radius applies only to image thumbnails and badges.

9. **Hero sections use oklch gradients** as verbatim CSS; do not approximate or convert color spaces. Example: `linear-gradient(in oklch, rgb(162, 154, 107), rgba(0, 0, 0, 0)), none`.

10. **No semantic status colors exist.** The system has no error red, success green, or warning yellow. If needed, note this gap to the user.

## 10. Known Gaps

- **Interaction states:** Only explicit states present in the extraction are documented (hover, focus, active, disabled). No states beyond these are covered.
- **Semantic color ramp:** The site declares no error/success/warning/info status colors; no semantic palette exists. Any status indicator implementation must be custom.
- **Shadow system:** No elevation shadows are used; this is a color-blocking system exclusively. Measurement could not extract shadow parameters because none are applied.
- **Line-height on display/heading sizes:** Only `{typography.body-md}` and `{typography.body-lg}` have measured line-height (1.5). Display and heading line-height was not extracted and should not be assumed.
- **Responsive imagery and scaleability:** Only viewport and breakpoint widths were measured; the behavior of images, aspect ratios, and picture elements was not extracted.
- **Animation and motion:** No transition durations, easing functions, or animation timings are documented. Only static CSS properties were extracted.
- **Cross-origin stylesheets:** Some stylesheets may have been blocked due to CORS; additional component states or utility classes may exist but were not visible.
- **Surfaces behind authentication:** The design system is based on the public playlist page only. User dashboard, premium features, and account settings were not analyzed.
- **Decorative color** `{colors.accent-1}` (`#9E9EFF`) has no measured functional role; it is used only in hero gradients and was not assigned a semantic purpose.
- **4 unassigned neutral colors** (`{colors.neutral-1}`, `{colors.neutral-2}`, `{colors.neutral-3}`, and one accent) have limited role evidence; their primary uses are component backgrounds and gradients, not full-system semantics.
- **Dark mode variant:** Only one theme (dark) was measured. No light-mode or theme-switching system is documented.