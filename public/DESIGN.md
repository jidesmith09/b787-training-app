# Design System for Boeing 787 Type Training

## 1. Visual Theme & Atmosphere

A dark, cockpit-inspired study environment that alternates with clean, focused reading surfaces. The design treats aircraft systems training like mission-critical documentation — every component name, every limitation number, every warning is rendered with the clarity and precision of a flight deck display. Full-viewport sections alternate between "Cockpit Mode" (deep carbon with amber accents reminiscent of EICAS displays) and "Study Mode" (clean white surfaces optimized for reading retention).

The interface uses aerospace-grade typography with subtle uppercase labels for system names and headings, while body text remains readable and approachable. Interactive elements glow and pulse like cockpit pushbuttons, providing satisfying tactile feedback without sacrificing professionalism.

**Key Characteristics:**
- Alternating dark cockpit / white study sections (dark = immersive, light = focused reading)
- Single Boeing Blue accent (`#0033A0`) for all interactive elements
- EICAS Warning Amber (`#F5A623`) for system alerts, warnings, and callout boxes
- System Normal Green (`#00A86B`) for status indicators, correct answers, progress
- Glass-morphism panels (frosted dark surfaces with subtle blue borders)
- Pushbutton-style interactive elements with glow effects on hover
- SF Pro / Inter typeface with uppercase aerospace labels
- Full-viewport hero sections with aircraft photography

## 2. Color Palette

### Primary
- **Boeing Blue** (`#0033A0`): Primary CTA buttons, links, active states, chapter progress
- **Electric Blue** (`#0066FF`): Hover states, focus rings, interactive highlights

### Cockpit Mode (Dark)
- **Cockpit Carbon** (`#0A0E17`): Main dark background — deep flight deck black
- **Panel Gray** (`#1A1D28`): Card surfaces, panels, glass-morphism base
- **Instrument Gray** (`#252A36`): Elevated surfaces, hover states on dark
- **Spectral White** (`#E8ECF1`): Primary text on dark surfaces
- **HUD Green** (`#00FF88`): Spaced repetition indicators, correct answers

### Study Mode (Light)
- **Canvas White** (`#FAFBFC`): Main light background
- **Surface Gray** (`#F0F2F5`): Card backgrounds, alternate sections
- **Near Black** (`#1D1F2A`): Primary text on light surfaces
- **Muted Ink** (`#5A6070`): Secondary text, captions

### Semantic
- **EICAS Amber** (`#F5A623`): Warnings, alerts, important callouts, wrong answers
- **System Green** (`#00A86B`): Status normal, correct answers, completion
- **Fault Red** (`#E53935`): Errors, failures, critical alerts

### Glass Effects
- **Glass Dark** (`rgba(26, 29, 40, 0.85)`): Cockpit mode card backgrounds
- **Glass Border** (`rgba(0, 51, 160, 0.25)`): Subtle blue border on glass panels
- **Glass Light** (`rgba(255, 255, 255, 0.9)`): Study mode card backgrounds

## 3. Typography

### Font Families
- **Display/UI**: `Inter, system-ui, -apple-system, sans-serif`
- **Mono/Code**: `JetBrains Mono, monospace` — for system codes, limitations

### Hierarchy

| Role | Size | Weight | Line Height | Letter Spacing | Use |
|------|------|--------|-------------|----------------|-------|
| Hero Display | 48px | 800 | 1.1 | -0.5px | Landing page title, chapter hero |
| Display | 36px | 700 | 1.15 | -0.3px | Chapter titles, section headers |
| Heading L | 28px | 700 | 1.2 | normal | Card titles, major sections |
| Heading M | 22px | 600 | 1.25 | normal | Sub-section headers |
| Heading S | 18px | 600 | 1.3 | 0.5px (uppercase) | System component labels |
| Body L | 17px | 400 | 1.6 | normal | Reading paragraphs, summaries |
| Body | 15px | 400 | 1.55 | normal | Standard content |
| Body S | 14px | 400 | 1.5 | normal | Captions, secondary info |
| Button | 15px | 600 | 1.0 | 0.3px (uppercase) | Button labels |
| Mono | 14px | 500 | 1.5 | 0 | System codes, specs, limitations |
| Micro | 12px | 500 | 1.0 | 1px (uppercase) | Labels, badges, progress |

### Principles
- Inter used universally for its geometric precision and readability
- Uppercase + positive letter-spacing for aerospace labeling (nav, buttons, badges)
- 17px body text for comfortable reading — slightly larger than standard
- Mono reserved for technical data (voltages, pressures, part numbers)

## 4. Component Stylings

### Buttons

