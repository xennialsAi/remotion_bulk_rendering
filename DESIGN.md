# DESIGN.md - Design Agent Instructions

This document outlines the design philosophy and UI/UX guidelines for the Opal Multi-Modal Engine.

## Mood & Aesthetic
- **Professional, Precise, Information-Dense**: The app should feel like a "Mission Control" or a scientific instrument.
- **Dark Mode First**: Pure black backgrounds (`#000000`) with zinc/neutral accents.
- **High Contrast**: Use emerald (`#10b981`) for success/primary actions and red/amber for alerts.

## Typography
- **Primary (Sans)**: Inter - Clean, versatile, and highly legible for UI.
- **Secondary (Mono)**: JetBrains Mono - Signals "raw data," precision, and technical depth.
- **Headings**: `font-sans font-bold tracking-tight text-zinc-100`.
- **Data/Code**: `font-mono text-xs text-zinc-500`.

## Layout Patterns
- **Visible Grid Structure**: Use borders (`border-zinc-800`) to create rhythm and scannable columns.
- **Bento-Grid Expansion**: On larger screens, use the extra space for structural sidebars or bento-grid expansions.
- **Glass Morphism**: Use `backdrop-blur-md` with semi-transparent backgrounds for floating UI elements (e.g., headers, modals).

## Interaction Details
- **Hover States**: Use `hover:bg-zinc-900` or `hover:text-zinc-100` for cursor feedback.
- **Motion**: Use `motion/react` for layout animations and page transitions.
- **Touch Targets**: Ensure touch targets are at least 44px on mobile.

## Iconography
- **Library**: `lucide-react`.
- **Style**: Consistent, crisp SVG icons with a stroke width of 2.
- **Coloring**: Use semantic colors (e.g., red for YouTube, emerald for success).
