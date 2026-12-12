---
version: alpha
name: Music
description: |
  YouTube Music's design system embodies a dark, immersive aesthetic built for
  extended listening sessions. The interface prioritizes content discovery and
  playback control through a carefully balanced use of deep blacks, subtle
  neutrals, and high-contrast text. The visual language is purposefully
  minimal—clean lines, sparse ornamentation, and generous whitespace create a
  gallery-like environment where music and metadata take center stage. The brand
  accent (#F1F1F1) functions as an interactive beacon, drawing attention to
  primary actions and brand moments against the dominant dark canvas. Typography
  is purposeful and measured, with a clear hierarchy that guides users from
  navigation through detailed metadata. The overall experience feels premium yet
  accessible, with an emphasis on readability and tactile feedback.
source:
  url: "https://music.youtube.com/"
  pagesAnalyzed: 1
  extractedAt: 2026-12-12
  tokensMeasured: true
colors:
  primary: "#F1F1F1"
  canvas: "#030303"
  on-primary: "#222222"
  ink: "#FFFFFF"
  body: "#AAAAAA"
  neutral-1: "#9B9B9B"
  neutral-2: "#0F0F0F"
typography:
  heading-md:
    fontFamily: "YouTube Sans"
    fontSize: 34px
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: 0px
  heading-sm:
    fontFamily: Roboto
    fontSize: 15px
    fontWeight: 700
    letterSpacing: 0px
  body-md:
    fontFamily: Roboto
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: 0px
  body-md-loose:
    fontFamily: Roboto
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: 0px
  body-md-uppercase:
    fontFamily: Roboto
    fontSize: 16px
    fontWeight: 400
    letterSpacing: 0px
    textTransform: uppercase
  body-md-strong:
    fontFamily: Roboto
    fontSize: 16px
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: 0px
  body-sm:
    fontFamily: Roboto
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.43
    letterSpacing: 0px
  body-sm-tight:
    fontFamily: Roboto
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: 0px
  button:
    fontFamily: Roboto
    fontSize: 14px
    fontWeight: 500
    lineHeight: 2.57
    letterSpacing: 0px
  label:
    fontFamily: Roboto
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.38
    letterSpacing: 0px
  caption:
    fontFamily: Roboto
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: 0px
rounded:
  none: 0px
  xs: 8px
  full: 9999px
spacing:
  xxs: 8px
  xs: 16px
  sm: 24px
  md: 32px
  lg: 64px
  xl: 100px
  xxl: 108px
  xxxl: 112px
  section: 120px
elevationStrategy: color-blocking
themes:
  derived: light   # the other theme is the site's measured palette
  light:
    bg: "#FBFBFB"
    surface: "#F1F1F1"
    surfaceRaised: "#E9E9E9"
    text: "#1C1C1C"
    textMuted: "#707070"
    border: "#D8D8D8"
    accent: "#6C6C6C"
    accentFg: "#FFFFFF"
    focusRing: "#8B8B8B"
    elevation: shadow
  dark:
    bg: "#030303"
    surface: "#030303"
    surfaceRaised: "#171717"
    text: "#FFFFFF"
    textMuted: "#AAAAAA"
    border: "#212121"
    accent: "#F1F1F1"
    accentFg: "#0B0B0C"
    focusRing: "#F1F1F1"
    elevation: "border+surface"
gradients:
  - context: hero
    kind: linear
    value: "linear-gradient(rgba(0, 0, 0, 0.6), rgb(3, 3, 3))"
  - context: section
    kind: linear
    value: "linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0), rgba(0, 0, 0, 0))"
components:
  button-secondary:
    typography: "{typography.button}"
    textColor: "{colors.primary}"
    height: 36px
    padding: "0px 16px 0px 16px"
    rounded: 18px
    backgroundColor: "rgba(255, 255, 255, 0.1)"
  button-secondary-2:
    typography: "{typography.body-sm}"
    textColor: "{colors.ink}"
    height: 36px
    rounded: "{rounded.xs}"
    backgroundColor: "rgba(255, 255, 255, 0.1)"
  button-primary:
    textColor: "{colors.neutral-2}"
    height: 32px
    padding: "0px 16px 0px 16px"
    fontSize: 14px
    fontFamily: Roboto
    fontWeight: 500
    lineHeight: 1.43
    rounded: 16px
    backgroundColor: "{colors.primary}"
  button-primary-lg:
    typography: "{typography.button}"
    textColor: "{colors.neutral-2}"
    height: 36px
    padding: "0px 16px 0px 16px"
    rounded: 18px
    backgroundColor: "{colors.primary}"
  button-outline:
    typography: "{typography.button}"
    textColor: "{colors.primary}"
    border: "1px solid rgba(255, 255, 255, 0.2)"
    height: 36px
    padding: "0px 15px 0px 15px"
    rounded: 18px
  button-icon:
    textColor: "{colors.primary}"
    height: 48px
    fontSize: 10px
    fontFamily: Roboto
    fontWeight: 400
  navigation:
    textColor: "{colors.ink}"
    height: 64px
    fontSize: 10px
    fontFamily: Roboto
    fontWeight: 400
  link:
    typography: "{typography.body-md-strong}"
    textColor: "{colors.ink}"
  link-sm:
    typography: "{typography.body-md}"
    textColor: "rgba(255, 255, 255, 0.7)"
states:
  other-hover:
    target: other
    state: hover
    opacity: 1
  other-active:
    target: other
    state: active
    borderColor: transparent
  other-focus-visible:
    target: other
    state: focus-visible
    outline: none
  other-focus:
    target: other
    state: focus
    rounded: 2px
  button-disabled:
    target: button
    state: disabled
    opacity: 0.4
  nav-focus:
    target: nav
    state: focus
    outline: none
  button-focus:
    target: button
    state: focus
    outline: none
  link-focus:
    target: link
    state: focus
    backgroundColor: transparent
  button-hover:
    target: button
    state: hover
    textDecoration: underline
breakpoints:
  - width: 375
    containerWidth: 1920
    gridColumns: 0
    navLinksVisible: 3
    menuToggleVisible: true
    headingPx: 15
    bodyPx: 10
    sectionPaddingX: 0
  - width: 768
    containerWidth: 1920
    gridColumns: 0
    navLinksVisible: 2
    menuToggleVisible: true
    headingPx: 15
    bodyPx: 10
    sectionPaddingX: 0
  - width: 1024
    containerWidth: 1920
    gridColumns: 1
    navLinksVisible: 2
    menuToggleVisible: true
    headingPx: 15
    bodyPx: 10
    sectionPaddingX: 0
  - width: 1280
    containerWidth: 40
    gridColumns: 5
    navLinksVisible: 2
    menuToggleVisible: true
    headingPx: 15
    bodyPx: 10
    sectionPaddingX: 0
  - width: 1440
    containerWidth: 40
    gridColumns: 5
    navLinksVisible: 2
    menuToggleVisible: true
    headingPx: 15
    bodyPx: 10
    sectionPaddingX: 0
coverage:
  statesFound: 61
  gradientsFound: 2
  rolesUnassigned: 2
  archetypesUnnamed: 0
  archetypesDetected: 0
  responsiveMeasured: true
  stylesheetsBlocked: true
  semanticRampDeclared: false
---

# Design System Inspired by YouTube Music

## 1. Visual Theme & Atmosphere

YouTube Music's design system embodies a dark, immersive aesthetic built for extended listening sessions. The interface prioritizes content discovery and playback control through a carefully balanced use of deep blacks, subtle neutrals, and high-contrast text. The visual language is purposefully minimal—clean lines, sparse ornamentation, and generous whitespace create a gallery-like environment where music and metadata take center stage. The brand accent (`{colors.primary}` — `#F1F1F1`) functions as an interactive beacon, drawing attention to primary actions and brand moments against the dominant dark canvas. Typography is purposeful and measured, with a clear hierarchy that guides users from navigation through detailed metadata. The overall experience feels premium yet accessible, with an emphasis on readability and tactile feedback.

**Key Characteristics:**
- Deep, almost pure black canvas (`#030303`) creates an immersive, gallery-like backdrop
- High-contrast white text (`#FFFFFF`) ensures readability and visual prominence
- Muted secondary text (`#AAAAAA`) maintains visual hierarchy without competing for attention
- Light gray primary accent (`#F1F1F1`) used strategically for CTAs and brand moments
- Sharp, angular interfaces with minimal rounding—most components use `{rounded.none}` or small `{rounded.xs}` radii
- Extensive use of opacity and transparent overlays for subtle depth and modal experiences
- No shadows; depth comes from color-blocking and transparent layering instead

## 2. Color Palette & Roles

### Primary
- **Primary / Brand** (`{colors.primary}` — `#F1F1F1`): Primary call-to-action fills, active states, and brand accent moments. Signals interactivity and user agency across buttons, toggles, and highlighted navigation elements.

### Neutral Scale
- **Canvas** (`{colors.canvas}` — `#030303`): Default page background and primary surface. The dominant color that establishes the dark, immersive listening environment.
- **Ink** (`{colors.ink}` — `#FFFFFF`): Primary headings, navigation labels, and high-priority text. Maximum contrast for readability.
- **Body** (`{colors.body}` — `#AAAAAA`): Secondary text, descriptions, and supporting copy. Provides visual hierarchy without competing with primary text.
- **On Primary** (`{colors.on-primary}` — `#222222`): Text color applied over brand surfaces (the `#F1F1F1` primary accent). Ensures contrast and legibility when placed on light backgrounds.

### Neutral (Decorative / Unassigned)
- **Neutral Decorative 1** (`{colors.neutral-1}` — `#9B9B9B`): Decorative or contextual use; no measured semantic role.
- **Neutral Decorative 2** (`{colors.neutral-2}` — `#0F0F0F`): Decorative or contextual use; no measured semantic role.

## 3. Typography Rules

### Font Family
**Primary:** Roboto (https://fonts.googleapis.com/css?family=Roboto:500,300,700,400)
Fallback stack: `Roboto, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`

**Display / Heading Font:** YouTube Sans (https://fonts.googleapis.com/css?family=Roboto:500,300,700,400)
Fallback stack: `YouTube Sans, Roboto, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`

### Hierarchy

| Role | Font | Size | Weight | Line Height | Letter Spacing | Notes |
|---|---|---|---|---|---|---|
| Display / Hero Heading | YouTube Sans | 34px | 700 | 1.2 | 0px | `{typography.heading-md}` — Large, bold hero text; measured on main headings. |
| Subsection Heading | Roboto | 15px | 700 | (not measured) | 0px | `{typography.heading-sm}` — Secondary headings for sections and categories. |
| Body Strong (links) | Roboto | 16px | 500 | 1.2 | 0px | `{typography.body-md-strong}` — Emphasized body text and default link styling. |
| Body Standard | Roboto | 16px | 400 | 1.2 | 0px | `{typography.body-md}` — Primary running copy and descriptions. |
| Body Loose | Roboto | 16px | 400 | 1.5 | 0px | `{typography.body-md-loose}` — Body text with increased line height for spacing. |
| Body Uppercase | Roboto | 16px | 400 | (not measured) | 0px | `{typography.body-md-uppercase}` — Body text with `text-transform: uppercase` applied. |
| Body Small | Roboto | 14px | 400 | 1.43 | 0px | `{typography.body-sm}` — Smaller supporting text and metadata. |
| Body Small Tight | Roboto | 14px | 400 | 1.4 | 0px | `{typography.body-sm-tight}` — Compact smaller text with tighter line height. |
| Button Label | Roboto | 14px | 500 | 2.57 | 0px | `{typography.button}` — Interactive button text; note the tall line height. |
| Form Label | Roboto | 16px | 400 | 1.38 | 0px | `{typography.label}` — Input field labels and form annotations. |
| Caption / Small | Roboto | 12px | 400 | 1.5 | 0px | `{typography.caption}` — Smallest text for captions, timestamps, and metadata. |

### Principles
- **Purposeful contrast**: Weights and sizes are used sparingly to create clear hierarchy without visual noise.
- **Generous line height**: Larger line heights (1.2 to 1.5) support readability in a dark theme and reduce eye strain during extended listening.
- **Minimal letter spacing**: All roles use 0px letter spacing for a compact, contemporary feel.
- **Font weight restraint**: Only three weights (400, 500, 700) are deployed; this limits complexity and ensures consistency.
- **Scale progression**: Each typographic role has a distinct purpose; there is no generic "body" that doubles for multiple uses.

## 4. Component Stylings

### Buttons

#### Primary Button
- **Background:** `rgb(241, 241, 241)` (`{colors.primary}`)
- **Text Color:** `rgb(15, 15, 15)` (`{colors.on-primary}`)
- **Padding:** `0px 16px`
- **Height:** `32px` (small variant) or `36px` (large variant)
- **Font Size:** `14px` (`{typography.button}`)
- **Font Weight:** `500`
- **Border Radius:** `{rounded.none}` (0px) or `16px`–`18px` depending on variant
- **Border:** `0px none`
- **Box Shadow:** `none`
- **Cursor:** `pointer`
- **Line Height:** `20px` (small) or `36px` (large)

#### Secondary Button (Transparent with Border)
- **Background:** `rgba(0, 0, 0, 0)` (transparent)
- **Text Color:** `rgb(241, 241, 241)` (`{colors.primary}`)
- **Border:** `1px solid rgba(255, 255, 255, 0.2)`
- **Padding:** `0px 15px`
- **Height:** `36px`
- **Font Size:** `14px`
- **Font Weight:** `500`
- **Border Radius:** `18px` (`{rounded.full}` pill-shaped variant)
- **Box Shadow:** `none`
- **Line Height:** `36px`

#### Secondary Button (Opaque Fill)
- **Background:** `rgba(255, 255, 255, 0.1)` (semi-transparent white)
- **Text Color:** `rgb(241, 241, 241)` (`{colors.primary}`)
- **Padding:** `0px 16px`
- **Height:** `36px`
- **Font Size:** `14px`
- **Font Weight:** `500`
- **Border:** `0px none`
- **Border Radius:** `18px` (`{rounded.full}` pill-shaped)
- **Box Shadow:** `none`
- **Line Height:** `36px`
- **Width:** `192px` (measured variant)

#### Secondary Button Compact
- **Background:** `rgba(255, 255, 255, 0.1)`
- **Text Color:** `rgb(255, 255, 255)` (`{colors.ink}`)
- **Padding:** `0px` (no padding; size from height alone)
- **Height:** `36px`
- **Font Size:** `14px`
- **Font Weight:** `400`
- **Border:** `0px none`
- **Border Radius:** `{rounded.xs}` (8px)
- **Box Shadow:** `none`
- **Line Height:** `20px`
- **Width:** `85px` (measured compact variant)

#### Icon Button
- **Background:** `rgba(0, 0, 0, 0)` (transparent)
- **Text Color:** `rgb(241, 241, 241)` (`{colors.primary}`)
- **Width & Height:** `48px` (square, icon-only)
- **Padding:** `0px`
- **Border:** `0px none`
- **Border Radius:** `{rounded.none}` (0px)
- **Font Size:** `10px`
- **Font Weight:** `400`
- **Line Height:** `normal`
- **Box Shadow:** `none`

#### Button States
- **Hover:** Background lightens or becomes more opaque; text color may shift to accent; opacity transitions applied.
- **Active:** Background may darken or scale slightly; interactive feedback.
- **Disabled:** Opacity reduced to `0.4`, cursor becomes `not-allowed`.
- **Focus:** Outline applied (varies by button type; some use `2px solid` accent color).

### Navigation

#### Default Navigation Bar
- **Background:** `rgba(0, 0, 0, 0)` (transparent)
- **Height:** `64px`
- **Width:** `1428px` (measured; likely full container)
- **Padding:** `0px`
- **Border:** `0px none`
- **Display:** Flex or grid-based layout for horizontal link arrangement
- **Text Color:** `rgb(255, 255, 255)` (`{colors.ink}`)
- **Font Size:** `10px` (measured; likely icon or small label)
- **Font Weight:** `400`
- **Border Radius:** `{rounded.none}` (0px)
- **Box Shadow:** `none`

#### Navigation Links
- **Default Link:** `rgb(255, 255, 255)` text, 16px, weight 500, line-height 1.2 (`{typography.body-md-strong}`)
- **Secondary Link (Subdued):** `rgba(255, 255, 255, 0.7)` text, 16px, weight 400, line-height 1.2 (`{typography.body-md-loose}`)
- **Hover State:** Text color shifts to accent or becomes brighter; background may show subtle highlight.
- **Focus State:** Outline applied (browser-dependent or system-defined).

### Cards & Containers

**General Container Styling:**
- **Background:** Typically `{colors.canvas}` (`#030303`) or slightly lighter surface (`{colors.neutral-2}` — `#0F0F0F`)
- **Border:** `0px none` (no visible stroke in most cases)
- **Border Radius:** `{rounded.none}` (0px) for sharp layouts; `{rounded.xs}` (8px) for card-style containers if used
- **Padding:** Varies by context; typically `{spacing.xs}` (16px) to `{spacing.sm}` (24px)
- **Box Shadow:** `none` (depth from color-blocking only)
- **Text Color:** `{colors.ink}` (`#FFFFFF`) for headings; `{colors.body}` (`#AAAAAA`) for secondary text

**Search/Input Containers:**
- **Background:** `rgba(0, 0, 0, 0)` (transparent) or slight tint
- **Border:** Optional subtle stroke; transparency or low-opacity color
- **Padding:** Minimal internal spacing for compact appearance

### Inputs & Forms

#### Text Input
- **Background:** Transparent or very dark (`rgb(15, 15, 15)`)
- **Text Color:** `{colors.ink}` (`#FFFFFF`)
- **Border:** `1px solid` with low-opacity stroke or transparent
- **Padding:** `0px 16px` (horizontal); vertical padding context-dependent
- **Height:** `36px` to `48px` (varies by input density)
- **Font Size:** `16px` (`{typography.label}`)
- **Font Weight:** `400`
- **Border Radius:** `{rounded.none}` (0px, sharp) or `{rounded.xs}` (8px)
- **Line Height:** `1.38` (measured as 1.38)
- **Placeholder Color:** `rgba(255, 255, 255, 0.5)` (inferred from opacity patterns)
- **Focus State:** Border color may brighten; outline or box shadow applied

#### Search Input
- **Background:** `rgba(0, 0, 0, 0.6)` or similar dark tint (inferred from search bar appearance)
- **Text Color:** `{colors.ink}` (`#FFFFFF`)
- **Border:** `0px none` or very subtle
- **Padding:** `0px 16px`
- **Height:** Typically `36px` to `44px`
- **Font Size:** `16px`
- **Border Radius:** `{rounded.none}` (0px, sharp) or `{rounded.xs}` (8px)
- **Placeholder:** Subdued text, e.g., "Search songs, albums, artists, podcasts"

## 5. Layout Principles

### Spacing System

**Base Unit:** `8px`

**Scale:**
- **`{spacing.xxs}`** = `8px` — Minimal internal padding, tight spacing between micro-elements
- **`{spacing.xs}`** = `16px` — Standard button padding, small container margins
- **`{spacing.sm}`** = `24px` — Section padding, medium component spacing
- **`{spacing.md}`** = `32px` — Major section breaks, container gutters
- **`{spacing.lg}`** = `64px` — Large section separations, hero spacing
- **`{spacing.xl}`** = `100px` — Oversized sections or hero spacing
- **`{spacing.xxl}`** = `108px` — Large compositional breaks
- **`{spacing.xxxl}`** = `112px` — Very large section spacing
- **`{spacing.section}`** = `120px` — Full-screen section padding; used for major layout divisions

**Usage Context:**
- Buttons and form controls: `{spacing.xxs}` to `{spacing.xs}` for internal padding
- Cards and contained sections: `{spacing.xs}` to `{spacing.sm}` for padding
- Major content sections: `{spacing.md}` to `{spacing.lg}` for vertical rhythm
- Full-width sections or hero areas: `{spacing.lg}` to `{spacing.section}` for breathing room

### Grid & Container

- **Max Width:** Measured at 1920px across most breakpoints; at 1280px and above, content width narrows to approximately `40px` left/right margin
- **Column Strategy:** At 1024px+, appears to use 5-column grid for responsive layouts; at smaller breakpoints, single or 2-column layouts dominate
- **Section Patterns:** Full-width color-blocked sections (hero, dividers) with contained content blocks inside
- **Sidebar:** Left navigation sidebar is `232px` wide (inferred from layout); collapsible on mobile
- **Top Bar:** Fixed header with search, logo, and profile area; `64px` height

### Whitespace Philosophy

The design embraces generous whitespace and breathing room to prevent visual overwhelm. Large spacing values (`{spacing.lg}` and above) are used liberally between major content blocks, creating a gallery-like flow. Vertical rhythm is emphasized over horizontal rhythm, guiding the eye downward through playlists, recommendations, and playback controls. Whitespace is also used to separate interactive zones (navigation, search, main content, player) so users can quickly parse the interface hierarchy.

### Border Radius Scale

- **`{rounded.none}`** = `0px` — All major interactive components (buttons, inputs, overlays, badges). Creates sharp, contemporary look.
- **`{rounded.xs}`** = `8px` — Some compact buttons, input fields, or small card elements. Light rounding for subtle softness.
- **`{rounded.full}`** = `9999px` — Pill-shaped buttons and secondary CTAs. Used for high-emphasis interactive elements.

**Component Contexts:**
- Buttons (primary, secondary, outline, icon): Typically `0px`, `16px`, `18px`, or `9999px` depending on variant and emphasis
- Inputs: `0px` to `8px` (sharp for text fields; slightly rounded for search)
- Images, overlays: `0px` (sharp, full-bleed)
- Badges: `0px` (sharp corners)

## 6. Depth & Elevation

| Level | Treatment | Use |
|---|---|---|
| Flat (Base) | No shadow; solid background color | Buttons, text, links, containers on canvas |
| Overlay Transparent | `rgba(0, 0, 0, 0.6)` or `rgba(0, 0, 0, 0.5)` | Hero gradients, modal backgrounds, semi-transparent scrim layers |
| Hover State | Opacity increase or slight color shift | Interactive feedback on buttons, links, navigation items |
| Modal / Dialog | Z-index 1002; background `rgba(0, 0, 0, 0.6)` with higher opacity | Full-screen overlays, sign-in prompts, navigation menus |

**Shadow Philosophy:**

YouTube Music uses **color-blocking** and **transparent overlays** instead of traditional drop shadows. Depth is communicated through:
- **Opacity layering:** Semi-transparent white or black overlays create visual hierarchy without shadows
- **Gradient overlays:** Hero sections and modal backgrounds use linear gradients (`linear-gradient(rgba(0, 0, 0, 0.6), rgb(3, 3, 3))`) to fade and suggest depth
- **Contrast shifts:** Text colors and backgrounds shift to create perceived elevation

**Gradient Definitions:**
- **Hero Gradient:** `linear-gradient(rgba(0, 0, 0, 0.6), rgb(3, 3, 3))` — Full opacity fade over canvas background; suggests atmospheric depth
- **Section Gradient:** `linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0), rgba(0, 0, 0, 0))` — Partial fade used for section overlays and content layering

### Opacity Levels

- **100% (1.0):** Fully opaque; default state for all text and primary elements
- **40% (0.4):** Disabled button text or muted secondary elements
- **10% (0.1):** Very subtle overlays; button backgrounds in transparent variants

### Z-index / Layering

- **Base / Content Layer:** `z-index: 1` — Page content, sidebars, main layout blocks
- **Elevated Elements:** `z-index: 2–5` — Floating buttons, sticky headers, tooltips
- **Modal / Dialog Overlay:** `z-index: 1002` — Full-screen modals, sign-in dialogs, drawers; sits above all other content

## 7. Do's and Don'ts

### Do
- **Use high contrast between text and background.** Pair `{colors.ink}` (`#FFFFFF`) or `{colors.primary}` (`#F1F1F1`) over dark surfaces for maximum readability.
- **Prioritize primary actions with the light accent color.** Reserve `#F1F1F1` for primary CTAs, sign-in buttons, and brand moments.
- **Leverage the full spacing scale.** Use larger spacing values (`{spacing.md}` and above) to separate major sections and create breathing room.
- **Apply opacity and transparency instead of shadows.** Use `rgba(0, 0, 0, 0.5)` to `rgba(255, 255, 255, 0.1)` for depth and hover states.
- **Keep border radius minimal or pill-shaped.** Use `{rounded.none}` for most components; apply `{rounded.full}` for high-emphasis interactive buttons.
- **Stack typography deliberately.** Use weight (400, 500, 700) and size changes to establish hierarchy; avoid mixing fonts.
- **Maintain consistent line heights.** Stick to the prescribed line heights (1.2, 1.4, 1.5) for professional, readable text.

### Don't
- **Avoid bright colors or high saturation.** The palette is intentionally muted and cool-toned; colorful accents disrupt the dark, gallery aesthetic.
- **Never use shadows for depth.** YouTube Music does not use drop shadows or multi-layered shadows; rely on color contrast and opacity instead.
- **Don't create excessive border radius.** Most interactive elements are sharp (`0px`) or pill-shaped (`9999px`); avoid intermediate radii like `4px` or `12px` without design justification.
- **Avoid mixing font families unnecessarily.** Roboto is the primary font; YouTube Sans is reserved for hero headings.
- **Don't sacrifice contrast for aesthetics.** Text must pass WCAG AA standards; never drop `{colors.ink}` or `{colors.primary}` over dark backgrounds.
- **Avoid inconsistent padding or spacing.** Use the prescribed spacing scale; custom values should be rare and justified.
- **Don't use disabled states lightly.** Disabled buttons and form fields should be clearly signaled (opacity 0.4); they signal broken or unavailable actions.

## 8. Responsive Behavior

### Breakpoints

| Viewport Width | Content Layout | Grid Columns | Nav Links Visible | Menu Toggle | Largest Heading | Body Text | Section Padding-X |
|---|---|---|---|---|---|---|---|
| 375px (mobile) | Full-width; sidebar collapses | 1 column (single-column feed) | 3 nav items | Yes, hamburger menu | 15px (`{typography.heading-sm}`) | 10px (compact) | 0px (edge-to-edge) |
| 768px (tablet) | Full-width; sidebar collapses or hides | 1–2 columns | 2 nav items (primary + menu) | Yes, hamburger menu | 15px | 10px | 0px (edge-to-edge) |
| 1024px (small desktop) | Sidebar + main content | 1 column (main) | 2 nav items visible | Yes (menu toggle) | 15px | 10px | 0px (edge-to-edge) |
| 1280px+ (large desktop) | Sidebar + main content | 5 columns (grid layouts) | 2 nav items visible | Yes (menu toggle) | 15px | 10px | ~40px (left/right margin) |
| 1440px+ (xlarge desktop) | Sidebar + main content | 5 columns (grid layouts) | 2 nav items visible | Yes (menu toggle) | 15px | 10px | ~40px (left/right margin) |

**Transition Logic:**
- **Mobile to Tablet (375px → 768px):** Navigation remains collapsible; sidebar hides completely. Content width expands to fill screen.
- **Tablet to Desktop (768px → 1024px):** Sidebar may become visible or toggleable. Content begins to use more sophisticated layouts.
- **Small Desktop to Large Desktop (1024px → 1280px):** Major shift—content width is constrained to `~40px` margins on left/right; grid-based layouts activate (5 columns).
- **Heading & Body Size:** Remains consistent across all breakpoints (15px headings, 10px body in compact views).

### Touch Targets

- **Minimum Touch Target:** `44px × 44px` (inferred from button heights and icon button sizing; measured buttons are `32px`–`48px`)
- **Button Height:** `32px` to `48px` depending on density; primary buttons typically `36px`
- **Icon Buttons:** `48px × 48px` (comfortable touch target for spacing)
- **Navigation Links:** Minimum `44px` tall (from `64px` header height divided by navigation item count)
- **Form Inputs:** `36px` to `48px` tall to ensure easy touch interaction
- **Padding Around Interactive Elements:** At least `8px` (`{spacing.xxs}`) between adjacent buttons or links

### Collapsing Strategy

- **Sidebar Navigation:** Collapses into hamburger menu icon below 1024px breakpoint. On mobile (375px–768px), sidebar is completely hidden by default; accessible via toggle.
- **Search Bar:** Remains visible and full-width across all breakpoints; height and padding may compress slightly on mobile.
- **Top Navigation Bar:** Home, Explore, Library icons remain visible (usually 2–3 items) across all sizes. Additional menu items hide behind a vertical ellipsis (⋮) on smaller screens.
- **Content Grid:** At mobile and tablet sizes, switches from multi-column grid to single-column feed. At 1024px+, activates 5-column responsive grid.
- **Player Control Bar:** Likely fixed at bottom of screen on mobile; may move or reposition on larger screens.
- **Text Truncation:** Long titles and descriptions truncate with ellipsis on small screens; expand on larger viewports with more room.

## 9. Agent Prompt Guide

### Quick Color Reference
- **Primary CTA & Brand Accent:** Primary (`#F1F1F1`)
- **Page Background:** Canvas (`#030303`)
- **Heading & Primary Text:** Ink (`#FFFFFF`)
- **Secondary / Body Text:** Body (`#AAAAAA`)
- **Text on Brand Surfaces:** On Primary (`#222222`)
- **Transparent Overlays:** `rgba(0, 0, 0, 0.5)` to `rgba(0, 0, 0, 0.6)` (hero) or `rgba(255, 255, 255, 0.1)` (hover states)

### Iteration Guide

1. **Start with Canvas & Ink.** All backgrounds should default to `{colors.canvas}` (`#030303`); all headings and primary text to `{colors.ink}` (`#FFFFFF`). These two colors establish the dark theme foundation.

2. **Reserve Primary for High-Emphasis Actions.** Use `{colors.primary}` (`#F1F1F1`) only for primary buttons, sign-in CTAs, active navigation states, and brand moments. Secondary actions use `rgba(255, 255, 255, 0.1)` or outlined variants.

3. **Apply Opacity for Depth, Not Shadows.** Replace all drop shadows with transparent overlays. Use `rgba(0, 0, 0, 0.5)` for hero sections, `rgba(255, 255, 255, 0.1)` for button hover states, and `rgba(0, 0, 0, 0.3)` for subtle surface lift.

4. **Typography Scale is Rigid.** Do not deviate from the prescribed font sizes (12px, 14px, 15px, 16px, 34px) or line heights (1.2, 1.4, 1.5). Use weight shifts (400 → 500 → 700) instead of size for sub-hierarchy.

5. **Border Radius is Binary or Pill.** Most components use `0px` (sharp) or `9999px` (pill); `8px` is used sparingly for small cards or input fields. Avoid intermediate radii without explicit design justification.

6. **Spacing Breathes.** Use the full spacing scale—`{spacing.sm}` (24px) and larger between major sections. Never let components touch; `{spacing.xxs}` (8px) is minimum internal padding; `{spacing.xs}` (16px) is standard.

7. **Button States are Subtle.** On hover, shift text color to brighter or apply slight opacity increase. On active, darken background or apply light scale. Disabled buttons drop to `opacity: 0.4` and become non-interactive.

8. **Navigation Structure is Fixed.** Sidebar + top header structure across desktop; sidebar collapses to hamburger below 1280px. Menu toggle always visible; navigation items (Home, Explore, Library) condense to icons on mobile.

9. **Responsive Behavior Prioritizes Single-Column Mobile.** At 375px–768px, all layouts collapse to single-column feed or card stack. Multi-column grids only activate at 1024px+; at 1280px+, content width is constrained to ~40px margins.

10. **Test Contrast & Readability.** Pair `{colors.ink}` and `{colors.primary}` exclusively over `{colors.canvas}`. Use `{colors.body}` for secondary text only; ensure it still meets WCAG AA standards (4.5:1 minimum). Never use `{colors.neutral-1}` or `{colors.neutral-2}` for critical text.

## 10. Known Gaps

- **Hover, active, and focus states not fully specified.** The extraction captured many button and link hover states, but not all interactive elements. See Section 4 for the documented states; assume other components follow similar patterns (opacity shift, color change) unless explicitly measured.
- **Semantic colors (error, success, warning) not present.** YouTube Music's public interface does not expose a declared error/success/warning color palette. Any status or validation messaging uses the neutral scale or decorative colors.
- **Two neutral colors (neutral-1: `#9B9B9B`, neutral-2: `#0F0F0F`) have no measured semantic role.** They may be decorative or used in edge cases not visible in the extracted page. Do not assume they are errors or status colors.
- **Dark mode / theme switching not observed.** The extraction covered only the dark theme visible on the page. If a light theme exists, it was not measured and is not documented here.
- **Surfaces behind authentication not captured.** The page analyzed was the unauthenticated YouTube Music home. User library, playlists, and account-specific surfaces (which likely follow the same design system) were not visited.
- **Animation and transition details not fully captured.** Hover states and focus states are documented, but easing curves, duration, and transform animations are not specified in the extracted data.
- **Interaction states for specific components incomplete.** The extraction found many hover/active/focus rules, but not all may map clearly to individual button types. Additional testing may be needed to confirm state behavior for edge-case components.
- **Shadow / elevation strategy derived from color-blocking.** YouTube Music does not use traditional shadows; depth comes from opacity and color. If new components need shadow styles, the absence of measured shadow values means custom elevation decisions are required.
- **Breakpoint-specific typography sizing not fully captured.** Heading and body sizes remained constant across all measured breakpoints (375px to 1440px+). If typography scales at breakpoints beyond those measured, it was not documented.
- **Player controls and playback UI not measured.** The page screenshots showed navigation and search only; full playback controls, progress bars, and media player UI were not visible and are not documented here.

---

## Token Reference

```yaml
---
colors:
  primary: "#F1F1F1"
  canvas: "#030303"
  ink: "#FFFFFF"
  body: "#AAAAAA"
  on-primary: "#222222"
  neutral-1: "#9B9B9B"
  neutral-2: "#0F0F0F"

typography:
  heading-md:
    font: "YouTube Sans"
    size: "34px"
    weight: 700
    line-height: 1.2
    letter-spacing: "0px"
  heading-sm:
    font: "Roboto"
    size: "15px"
    weight: 700
    line-height: null
    letter-spacing: "0px"
  body-md-strong:
    font: "Roboto"
    size: "16px"
    weight: 500
    line-height: 1.2
    letter-spacing: "0px"
  button:
    font: "Roboto"
    size: "14px"
    weight: 500
    line-height: 2.57
    letter-spacing: "0px"
  label:
    font: "Roboto"
    size: "16px"
    weight: 400
    line-height: 1.38
    letter-spacing: "0px"
  body-md:
    font: "Roboto"
    size: "16px"
    weight: 400
    line-height: 1.2
    letter-spacing: "0px"
  body-md-uppercase:
    font: "Roboto"
    size: "16px"
    weight: 400
    line-height: null
    letter-spacing: "0px"
    text-transform: "uppercase"
  caption:
    font: "Roboto"
    size: "12px"
    weight: 400
    line-height: 1.5
    letter-spacing: "0px"
  body-sm:
    font: "Roboto"
    size: "14px"
    weight: 400
    line-height: 1.43
    letter-spacing: "0px"
  body-sm-tight:
    font: "Roboto"
    size: "14px"
    weight: 400
    line-height: 1.4
    letter-spacing: "0px"
  body-md-loose:
    font: "Roboto"
    size: "16px"
    weight: 400
    line-height: 1.5
    letter-spacing: "0px"

spacing:
  xxs: "8px"
  xs: "16px"
  sm: "24px"
  md: "32px"
  lg: "64px"
  xl: "100px"
  xxl: "108px"
  xxxl: "112px"
  section: "120px"

rounded:
  none: "0px"
  xs: "8px"
  full: "9999px"

gradients:
  hero: "linear-gradient(rgba(0, 0, 0, 0.6), rgb(3, 3, 3))"
  section: "linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0), rgba(0, 0, 0, 0))"

opacity:
  full: 1.0
  disabled: 0.4
  subtle: 0.1

z-index:
  base: 1
  elevated: 2
  modal: 1002
```