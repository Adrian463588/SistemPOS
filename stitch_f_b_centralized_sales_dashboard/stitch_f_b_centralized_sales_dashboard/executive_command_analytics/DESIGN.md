---
name: Executive Command Analytics
colors:
  surface: '#051424'
  surface-dim: '#051424'
  surface-bright: '#2c3a4c'
  surface-container-lowest: '#010f1f'
  surface-container-low: '#0d1c2d'
  surface-container: '#122131'
  surface-container-high: '#1c2b3c'
  surface-container-highest: '#273647'
  on-surface: '#d4e4fa'
  on-surface-variant: '#c6c6cd'
  inverse-surface: '#d4e4fa'
  inverse-on-surface: '#233143'
  outline: '#909097'
  outline-variant: '#45464d'
  surface-tint: '#bec6e0'
  primary: '#bec6e0'
  on-primary: '#283044'
  primary-container: '#0f172a'
  on-primary-container: '#798098'
  inverse-primary: '#565e74'
  secondary: '#7bd0ff'
  on-secondary: '#00354a'
  secondary-container: '#00a6e0'
  on-secondary-container: '#00374d'
  tertiary: '#bcc7de'
  on-tertiary: '#263143'
  tertiary-container: '#0c1829'
  on-tertiary-container: '#768197'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#dae2fd'
  primary-fixed-dim: '#bec6e0'
  on-primary-fixed: '#131b2e'
  on-primary-fixed-variant: '#3f465c'
  secondary-fixed: '#c4e7ff'
  secondary-fixed-dim: '#7bd0ff'
  on-secondary-fixed: '#001e2c'
  on-secondary-fixed-variant: '#004c69'
  tertiary-fixed: '#d8e3fb'
  tertiary-fixed-dim: '#bcc7de'
  on-tertiary-fixed: '#111c2d'
  on-tertiary-fixed-variant: '#3c475a'
  background: '#051424'
  on-background: '#d4e4fa'
  surface-variant: '#273647'
  performance-champion: '#3B82F6'
  performance-healthy: '#22C55E'
  performance-warning: '#F59E0B'
  performance-critical: '#EF4444'
  surface-card: '#1E293B'
  surface-overlay: '#334155'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  display-sm:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-md:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-lg:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.02em
  data-mono:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '700'
    lineHeight: 20px
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  touch-target: 44px
  gutter: 24px
  margin-edge: 32px
  widget-gap: 16px
  stack-sm: 8px
  stack-md: 16px
---

## Brand & Style

This design system is engineered for high-stakes F&B operational environments where speed of insight is the primary currency. The brand personality is **authoritative, precise, and proactive**, designed to transition seamlessly from a high-level "helicopter view" for C-level executives to granular, actionable data for branch managers.

The design style utilizes **Modern Corporate** principles with a **High-Contrast Dark Mode** foundation. By leveraging deep slate and navy base layers, we create a "low-light" environment where vibrant status accents pop with maximum visual salience. This ensures that "Critical" and "Warning" states are immediately identifiable even on low-brightness tablet screens or in fast-paced kitchen/office settings. The aesthetic is clean and industrial, favoring utility and data density over decorative flourishes.

## Colors

The palette is anchored in a **Deep Navy/Slate base** (`#0F172A`) to reduce eye strain during long monitoring sessions and provide a sophisticated, enterprise-grade backdrop. 

### Data Visualization Strategy
We employ a high-contrast semantic system for performance tracking:
- **Champion (>100%):** Bright Blue is used here rather than green to distinguish "Excellence" from "Stability."
- **Healthy (90-100%):** A crisp Emerald Green for target achievement.
- **Warning (80-90%):** A high-visibility Amber to signal proactive intervention.
- **Critical (<80%):** A vivid, urgent Red for immediate attention.

