# Kali Dark Color Theme & macOS UI Motion Suite ⚡

<div align="center">

<img src="./icon/image.png" width="96" height="96" alt="Kali Theme Logo" style="border-radius: 18px; box-shadow: 0 8px 24px rgba(236,39,95,0.4);" />

### High-Contrast Cyber Obsidian & Crimson Red Theme with Apple macOS Sequoia-Grade Motion Physics, 3D Card-Flip Lists, Multi-Style Animation Selectors & Interactive Particle Sparks

[![Version](https://img.shields.io/badge/version-0.33.0-ec275f.svg)](https://marketplace.visualstudio.com/items?itemName=vscode-dark-red-theme.vscode-dark-red-theme)
[![License: MIT](https://img.shields.io/badge/License-MIT-be1100.svg)](LICENSE.txt)
[![VS Code](https://img.shields.io/badge/VS%20Code-1.94%2B-blue.svg)](https://code.visualstudio.com/)
[![Antigravity IDE](https://img.shields.io/badge/Antigravity%20IDE-100%25%20Compatible-00C853.svg)](https://antigravity.google)
[![Theme Variants](https://img.shields.io/badge/Palettes-3%20Variants-ff828f.svg)](#-included-theme-palettes)
[![Motion Engine](https://img.shields.io/badge/Motion%20Suite-GPU%20Accelerated-ff3366.svg)](#-complete-feature-breakdown--user-use-cases)

</div>

---

## 🎬 Live Motion & Visual Previews

Transform your code editor into a fluid, tactile workspace with authentic Apple Quartz spring physics, responsive particle sparks, 3D card flips, and balanced neon accents.

<div align="center">
  <img src="./gif/kali-theme.gif" alt="Kali Theme Animation Studio preview" width="100%" style="border-radius: 12px; box-shadow: 0 12px 36px rgba(0,0,0,0.6);" />
  <p><em>Animation Studio preview states: tab switching, folder and accordion interactions, and particle sparks.</em></p>
</div>

<br/>

<div align="center">
  <table>
    <tr>
      <td width="50%" align="center">
        <img src="./gif/animation-editor-effects.gif" alt="Animation Studio editor-effect toggles for neon glow, smooth caret, scanlines, Matrix rain, and typing sparks" width="100%" style="border-radius: 8px; box-shadow: 0 4px 16px rgba(0,0,0,0.5);" />
        <br/>
        <strong>Editor Effect Toggles</strong>
      </td>
      <td width="50%" align="center">
        <img src="./gif/animation-sparks.gif" alt="Animation Studio particle spark preview" width="100%" style="border-radius: 8px; box-shadow: 0 4px 16px rgba(0,0,0,0.5);" />
        <br/>
        <strong>Particle Spark Preview</strong>
      </td>
    </tr>
  </table>
</div>

<div align="center">
  <img src="./gif/animation-settings.png" alt="Kali Theme Animation Studio settings UI with animation selectors, accent colors, and effect toggles" width="100%" style="border-radius: 8px; box-shadow: 0 4px 16px rgba(0,0,0,0.5);" />
  <p><strong>Animation Studio settings</strong></p>
</div>

> These GIFs show captured states from the Animation Studio preview; they are not recordings of live workbench transitions. To configure VS Code, open the Command Palette (`Ctrl + Shift + P`), run **Kali Theme: Open Animation Studio & Live Preview**, then use **Save Settings & Apply** and accept the reload prompt. The standalone browser preview does not apply settings to VS Code.

<br/>

<div align="center">
  <table>
    <tr>
      <td width="50%" align="center">
        <img src="./gif/1.png" alt="Kali Dark Red High-Contrast Editor" width="100%" style="border-radius: 8px; box-shadow: 0 4px 16px rgba(0,0,0,0.5);" />
        <br/>
        <strong>High-Contrast Obsidian & Crimson Syntax</strong>
      </td>
      <td width="50%" align="center">
        <img src="./gif/2.png" alt="Kali Dark Red Split Editor & Controls" width="100%" style="border-radius: 8px; box-shadow: 0 4px 16px rgba(0,0,0,0.5);" />
        <br/>
        <strong>Balanced Active Tab Glow & Clean Tooltips</strong>
      </td>
    </tr>
  </table>
</div>

---

## 🌟 Why Kali Theme?

Most VS Code themes only change colors. **Kali Theme** is a complete, hardware-accelerated user experience suite combining:

- **Uncompromising Readability**: Crafted specifically for OLED monitors, high-refresh displays (120Hz/144Hz), and dark-room coding. Deep obsidian black surfaces (`#121316` / `#161616`) eliminate eye fatigue while vivid crimson (`#ec275f`), rose pink (`#ff828f`), and amber/purple syntax tokens maintain instant code comprehension.
- **Apple macOS Sequoia-Grade Motion Physics**: Authentic Quartz spring deceleration curves (`cubic-bezier(0.16, 1, 0.3, 1)`) give editor windows, tabs, and folders physical momentum without lag.
- **Silky-Smooth Tab Switching**: A gentle 160ms micro-glide replaces aggressive, rubber-band bouncing.
- **Granular Animation Selectors**: Multiple selectable animation options for Tabs, File Lists, Folders, Accordions, and Particle Sparks.
- **Optional Acrylic Blur**: Subtle blur for menus, quick input, and hover popups. It is off by default to minimize GPU usage.
- **1-Click Control Protection**: Zero-transform containment ensures hover cards, autocomplete hints, find/replace widgets (`Ctrl+F`), and tab close buttons (`✕`) always click and dismiss instantly.
- **Interactive Animation Studio**: An integrated visual playground to preview and configure animations and accent colors in real time.

---

## 🎨 Included Theme Palettes

| Palette                    | Description                                                                  | Primary Accents                 | Best For                                  |
| :------------------------- | :--------------------------------------------------------------------------- | :------------------------------ | :---------------------------------------- |
| **Kali Dark** _(Flagship)_ | Ultra-deep obsidian black with vibrant neon crimson and balanced rose glow.  | `#161616`, `#ec275f`, `#ff828f` | OLED displays, night sessions, high focus |
| **Kali Dark Default**      | Balanced dark slate-charcoal with refined crimson and warm pastel syntax.    | `#191a1f`, `#ec275f`, `#ffd166` | All-day engineering, bright monitors      |
| **Kali Light**             | High-contrast crisp light theme with rich ruby and cherry red syntax tokens. | `#ffffff`, `#be1100`, `#7d4455` | Daytime coding, sunlit offices            |

---

## ⚡ Complete Feature Breakdown & User Use Cases

### 1. 🖥️ Silky-Smooth Tab Switching & Gentle File Open Glide

- **What it does**: Switching between open tabs or opening files triggers a gentle, silky-smooth micro-entrance (`scale(0.99)` with `translateY(2px)` and soft opacity dissolve to `scale(1)` at `160ms`) governed by an authentic Apple Quartz ease-out curve (`cubic-bezier(0.16, 1, 0.3, 1)`).
- **Problem Solved**: Completely eliminates excessive, rubber-band bouncing and screen vibration during rapid file switching.
- **User Use Cases**:
  - Cycling through open tabs using `Ctrl + Tab` or `Alt + 1..9`.
  - Opening files via Quick Open (`Ctrl + P` / `Cmd + P`).
  - Double-clicking files in the File Explorer tree.

---

### 2. 📑 Multi-Option Tab Opening Animation Effects

- **What it does**: Lets you customize the visual physics when opening a new editor tab.
- **Available Styles**:
  1. `macos-maximize` _(Default)_: Authentic macOS Quartz zoom & spring overshoot bounce.
  2. `slide-smooth`: Horizontal left-to-right glide with spring cushion settle.
  3. `elastic-pop`: Center pop-in with dynamic spring scale bounce.
  4. `fade-clean`: High-FPS clean opacity dissolve for minimalists.
  5. `none`: Instant zero-latency opening without motion.
- **Config Key**: `"kaliTheme.tabAnimationEffect"`

---

### 3. 🛡️ 1-Click Tab Close Protection (Short & Long Filename Tabs)

- **What it does**: Closing tabs performs a smooth collapse (`scale(0)` with width reduction to `0px`), allowing neighboring tabs to slide gracefully into place.
- **Reliability Engineering**:
  - **Large Tab Name Fix**: Tabs with long filenames (e.g. `AbstractAuthenticationProviderFactoryBeanImpl.ts`) are protected with zero-transform containment on `.tab-actions` and `.codicon-close`. The close button never shifts away or misses clicks under hover.
  - **Spark Suppression**: Clicking the tab close button specifically suppresses particle spark generation, keeping tab dismissal clean and distraction-free.
- **Trigger Actions**:
  - Pressing `Ctrl + W` / `Cmd + W`.
  - Clicking the `✕` close button on any active or inactive tab.

---

### 4. 📂 Multi-Option Folder Open & Close Animations (File Explorer)

- **What it does**: Expanding and collapsing folders in the File Explorer sidebar animates with fluid chevron rotations, smooth folder icon pulses, and cascading row reveals.
- **Available Styles**:
  1. `macos-rotate-spring` _(Default)_: 90-degree macOS Quartz spring twistie rotation with icon pop-scale (`1.18x`).
  2. `smooth-slide-glide`: Horizontal slide-in with cascading child row reveal.
  3. `elastic-expand`: Energetic elastic expand with overshoot and settle.
  4. `clean-fade`: Minimal, distraction-free opacity fade-in.
  5. `none`: Instant static expand without animation.
- **Unobstructed Folder Icons**: The twistie rotation is scoped strictly to the chevron pseudo-element (`:before`), preventing the twistie container from overlapping or hiding open folder icons across standard VS Code icons, Seti, Material Icon Theme, and `vscode-icons` (`.custom-icon`).
- **Trigger Actions**:
  - Clicking any directory in the File Explorer tree.
  - Expanding or collapsing folders via keyboard arrows (`Right Arrow` / `Left Arrow`).

---

### 5. 🔽 Multi-Option Accordion Section Animations (Sidebar & Panels)

- **What it does**: Expanded panes in the primary sidebar and bottom panel get the same glowing top/bottom accent lines as the active editor tab, plus a left accent stripe, spring chevron rotation, and fluid body reveal.
- **Available Styles**:
  1. `macos-spring-chevron` _(Default)_: 90-degree spring chevron rotation with glowing active-header accent lines.
  2. `glow-pulse-slide`: Ambient neon accent pulse with slide-down body cascade.
  3. `elastic-snap`: Elastic snap with settle bounce.
  4. `clean-fade`: Clean opacity fade.
  5. `none`: Static instant pane toggle.
- **Panes Covered**: Explorer sections, Outline, Timeline, NPM Scripts, Search, and Source Control.
- **Trigger Actions**:
  - Clicking pane headers in the sidebar or bottom drawer.

---

### 6. 🔍 Find & Replace Widget Overhaul (`Ctrl + F` / `Ctrl + H`)

- **What it does**: Provides a fluid slide-down entrance animation (`kali-find-open`) for the search and replace overlay.
- **1-Click Close Guarantee**:
  - Scoped strictly to `.find-widget.visible`. When dismissed, it collapses immediately to `translateY(calc(-100% - 12px))` with `pointer-events: none`.
  - Includes a dedicated 1-click capture dismiss handler so clicking `✕` or pressing `Escape` closes the search overlay immediately without getting stuck or locked by animation keyframes.
  - Particle sparks are suppressed inside search and replace inputs for clean, distraction-free text editing.
- **Trigger Actions**:
  - Pressing `Ctrl + F` (Find) or `Ctrl + H` (Replace).
  - Pressing `Escape` or clicking `✕` to close.

---

### 7. 🚨 Balanced Active Tab Glow & Synchronized Top Border

- **What it does**: The active tab features a solid 2px accent indicator with a refined, balanced ambient neon glow (`6px - 12px` bloom) along its bottom edge, paired with a matching top border glow.
- **Why it matters**: In deep dark themes with 20+ open tabs, identifying your active file is instant without causing eye fatigue or glare.
- **Custom Accent Sync**: Automatically adopts your chosen `"kaliTheme.accentColor"`.

---

### 8. 🎴 Multi-Option 3D Perspective Card Flip List Animations

- **What it does**: List items flip into view using true 3D perspective (`perspective(600px)`), rotating in along the X-axis from `-70deg` with a spring bounce. The first 8 visible rows feature **staggered cascade delays** (`20ms`, `40ms`, `60ms`...) so items tumble open sequentially like a freshly shuffled deck of cards.
- **Available Styles**:
  1. `3d-flip` _(Default)_: Cyberpunk 3D perspective card flip-in.
  2. `slide-glide`: Smooth horizontal slide & glide from the left.
  3. `pop-scale`: Modern zoom pop-in.
  4. `fade-stagger`: Staggered cascade fade-in.
  5. `none`: Standard static list rendering.
- **Interactive 3D Tilt**: Hovering over any list row tilts it forward by `-4deg` with a subtle `4px` slide for tactile feedback.
- **Trigger Actions**:
  - Quick Open & File Search (`Ctrl + P`).
  - Command Palette (`Ctrl + Shift + P`).
  - File Explorer sidebar navigation.
  - Settings Tree and Extensions lists.

---

### 9. ✨ Multi-Option Interactive Particle Spark Effects

- **What it does**: Left-clicking anywhere inside the editor canvas, line numbers, margins, or tab headers unleashes an explosion of 12–20 glowing particle sparks radiating with authentic physical velocity, gravity, air drag, and fading trails.
- **Available Spark Styles**:
  1. `fire-crimson` _(Default)_: Signature Kali Crimson Fire (neon red, pink, ruby).
  2. `electric-cyber`: Electric Cyber (cyan, electric blue, purple).
  3. `golden-star`: Golden Starburst (twinkling 4-point gold stars).
  4. `rainbow-neon`: Vibrant multi-color prism explosion.
  5. `subtle-glow`: Soft ambient floating light motes.
  6. `none`: Disable spark particle effects.
- **Smart Suppression**: Automatically suppressed on tab close buttons, find & replace widgets, menus, and modal dialogs.
- **Config Key**: `"kaliTheme.sparkEffectType"`

---

### 10. 🎨 Interactive Animation Studio & Live Preview (`kaliTheme.openShowcase`)

- **What it does**: Built-in interactive visual playground webview accessible via `Ctrl + Shift + P` &rarr; **`Kali Theme: Open Animation Studio & Live Preview`**.
- **Studio Capabilities**:
  - **Interactive Mock Sidebar**: Real interactive folders (`src`, `components`, `styles`) and accordion sections (`EXPLORER`, `OUTLINE`, `TIMELINE`) to test folder and accordion animations live.
  - **Instant Live Preview Buttons**: Test Tab opening, List tumbling, Folder expansion, Accordion snapping, and Spark particle styles with a single click.
  - **Persistent Effect Toggles**: Turn neon glow, smooth caret, scanlines, Matrix rain, and typing sparks on or off; choices are saved and applied to the live editor after reloading the workbench.
  - **Accent Color Picker & Swatches**: Real-time color wheel and 6 quick presets (`#ff828f` Rose, `#ec275f` Crimson, `#00f3ff` Cyber Cyan, `#a27ef5` Neon Purple, `#ffd166` Amber Gold, `#06d6a0` Emerald).
  - **One-Click Settings Save**: Persists your chosen options directly to VS Code's `settings.json`.

---

### 11. 🌈 Custom Accent Color System

- **What it does**: Allows you to customize the primary glowing accent of the entire suite to any CSS hex color.
- **What it updates**:
  - Active tab bottom and top glowing accent borders.
  - Folder open indicator and accordion header accent bars.
  - Spark particle color palettes.
- **Config Key**: `"kaliTheme.accentColor"` (e.g. `"#ff828f"`, `"#00f3ff"`, `"#a27ef5"`).

---

### 12. ⚡ Fluid 60fps / 120Hz Hardware-Accelerated Caret Gliding

- **What it does**: Hardware-accelerated smooth cursor glide (`editor.cursorSmoothCaretAnimation: "on"` and `editor.cursorBlinking: "smooth"`). Your cursor smoothly flows across characters rather than teleporting.
- **Instant Scrolling Preserved**: Smooth mouse wheel scrolling is disabled by default (`editor.smoothScrolling: false`, `workbench.list.smoothScrolling: false`) so your mouse wheel maintains instant, snappy line-by-line navigation without scroll lag.

---

### 13. 🎯 Pixel-Perfect Tooltips & Zero-Transform Overlay Protection

- **What it does**: Editor hover popups (`.monaco-hover`), autocomplete suggestions (`.suggest-widget`), parameter hints, and context menus are protected with **Zero-Transform Containment**. They appear right at the hovered word with a gentle opacity fade-in.
- **Why it matters**: Prevents the common VS Code bug where CSS transforms shift hover popups hundreds of pixels away to the screen edges.

---

### 14. 🛡️ Native OS Reduced-Motion Accessibility Compliance

- **What it does**: Automatically checks `@media (prefers-reduced-motion: reduce)`. If your operating system has accessibility reduced-motion enabled, all animations instantly switch to `0.01ms` durations.

---

## 🚀 Quick Start: Installation & Setup

### For Visual Studio Code

#### Step 1: Install the Theme

Search for **`Kali Theme`** in the Extensions view (`Ctrl + Shift + X`) and click **Install**.

#### Step 2: Select Your Color Theme

1. Press `Ctrl + K, Ctrl + T` (or `Cmd + K, Cmd + T` on macOS).
2. Choose **`Kali Dark`** (or `Kali Dark Default` / `Kali Light`).

#### Step 3: Enable the Motion Suite

1. Press `Ctrl + Shift + P` (or `Cmd + Shift + P` on macOS).
2. Type and run: **`Kali Theme: Install UI Animations & Transitions`**.
3. If prompted to install **Custom CSS and JS Loader**, click **Install**.
4. When prompted, reload the window via `Ctrl + Shift + P` &rarr; **`Developer: Reload Window`**.

---

### For Google Antigravity IDE

Because Antigravity IDE is built on modern VS Code architecture, Kali Theme is 100% compatible.

1. **Package to VSIX**:
   ```bash
   npx @vscode/vsce package
   ```
2. **Install in Antigravity IDE**:
   - Open Antigravity IDE.
   - Press `Ctrl + Shift + P` &rarr; choose **`Extensions: Install from VSIX...`**.
   - Select the generated `.vsix` file.
3. **Select Theme**:
   - Press `Ctrl + K, Ctrl + T` &rarr; select **`Kali Dark`**.

---

## ⌨️ Command Palette Reference

Press `Ctrl + Shift + P` / `Cmd + Shift + P` to access all extension commands:

| Command                                                 | Action                                                                                                                        |
| :------------------------------------------------------ | :---------------------------------------------------------------------------------------------------------------------------- |
| **`Kali Theme: Open Animation Studio & Live Preview`**  | Opens the interactive showcase webview with live animation controls, mock sidebar, accent color picker, and settings manager. |
| **`Kali Theme: Install UI Animations & Transitions`**   | Registers CSS/JS handlers in your settings and injects the animation suite.                                                   |
| **`Kali Theme: Uninstall UI Animations & Transitions`** | Safely removes all custom CSS/JS imports and resets UI settings back to factory defaults.                                     |
| **`Kali Theme: Apply Settings & Reload Animations`**    | Re-applies your custom animation styles and accent color, then prompts for window reload.                                     |
| **`Kali Theme: Enable Smooth Caret Glide`**             | Activates fluid caret glide acceleration.                                                                                     |
| **`Kali Theme: Reset Animations to VS Code Default`**   | Disables all animation settings with one click.                                                                               |

---

## ⚙️ Complete Settings Reference & Configuration Guide

You can configure animations directly from the **VS Code Settings UI** (`Ctrl + ,` &rarr; search **`Kali Theme`**) or by adding the following block to your `settings.json`:

```jsonc
{
  // ─── Theme Selection ───
  "workbench.colorTheme": "Kali Dark",

  // ─── Master Animation Switch ───
  "kaliTheme.enableAnimations": true,

  // ─── Tab Animation Effect ───
  // Options: "macos-maximize" | "slide-smooth" | "elastic-pop" | "fade-clean" | "none"
  "kaliTheme.tabAnimationEffect": "macos-maximize",

  // ─── List & Explorer Animation Effect ───
  // Options: "3d-flip" | "slide-glide" | "pop-scale" | "fade-stagger" | "none"
  "kaliTheme.listAnimationEffect": "3d-flip",

  // ─── Folder Open/Close Animation Effect (File Explorer) ───
  // Options: "macos-rotate-spring" | "smooth-slide-glide" | "elastic-expand" | "clean-fade" | "none"
  "kaliTheme.folderAnimationEffect": "macos-rotate-spring",

  // ─── Accordion Section Animation Effect (Panels & Sidebar) ───
  // Options: "macos-spring-chevron" | "glow-pulse-slide" | "elastic-snap" | "clean-fade" | "none"
  "kaliTheme.accordionAnimationEffect": "macos-spring-chevron",

  // ─── Particle Spark Style on Click ───
  // Options: "fire-crimson" | "electric-cyber" | "golden-star" | "rainbow-neon" | "subtle-glow" | "none"
  "kaliTheme.sparkEffectType": "fire-crimson",

  // ─── Custom Accent Color ───
  // Enter any valid hex color for active tab glow, top borders, and particles
  "kaliTheme.accentColor": "#ff828f",

  // ─── Granular Feature Toggles ───
  "kaliTheme.enableTabAnimations": true,
  "kaliTheme.enable3DFlipList": true,
  "kaliTheme.enableFolderAnimations": true,
  "kaliTheme.enableAccordionAnimations": true,
  "kaliTheme.enableSparkEffect": true,

  // ─── Caret Motion & Performance ───
  "editor.cursorSmoothCaretAnimation": "on",
  "editor.cursorBlinking": "smooth",

  // ─── Snappy Instant Scrolling (Recommended) ───
  "editor.smoothScrolling": false,
  "workbench.list.smoothScrolling": false,
}
```

### Settings Options Breakdown

| Setting Key                           | Type      | Default                  | Available Options / Description                                                                    |
| :------------------------------------ | :-------- | :----------------------- | :------------------------------------------------------------------------------------------------- |
| `kaliTheme.enableAnimations`          | `boolean` | `true`                   | **Master switch** for all UI animations and transitions.                                           |
| `kaliTheme.tabAnimationEffect`        | `enum`    | `"macos-maximize"`       | `"macos-maximize"`, `"slide-smooth"`, `"elastic-pop"`, `"fade-clean"`, `"none"`                    |
| `kaliTheme.listAnimationEffect`       | `enum`    | `"3d-flip"`              | `"3d-flip"`, `"slide-glide"`, `"pop-scale"`, `"fade-stagger"`, `"none"`                            |
| `kaliTheme.folderAnimationEffect`     | `enum`    | `"macos-rotate-spring"`  | `"macos-rotate-spring"`, `"smooth-slide-glide"`, `"elastic-expand"`, `"clean-fade"`, `"none"`      |
| `kaliTheme.accordionAnimationEffect`  | `enum`    | `"macos-spring-chevron"` | `"macos-spring-chevron"`, `"glow-pulse-slide"`, `"elastic-snap"`, `"clean-fade"`, `"none"`         |
| `kaliTheme.sparkEffectType`           | `enum`    | `"fire-crimson"`         | `"fire-crimson"`, `"electric-cyber"`, `"golden-star"`, `"rainbow-neon"`, `"subtle-glow"`, `"none"` |
| `kaliTheme.accentColor`               | `string`  | `"#ff828f"`              | Any CSS hex color (`#ff828f`, `#00f3ff`, `#a27ef5`, `#ffd166`, etc.)                               |
| `kaliTheme.enableTabAnimations`       | `boolean` | `true`                   | Toggle tab opening and closing transitions.                                                        |
| `kaliTheme.enableFolderAnimations`    | `boolean` | `true`                   | Toggle folder expand/collapse animations in File Explorer.                                         |
| `kaliTheme.enableAccordionAnimations` | `boolean` | `true`                   | Toggle accordion expand/collapse animations in sidebar panes.                                      |
| `kaliTheme.enable3DFlipList`          | `boolean` | `true`                   | Toggle 3D card flip-in for list items and menus.                                                   |
| `kaliTheme.enableSparkEffect`         | `boolean` | `true`                   | Toggle canvas particle spark explosions on mouse click.                                            |
| `kaliTheme.smoothAnimations`          | `boolean` | `true`                   | Toggle native VS Code smooth caret motion.                                                         |
| `kaliTheme.neonGlow`                  | `boolean` | `true`                   | Toggle pulsing glow around the live editor caret and in the Studio preview.                         |
| `kaliTheme.enableCyberScanlines`      | `boolean` | `true`                   | Toggle scanlines over live editors and in the Studio preview.                                       |
| `kaliTheme.enableMatrixDigitalRain`   | `boolean` | `true`                   | Toggle low-rate Matrix rain over live editors and in the Studio preview.                            |
| `kaliTheme.neonGlowIntensity`         | `number`  | `1`                      | Set pulsing neon glow intensity (`0.2`–`1.5`) in the editor and Studio.                             |
| `kaliTheme.cyberScanlinesOpacity`     | `number`  | `0.75`                   | Set Cyber Scanlines opacity (`0`–`1`) in the editor and Studio.                                     |
| `kaliTheme.matrixDigitalRainSpeed`   | `number`  | `35`                     | Set Matrix Rain speed (`15`–`60`) in the editor and Studio.                                         |
| `kaliTheme.enableTypeToSpark`         | `boolean` | `true`                   | Toggle typing sparks in live editors and the Studio playground.                                    |

---

## ❓ Frequently Asked Questions (FAQ)

### Q: Why does VS Code say "Your Code installation appears to be corrupt"?

> **Answer**: This is completely normal and expected. When the **Custom CSS and JS Loader** or direct injection registers custom styles into `workbench.html`, VS Code's internal checksum check detects that the core HTML file was modified and shows an advisory notice. You can safely click the **gear icon** on the notification and select **"Don't Show Again"**.

### Q: How do I update my animation styles after changing settings?

> **Answer**:
>
> 1. Ensure **Custom CSS and JS Loader** is installed. If it is missing, **`Kali Theme: Install UI Animations & Transitions`** offers to install it.
> 2. In the Animation Studio, click **Save Settings & Apply**, then accept the **Reload Window** prompt. The command also sets up the workbench CSS/JS imports if needed.
> 3. The Studio preview updates immediately; live-workbench CSS and JavaScript effects take effect after the window reload.

### Q: Does this impact typing latency or CPU usage?

> **Answer**: Workbench effects are limited to the UI areas that need them, and list motion is scoped to sidebar rows. The Animation Studio releases its webview when hidden; its matrix preview pauses in the background, and particle drawing stops between bursts. Autocomplete, parameter hints, and syntax tokenization are untouched.

### Q: How do I completely uninstall the animations and restore default VS Code?

> **Answer**:
>
> 1. Press `Ctrl + Shift + P` &rarr; run **`Kali Theme: Uninstall UI Animations & Transitions`**.
> 2. Reload VS Code. All custom CSS and JS injections will be completely removed.

### Q: How to fixed `VS Code installation appears to be corrupt`?

> **Answer**:
>
> 1. As it good to know that this message is not actually the crrupt error. When we use `EXTERNAL` &rarr; run **`CSS OR JS`** in VS Code this message apears.
> 2. We need to jus ignore it.

---

## 📬 Support & Feedback

- **GitHub Repository**: [kailash-shaw/vscode-dark-red-theme](https://github.com/kailash-shaw/vscode-dark-red-theme)
- **Issue Tracker**: [Report a Bug or Request an Animation](https://github.com/kailash-shaw/vscode-dark-red-theme/issues)
- **Author**: Kailash Shaw ([kailash.shaw17@gmail.com](mailto:kailash.shaw17@gmail.com))

**Enjoy coding with Kali Dark Red & macOS Motion!** ⚡🔥
