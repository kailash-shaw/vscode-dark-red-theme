# Change Log

All notable changes to the "vscode-dark-red-theme" extension will be documented in this file.

## [0.33.0] - 2026-11-14

### Added
- **Multiple Folder Open & Close Animation Effects**:
  - `macos-rotate-spring`: Authentic macOS Quartz spring twistie rotation (`90deg`) and icon pop-scale (`1.18x`)
  - `smooth-slide-glide`: Smooth horizontal slide-in with cascade child row reveal
  - `elastic-expand`: Energetic elastic expand with overshoot and settle
  - `clean-fade`: Minimal, distraction-free opacity fade-in
  - `none`: Instant static expand without animation
- **Multiple Accordion Section Animation Effects**:
  - `macos-spring-chevron`: 90-degree spring chevron rotation with vertical scaling accent indicator bar
  - `glow-pulse-slide`: Ambient neon accent pulse with slide-down body cascade
  - `elastic-snap`: Elastic snap with settle bounce
  - `clean-fade`: Clean opacity fade
  - `none`: Static instant pane toggle
- **Live Preview Studio Interactive Mock Sidebar**:
  - Integrated live interactive mock File Explorer and Accordion Panes directly in the Animation Studio
  - Interactive folders (`src`, `components`, `styles`) that expand/collapse with selected animations
  - Interactive accordion sections (`EXPLORER`, `OUTLINE`, `TIMELINE`)
  - Instant preview test buttons `btn-preview-folder-effect` and `btn-preview-accordion-effect`
- **Balanced Active Tab Glow**:
  - Refined top and bottom active tab glowing accent borders (solid 2px line with balanced 6px-12px ambient neon bloom)
- **Multiple Editor Tab Animation Effects**:
  - `macos-maximize`: macOS Sequoia zoom & spring overshoot bounce
  - `slide-smooth`: Horizontal left slide-in with spring settle
  - `elastic-pop`: Dynamic elastic pop & zoom overshoot
  - `fade-clean`: High-FPS clean opacity dissolve
  - `none`: Instant standard tab opening
- **Multiple Explorer & List Animation Effects**:
  - `3d-flip`: Cyberpunk 3D perspective card flip-in
  - `slide-glide`: Smooth horizontal slide & glide
  - `pop-scale`: Modern zoom pop-in
  - `fade-stagger`: Staggered cascade fade-in
  - `none`: Standard list rendering
- **Multiple Particle Spark Styles**:
  - `fire-crimson`: Classic Kali Crimson Fire (red, pink, ruby)
  - `electric-cyber`: Electric Cyber (cyan, electric blue, purple)
  - `golden-star`: Golden Starburst (twinkling 4-point gold stars)
  - `rainbow-neon`: Vibrant multi-color matrix explosion
  - `subtle-glow`: Soft ambient light motes floating gently upward
  - `none`: Disabled sparks
- **Live Preview Studio Interactive Selectors**:
  - Full dropdown selectors in Animation Studio with instant live preview test buttons
  - Fixed theme switcher pills (`pill-dark`, `pill-light`, `pill-default`)
  - Accent Color Picker with live preview swatch & 6 quick-palette presets
  - Complete settings panel with "Save Settings & Apply"

### Fixed
- **Gentle & Smooth Tab Switching (Eliminated Excessive Bouncing)**: Replaced the aggressive 40% shrink (`scale(0.6)`) and double spring-overshoot bounce (`1.56` curve) on `.editor-instance` with a micro-entrance (`scale(0.99)`, `translateY(2px)`, and soft opacity dissolve to `scale(1)` at `160ms`) using `cubic-bezier(0.16, 1, 0.3, 1)` and `transform-origin: center top`, delivering silky-smooth, fluid tab switching without jarring bounces.
- **Find & Replace Window Close Button (Ctrl+F / Ctrl+H)**: Scoped the entrance animation to `.find-widget.visible` and explicitly handled `:not(.visible)` collapse to `translateY(calc(-100% - 12px))` with `pointer-events: none`, suppressed particle sparks over search widgets, and added 1-click capture dismiss so clicking the close button (`✕`) immediately closes the search and replace overlay.
- **Open Folder Icon Visibility in File Explorer**: Resolved icon clipping/obscuring by removing container-level `rotate(90deg)` on `.monaco-tl-twistie` (which previously swapped width and height and overlapped `.monaco-tl-contents`), transitioned chevron rotation cleanly on `.monaco-tl-twistie:before`, and added proper layering and animation reset for `vscode-icons` (`.custom-icon`) and Seti/native folder icons (`.folder-icon::before`, `.rootfolder-icon::before`).
- **Large Tab Name Close Button Bug**: Removed horizontal scaling on `.tab:hover` and `.tab:active`, locked `.tab-actions` and `.codicon-close` to `transform: none !important` with `pointer-events: auto !important` so the close button never shifts away under the mouse on long file names.
- **Showcase Webview Uncaught TypeError**: Added safe element checks and theme switcher pills in HTML so the Animation Studio JavaScript never crashes.

## [0.32.0] - 2026-11-13

### Added
- **macOS Window & File Open/Close Transitions**: Native macOS Aqua/Quartz compositor window zoom effect (`scale(0.93)` -> `scale(1.004)` overshoot -> `scale(1.0)`) with authentic `cubic-bezier(0.16, 1, 0.3, 1)` spring deceleration when opening and closing files from File Explorer.
- **macOS Safari / Finder Tab Motion**: Tab entrance expand and elevation transitions on hover/click, plus spring scaling feedback on tab close actions.
- **Finder-Style File Explorer Feedback**: Interactive click and selection motion in the file explorer sidebar.
- **Spotlight-Style Command Palette (Ctrl+P / Ctrl+Shift+P)**: Smooth dropdown with spring settle and glidable item selection.
- **macOS Sheet Modals & Popovers**: Authentic sheet dialog scale-in and sub-menu popover animation without coordinate distortion.
- **100% Theme Color & Opacity Preserved**: Pure geometric motion engine containing 0 color, border, shadow, or opacity overrides—maintains pristine theme styling.
- **Direct Workbench Injection Engine**: Standalone injection into `workbench.desktop.main.css` with automatic `.bak-kali` backup, plus `vscode_custom_css.imports` compatibility.
- **Interactive UI Animation Studio**: Built-in showcase previewing macOS file zoom, tabs, modals, and fluid cursor motion.