Backgrounds utilize a tiered system of slates to create depth:
- **Primary Background:** Deepest Navy.
- **Surface Layer:** Mid-tone Navy/Slate for widgets and cards.
- **Accent/Action:** Electric Blue for primary interactions and active states.

## Typography

This design system uses **Inter** exclusively to ensure maximum legibility and a systematic, utilitarian feel. 

- **Data Presentation:** For numeric values in tables and scorecards, always enable **Tabular Numerals (`tnum`)**. This ensures columns of numbers align vertically, making it easier for managers to compare figures quickly.
- **Information Hierarchy:** `Display` styles are reserved for top-level KPIs (Total Sales, Growth %). `Headline` styles are used for widget titles. `Label` styles are used for chart axes and secondary metadata.
- **Accessibility:** On mobile/tablet views, avoid font sizes smaller than 12px. Ensure `Body-LG` is used for critical descriptive text to maintain readability on handheld devices.

## Layout & Spacing

The layout utilizes a **12-column fluid grid** for desktop, reflowing to a **single-column vertical stack** for tablet/mobile. 

### Spacing Philosophy
- **Touch-First:** All interactive elements (filters, buttons, table rows) must adhere to a minimum **44px height** to support tablet users in the field.
- **Rhythm:** A base-8 unit system is used. Widgets are separated by `16px` (2 units) to maintain a dense but organized data environment.
- **Navigation:** A persistent **Global Filter Bar** is pinned to the top or side, providing immediate access to Date and Region selectors without disrupting the data view.
- **Density:** Provide two density modes: "Standard" for tablet users and "Compact" for power-users on high-resolution desktop displays.

## Elevation & Depth

In this dark-themed environment, depth is conveyed through **Tonal Layering** rather than heavy shadows.

1.  **Level 0 (Canvas):** The primary background (`#0F172A`).
2.  **Level 1 (Widgets/Cards):** Elevated via a slightly lighter slate (`#1E293B`) with a subtle `1px` stroke (`#334155`) to define boundaries.
3.  **Level 2 (Overlays/Modals):** These use a further lightened surface and a **soft blue-tinted ambient shadow** to suggest they are floating above the dashboard.

Avoid blur-based glassmorphism in high-density data areas to maintain 100% text clarity. Use sharp, low-contrast outlines to distinguish between nested UI elements.

## Shapes

The shape language is **Soft/Professional**. We use a `4px` (0.25rem) base radius for standard components like input fields, buttons, and small widgets. 

- **Scorecards:** Use a slightly more pronounced `8px` (0.5rem) radius to differentiate these high-level summary containers from standard data widgets.
- **Charts:** Donut charts and bar charts should use flat ends (no rounded caps) to emphasize precision and accurate data representation.
- **Interactive Elements:** Buttons maintain a consistent soft radius to appear modern but grounded.

## Components

### Scorecards
High-visibility KPI blocks. Value displays use `Display-SM` in white, with a secondary label below. Performance indicators (e.g., +12% vs LY) should be colored according to the Status palette.

### Performance Matrix Table
Data-heavy rows with a `44px` minimum height. The "Status" column uses solid color-coded chips (Champion, Healthy, etc.) or background-tinted cells. Use `data-mono` for all numeric columns.

### Buttons & Inputs
- **Primary Button:** Solid Blue (`secondary_color_hex`) with white text.
- **Secondary Button:** Outlined with a `1px` slate stroke.
- **Filters:** Large, touch-friendly dropdowns with clear selection states. Active filters should be highlighted with the Primary Blue.

### Data Visualization
- **Charts:** Use the Status colors for categorical data related to performance. For non-status data (e.g., Sales by Category), use a distinct monochromatic blue scale to avoid confusion with performance alerts.
- **Treemaps:** Use for "Sales by Branch" where the size of the block is Volume and the color is Performance Status.

### Alerts
Banners that appear at the top of the dashboard for "Critical" levels. These should be high-contrast with a solid Red background and white text for maximum urgency.