import tailwindcssForms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        "tertiary-fixed": "#d8e3fb",
        "surface-container-highest": "#273647",
        "on-primary-container": "#798098",
        "surface-tint": "#bec6e0",
        "inverse-primary": "#565e74",
        "primary-container": "#0f172a",
        "performance-champion": "#3B82F6",
        "performance-warning": "#F59E0B",
        "on-primary": "#283044",
        "on-background": "#d4e4fa",
        "outline": "#909097",
        "error": "#ffb4ab",
        "on-primary-fixed-variant": "#3f465c",
        "tertiary": "#bcc7de",
        "tertiary-container": "#0c1829",
        "surface-dim": "#051424",
        "on-tertiary-container": "#768197",
        "surface-card": "#1E293B",
        "tertiary-fixed-dim": "#bcc7de",
        "on-secondary-fixed": "#001e2c",
        "on-error": "#690005",
        "primary": "#bec6e0",
        "on-error-container": "#ffdad6",
        "secondary-container": "#00a6e0",
        "secondary": "#7bd0ff",
        "outline-variant": "#45464d",
        "error-container": "#93000a",
        "primary-fixed-dim": "#bec6e0",
        "surface-variant": "#273647",
        "inverse-surface": "#d4e4fa",
        "on-tertiary-fixed": "#111c2d",
        "surface-container-low": "#0d1c2d",
        "secondary-fixed": "#c4e7ff",
        "surface-bright": "#2c3a4c",
        "on-secondary-fixed-variant": "#004c69",
        "surface-container-lowest": "#010f1f",
        "on-surface": "#d4e4fa",
        "surface-container-high": "#1c2b3c",
        "surface": "#051424",
        "on-tertiary-fixed-variant": "#3c475a",
        "surface-overlay": "#334155",
        "on-tertiary": "#263143",
        "background": "#051424",
        "performance-healthy": "#22C55E",
        "on-secondary": "#00354a",
        "on-primary-fixed": "#131b2e",
        "secondary-fixed-dim": "#7bd0ff",
        "surface-container": "#122131",
        "on-secondary-container": "#00374d",
        "on-surface-variant": "#c6c6cd",
        "primary-fixed": "#dae2fd",
        "inverse-on-surface": "#233143",
        "performance-critical": "#EF4444"
      },
      borderRadius: {
        "DEFAULT": "0.125rem",
        "lg": "0.25rem",
        "xl": "0.5rem",
        "full": "0.75rem"
      },
      spacing: {
        "widget-gap": "16px",
        "stack-sm": "8px",
        "stack-md": "16px",
        "margin-edge": "32px",
        "touch-target": "44px",
        "gutter": "24px"
      },
      fontFamily: {
        "label-sm": ["Inter"],
        "data-mono": ["Inter"],
        "headline-md": ["Inter"],
        "display-sm": ["Inter"],
        "headline-lg": ["Inter"],
        "body-md": ["Inter"],
        "label-lg": ["Inter"],
        "display-lg": ["Inter"],
        "body-lg": ["Inter"]
      },
      fontSize: {
        "label-sm": ["12px", { "lineHeight": "16px", "letterSpacing": "0.02em", "fontWeight": "500" }],
        "data-mono": ["14px", { "lineHeight": "20px", "fontWeight": "700" }],
        "headline-md": ["20px", { "lineHeight": "28px", "fontWeight": "600" }],
        "display-sm": ["32px", { "lineHeight": "40px", "letterSpacing": "-0.02em", "fontWeight": "700" }],
        "headline-lg": ["24px", { "lineHeight": "32px", "fontWeight": "600" }],
        "body-md": ["14px", { "lineHeight": "20px", "fontWeight": "400" }],
        "label-lg": ["14px", { "lineHeight": "20px", "letterSpacing": "0.01em", "fontWeight": "600" }],
        "display-lg": ["48px", { "lineHeight": "56px", "letterSpacing": "-0.02em", "fontWeight": "700" }],
        "body-lg": ["16px", { "lineHeight": "24px", "fontWeight": "400" }]
      }
    },
  },
  plugins: [
    tailwindcssForms
  ],
}