**Primary Pushbutton** — Main action:
- Background: Boeing Blue (`#0033A0`)
- Text: White (`#FFFFFF`), 15px/600, uppercase
- Radius: 8px
- Padding: 12px 24px
- Hover: Background lightens, subtle blue glow (`box-shadow: 0 0 20px rgba(0, 51, 160, 0.4)`)
- Active: `transform: scale(0.97)`
- Transition: 0.2s cubic-bezier

**Secondary Ghost** — Alternative action:
- Background: transparent
- Text: Boeing Blue (`#0033A0`)
- Border: 1px solid Boeing Blue
- Same dimensions as primary

**Cockpit Toggle** — Study mode toggle:
- Track: rounded pill, `#252A36` (dark) / `#E0E0E0` (light)
- Thumb: Boeing Blue with glow
- Icon: Sun/Moon inside thumb

### Cards & Panels

**Glass Panel (Cockpit Mode)**:
- Background: `rgba(26, 29, 40, 0.85)`
- Backdrop-filter: `blur(20px)`
- Border: 1px solid `rgba(0, 51, 160, 0.2)`
- Radius: 12px
- Shadow: `0 4px 24px rgba(0, 0, 0, 0.3)`

**Study Card (Light Mode)**:
- Background: `#FFFFFF`
- Border: 1px solid `#E5E7EB`
- Radius: 12px
- Shadow: `0 1px 3px rgba(0, 0, 0, 0.06)`

**Chapter Card**:
- Background: Glass Panel (dark) or Study Card (light)
- Hover: Border changes to Boeing Blue, subtle scale(1.02)
- Contains: ATA number badge, title, progress bar, page count

### Navigation
- **Top Nav**: Sticky, glass-morphism (dark) or white (light)
- Left: Boeing 787 logo + "TYPE TRAINING"
- Center: Chapter search bar (pill-shaped, translucent)
- Right: Theme toggle, progress overview, settings
- Height: 56px

### Progress Indicators
- **Chapter Progress**: Circular gauge with Boeing Blue fill
- **Quiz Score**: Linear progress bar, green-to-amber-to-red gradient
- **Flashcard Deck**: Card stack count + spaced repetition status

## 5. Layout Principles

### Spacing Scale
Base: 4px → 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 120

### Grid
- Max content width: 1280px
- Chapter grid: 3 columns desktop, 2 tablet, 1 mobile
- Content pages: 2-column (main content + sidebar nav)
- Gutters: 24px

### Section Rhythm
- Alternating dark/light full-viewport sections on landing
- Content pages: consistent 80px vertical padding
- Cards: 24px internal padding

## 6. Depth & Elevation

| Level | Treatment | Use |
|-------|-----------|-----|
| Flat | No shadow | Body text, images, inline content |
| Subtle | `0 1px 3px rgba(0,0,0,0.06)` | Study mode cards |
| Glass Float | `rgba(26,29,40,0.85)` + blur + `0 4px 24px rgba(0,0,0,0.3)` | Cockpit mode panels |
| Glow | `0 0 20px rgba(0,51,160,0.4)` | Button hover, active states |

## 7. Do's and Don'ts

### Do
- Use Boeing Blue exclusively for interactive elements — never decorative
- Apply uppercase + letter-spacing to aerospace-style labels only
- Use glass-morphism in cockpit mode for depth
- Keep body text at 17px for reading comfort
- Use System Green for positive indicators, EICAS Amber for warnings
- Maintain consistent 8px grid spacing

### Don't
- Don't introduce additional accent colors beyond the defined semantic palette
- Don't use uppercase for body text or paragraphs — only for labels/buttons
- Don't use pure black (#000) — use Cockpit Carbon or Near Black
- Don't add shadows to study mode components — flat design is cleaner
- Don't use gradients as decorative backgrounds
- Don't make interactive elements smaller than 44x44px

## 8. Responsive Behavior

| Breakpoint | Width | Changes |
|------------|-------|---------|
| Mobile | <640px | Single column, stacked nav, 36px hero |
| Tablet | 640-1024px | 2-column grid, side nav collapses |
| Desktop | 1024-1280px | Full layout, 3-column grid |
| Wide | >1280px | Max-width container centers content |

## 9. Agent Prompt Guide

### Quick Reference
- Primary: Boeing Blue `#0033A0`
- Dark BG: Cockpit Carbon `#0A0E17`
- Light BG: Canvas White `#FAFBFC`
- Warning: EICAS Amber `#F5A623`
- Success: System Green `#00A86B`
- Text Dark: Spectral White `#E8ECF1`
- Text Light: Near Black `#1D1F2A`
- Font: Inter, system-ui
- Radius: 8px (buttons), 12px (cards)
- Glass: `rgba(26,29,40,0.85)` + `backdrop-filter: blur(20px)`
