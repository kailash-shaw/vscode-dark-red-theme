const vscode = require('vscode');
const path = require('path');
const fs = require('fs');

/**
 * Current Webview Panel instance
 */
let currentShowcasePanel = undefined;
let settingsApplyTimer = undefined;

/**
 * Status bar item for UI Animations
 */
let kaliStatusBarItem = undefined;

const CUSTOM_CSS_EXTENSION_ID = 'be5invis.vscode-custom-css';
const INSTALL_COMMAND = 'extension.installCustomCSS';
const UNINSTALL_COMMAND = 'extension.uninstallCustomCSS';

/**
 * Formats a clean file URI for Custom CSS Loader (avoiding %3A encoding on Windows)
 */
function getCleanFileUri(filePath) {
  const normalized = filePath.replace(/\\/g, '/');
  return normalized.startsWith('/') ? `file://${normalized}` : `file:///${normalized}`;
}

function normalizeKaliAssetImports(imports, cssUri, handlerUri) {
  const isAsset = (value, fileName) =>
    typeof value === 'string' &&
    value.replace(/\\/g, '/').toLowerCase().endsWith(`/styles/${fileName}`);
  const hasCss = imports.some(item => isAsset(item, 'kali-animations.css'));
  const hasHandler = imports.some(item => isAsset(item, 'kali-tabs-handler.js'));
  const normalized = imports.filter(item =>
    !isAsset(item, 'kali-animations.css') && !isAsset(item, 'kali-tabs-handler.js')
  );

  if (hasCss) normalized.push(cssUri);
  if (hasHandler) normalized.push(handlerUri);
  return normalized;
}

function writeFileIfChanged(filePath, contents) {
  try {
    if (fs.readFileSync(filePath, 'utf8') === contents) {
      return;
    }
  } catch (err) {
    if (err.code !== 'ENOENT') {
      throw err;
    }
  }
  fs.writeFileSync(filePath, contents, 'utf8');
}

function scheduleKaliSettingsApply(context) {
  clearTimeout(settingsApplyTimer);
  settingsApplyTimer = setTimeout(() => {
    settingsApplyTimer = undefined;
    applyKaliSettings(context).catch(err => {
      console.error('Could not apply Kali Theme settings:', err);
      vscode.window.showErrorMessage('Could not apply Kali Theme settings: ' + err.message);
    });
  }, 150);
}

function getEnumSetting(config, key, values, fallback) {
  const value = config.get(key, fallback);
  return values.includes(value) ? value : fallback;
}

function getNumberSetting(config, key, min, max, fallback) {
  const value = config.get(key, fallback);
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

/**
 * Verifies if Custom CSS and JS Loader is installed, prompting to install if missing
 * Modeled on VSCode-Animations InstallationManager.verifyInstallMethod
 * @returns {boolean}
 */
function verifyCustomCSSExtension() {
  const ext = vscode.extensions.getExtension(CUSTOM_CSS_EXTENSION_ID);
  if (!ext) {
    vscode.window.showErrorMessage(
      'Kali Animations: Please install "Custom CSS and JS Loader" for workbench animations to activate.',
      'Install Custom CSS and JS'
    ).then(selection => {
      if (selection === 'Install Custom CSS and JS') {
        vscode.commands.executeCommand('workbench.extensions.installExtension', CUSTOM_CSS_EXTENSION_ID);
      }
    });
    return false;
  }
  return true;
}

/**
 * @param {vscode.ExtensionContext} context
 */
function activate(context) {
  console.log('Kali Theme UI & Animation Engine activated.');

  // Create Status Bar Item
  initStatusBarItem(context);

  // Register: Open Animation Showcase & Preview
  const openShowcaseCommand = vscode.commands.registerCommand('kaliTheme.openShowcase', () => {
    openAnimationShowcase(context);
  });

  // Register: Install / Enable Full UI Animations
  const installAnimationsCommand = vscode.commands.registerCommand('kaliTheme.installAnimations', async () => {
    await installFullAnimations(context);
  });

  const installAliasCommand = vscode.commands.registerCommand('kaliTheme.enableNeonGlow', async () => {
    await installFullAnimations(context);
  });

  // Register: Uninstall / Disable UI Animations
  const uninstallAnimationsCommand = vscode.commands.registerCommand('kaliTheme.uninstallAnimations', async () => {
    await uninstallFullAnimations(context);
  });

  const uninstallAliasCommand = vscode.commands.registerCommand('kaliTheme.disableNeonGlow', async () => {
    await uninstallFullAnimations(context);
  });

  // Register: Enable Smooth Caret
  const enableSmoothAnimationsCommand = vscode.commands.registerCommand('kaliTheme.enableSmoothAnimations', async () => {
    await setSmoothCaretEnabled(true);
    vscode.window.showInformationMessage(
      '⚡ Smooth Caret Glide Enabled!',
      'Open Preview'
    ).then(selection => {
      if (selection === 'Open Preview') {
        openAnimationShowcase(context);
      }
    });
  });

  // Register: Reset Animations to Default
  const disableSmoothAnimationsCommand = vscode.commands.registerCommand('kaliTheme.disableSmoothAnimations', async () => {
    await setSmoothCaretEnabled(false);
    vscode.window.showInformationMessage('Reset animations to VS Code defaults.');
  });

  // Register: Apply Settings & Reload (reads all kaliTheme.* settings, re-injects)
  const applySettingsCommand = vscode.commands.registerCommand('kaliTheme.applySettings', async () => {
    await applyKaliSettings(context);
    vscode.window.showInformationMessage(
      '✅ Kali settings applied! Reload window to see changes.',
      'Reload Window'
    ).then(async selection => {
      if (selection === 'Reload Window') {
        await vscode.commands.executeCommand('workbench.action.reloadWindow');
      }
    });
  });

  // Watch for settings changes and auto-apply
  const configChangeListener = vscode.workspace.onDidChangeConfiguration(async event => {
    if (event.affectsConfiguration('kaliTheme')) {
      scheduleKaliSettingsApply(context);
    }
  });

  // Push all disposables
  context.subscriptions.push(
    openShowcaseCommand,
    installAnimationsCommand,
    installAliasCommand,
    uninstallAnimationsCommand,
    uninstallAliasCommand,
    enableSmoothAnimationsCommand,
    disableSmoothAnimationsCommand,
    applySettingsCommand,
    configChangeListener
  );
}

/**
 * Sets up the status bar button
 * @param {vscode.ExtensionContext} context
 */
function initStatusBarItem(context) {
  kaliStatusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
  kaliStatusBarItem.text = '$(pulse) Animations';
  kaliStatusBarItem.tooltip = 'macOS UI Animations & Transitions: Click to open preview & controls';
  kaliStatusBarItem.command = 'kaliTheme.openShowcase';
  kaliStatusBarItem.show();
  context.subscriptions.push(kaliStatusBarItem);
}

/**
 * Applies smooth fluid caret animations to VS Code configuration
 * @param {boolean} enable
 */
async function applySmoothSettings(enable) {
  const editorConfig = vscode.workspace.getConfiguration('editor');
  const target = vscode.ConfigurationTarget.Global;

  await editorConfig.update('cursorSmoothCaretAnimation', enable ? 'explicit' : 'off', target);
}

async function setSmoothCaretEnabled(enable) {
  const kaliConfig = vscode.workspace.getConfiguration('kaliTheme');
  await kaliConfig.update('smoothAnimations', enable, vscode.ConfigurationTarget.Global);
  await applySmoothSettings(enable);
}

/**
 * Reads all kaliTheme.* settings and writes a dynamic override CSS file
 * so the accent color, animation styles, and feature flags take effect immediately.
 * @param {vscode.ExtensionContext} context
 */
async function applyKaliSettings(context) {
  clearTimeout(settingsApplyTimer);
  settingsApplyTimer = undefined;
  const cfg = vscode.workspace.getConfiguration('kaliTheme');
  const configuredAccent = cfg.get('accentColor', '#ff828f');
  const accentColor = /^#[0-9a-fA-F]{6}$/.test(configuredAccent) ? configuredAccent : '#ff828f';
  const enableAll     = cfg.get('enableAnimations',      true);
  const enableBlur    = cfg.get('enableBlurEffects',     false);
  const enableSpark   = cfg.get('enableSparkEffect',     true);
  const enableTabs    = cfg.get('enableTabAnimations',   true);
  const enable3D      = cfg.get('enable3DFlipList',      true);
  const enableFolder  = cfg.get('enableFolderAnimations',true);
  const enableAccordion= cfg.get('enableAccordionAnimations', true);
  const enableNeonGlow = enableAll && cfg.get('neonGlow', true);
  const enableCyberScanlines = enableAll && cfg.get('enableCyberScanlines', true);
  const enableMatrixDigitalRain = enableAll && cfg.get('enableMatrixDigitalRain', true);
  const enableTypeToSpark = enableAll && cfg.get('enableTypeToSpark', true);
  const neonGlowIntensity = getNumberSetting(cfg, 'neonGlowIntensity', 0.2, 1.5, 1);
  const cyberScanlinesOpacity = getNumberSetting(cfg, 'cyberScanlinesOpacity', 0, 1, 0.75);
  const matrixDigitalRainSpeed = getNumberSetting(cfg, 'matrixDigitalRainSpeed', 15, 60, 35);
  const tabEffect = getEnumSetting(cfg, 'tabAnimationEffect',
    ['macos-maximize', 'slide-smooth', 'elastic-pop', 'fade-clean', 'none'], 'macos-maximize');
  const listEffect = getEnumSetting(cfg, 'listAnimationEffect',
    ['3d-flip', 'slide-glide', 'pop-scale', 'fade-stagger', 'none'], 'fade-stagger');
  const sparkType = getEnumSetting(cfg, 'sparkEffectType',
    ['fire-crimson', 'electric-cyber', 'golden-star', 'rainbow-neon', 'subtle-glow', 'none'], 'fire-crimson');
  const folderEffect = getEnumSetting(cfg, 'folderAnimationEffect',
    ['macos-rotate-spring', 'smooth-slide-glide', 'elastic-expand', 'clean-fade', 'none'], 'macos-rotate-spring');
  const accordionEffect = getEnumSetting(cfg, 'accordionAnimationEffect',
    ['macos-spring-chevron', 'glow-pulse-slide', 'elastic-snap', 'clean-fade', 'none'], 'macos-spring-chevron');

  // Map tab effect name to keyframe animation
  const tabAnimMap = {
    'macos-maximize': 'kali-tab-maximize',
    'slide-smooth':   'kali-tab-slide-smooth',
    'elastic-pop':    'kali-tab-elastic-pop',
    'fade-clean':     'kali-tab-fade-clean',
    'none':           'none'
  };
  const chosenTabAnim = tabAnimMap[tabEffect] || 'kali-tab-maximize';

  // Map list effect name to keyframe animation
  const listAnimMap = {
    '3d-flip':      'kali-list-flip-in',
    'slide-glide':  'kali-list-slide-glide',
    'pop-scale':    'kali-list-pop-scale',
    'fade-stagger': 'kali-list-fade-stagger',
    'none':         'none'
  };
  const chosenListAnim = listAnimMap[listEffect] || 'kali-list-flip-in';

  // Map folder effect name to keyframe animation
  const folderAnimMap = {
    'macos-rotate-spring': 'kali-folder-pop',
    'smooth-slide-glide':  'kali-folder-slide',
    'elastic-expand':      'kali-folder-elastic',
    'clean-fade':          'kali-folder-fade',
    'none':                'none'
  };
  const chosenFolderAnim = folderAnimMap[folderEffect] || 'kali-folder-pop';

  // Map accordion effect name to keyframe animation
  const accordionAnimMap = {
    'macos-spring-chevron': 'kali-accordion-open-glow',
    'glow-pulse-slide':     'kali-accordion-pulse',
    'elastic-snap':         'kali-accordion-elastic',
    'clean-fade':           'kali-accordion-fade',
    'none':                 'none'
  };
  const chosenAccordionAnim = accordionAnimMap[accordionEffect] || 'kali-accordion-open-glow';

  // Build dynamic CSS override
  const dynamicCss = [
    '/* ── Kali Dynamic Settings Override (auto-generated, do not edit) ── */',
    ':root {',
    `  --kali-accent: ${accentColor};`,
    `  --kali-spark-color: ${accentColor};`,
    `  --kali-tab-anim: ${chosenTabAnim};`,
    `  --kali-list-anim: ${chosenListAnim};`,
    `  --kali-folder-anim: ${chosenFolderAnim};`,
    `  --kali-accordion-anim: ${chosenAccordionAnim};`,
    '}',
    '',
    enableCyberScanlines ? [
      '.monaco-editor.kali-cyber-scanlines::after {',
      '  content: "";',
      '  position: absolute;',
      '  inset: 0;',
      '  z-index: 20;',
      '  pointer-events: none;',
      '  background: repeating-linear-gradient(to bottom, rgba(255, 112, 142, 0.045) 0, rgba(255, 112, 142, 0.045) 1px, transparent 1px, transparent 6px);',
      `  opacity: ${cyberScanlinesOpacity};`,
      '  mix-blend-mode: screen;',
      '}',
    ].join('\n') : '',
    enableNeonGlow ? [
      '@keyframes kali-editor-neon-pulse {',
      `  0%, 100% { filter: drop-shadow(0 0 ${2 * neonGlowIntensity}px var(--kali-accent)); }`,
      `  50% { filter: drop-shadow(0 0 ${7 * neonGlowIntensity}px var(--kali-accent)); }`,
      '}',
      '.monaco-editor.kali-neon-glow .cursors-layer .cursor {',
      `  box-shadow: 0 0 ${5 * neonGlowIntensity}px var(--kali-accent), 0 0 ${12 * neonGlowIntensity}px color-mix(in srgb, var(--kali-accent) 60%, transparent);`,
      '  animation: kali-editor-neon-pulse 1.6s ease-in-out infinite;',
      '}',
    ].join('\n') : '',
    enableMatrixDigitalRain ? [
      '.monaco-editor .kali-matrix-rain {',
      '  position: absolute;',
      '  inset: 0;',
      '  z-index: 15;',
      '  width: 100%;',
      '  height: 100%;',
      '  opacity: 0.2;',
      '  pointer-events: none;',
      '  mix-blend-mode: screen;',
      '}',
    ].join('\n') : '',
    /* Master kill-switch */
    !enableAll ? [
      '.monaco-workbench .part.editor .editor-instance,',
      '.tabs-container > .tab.newTab,',
      '.tabs-container > .tab.deletedTab,',
      '.monaco-workbench .part.sidebar .monaco-list-row,',
      '.monaco-tl-twistie,',
      '.pane-header,',
      '.pane-header .codicon,',
      '.pane-body {',
      '  animation: none !important;',
      '  transition: none !important;',
      '}',
    ].join('\n') : '',
    /* Tab animations off or chosen none */
    (!enableTabs || chosenTabAnim === 'none') ? [
      '.tabs-container > .tab.newTab,',
      '.tabs-container > .tab.deletedTab {',
      '  animation: none !important;',
      '}',
    ].join('\n') : '',
    /* List animations off or chosen none */
    (!enable3D || chosenListAnim === 'none') ? [
      '.monaco-workbench .part.sidebar .monaco-list-row {',
      '  animation: none !important;',
      '}',
    ].join('\n') : '',
    /* Folder animations off or chosen none */
    (!enableFolder || chosenFolderAnim === 'none') ? [
      '.monaco-list-row[aria-expanded="true"] .custom-icon,',
      '.monaco-list-row[aria-expanded="true"] .folder-icon::before,',
      '.monaco-list-row[aria-expanded="true"] .rootfolder-icon::before {',
      '  animation: none !important;',
      '}',
      '.monaco-tl-twistie:before {',
      '  transition: none !important;',
      '}',
      '.monaco-list-row[aria-expanded="true"] .monaco-tl-twistie,',
      '.monaco-list-row[aria-expanded="true"] .monaco-tl-twistie::before {',
      '  color: inherit !important;',
      '  text-shadow: none !important;',
      '}',
    ].join('\n') : '',
    /* Accordion animations off or chosen none */
    (!enableAccordion || chosenAccordionAnim === 'none') ? [
      '.monaco-pane-view .pane.expanded > .pane-header::before,',
      '.pane-header::before {',
      '  animation: none !important;',
      '}',
      '.pane-header,',
      '.pane-header .codicon,',
      '.pane-body {',
      '  transition: none !important;',
      '  animation: none !important;',
      '}',
    ].join('\n') : '',
    enableBlur ? [
      '@supports (backdrop-filter: blur(1px)) {',
      '  .quick-input-widget {',
      '    background-color: color-mix(in srgb, var(--vscode-quickInput-background, #191a1f) 88%, transparent) !important;',
      '    backdrop-filter: blur(7px) saturate(115%) !important;',
      '  }',
      '  .monaco-hover:not(.hidden) {',
      '    background-color: color-mix(in srgb, var(--vscode-editorHoverWidget-background, #191a1f) 90%, transparent) !important;',
      '    backdrop-filter: blur(6px) saturate(110%) !important;',
      '  }',
      '}',
    ].join('\n') : '',
  ].filter(Boolean).join('\n');

  const settingsDir = context.globalStorageUri.fsPath;
  fs.mkdirSync(settingsDir, { recursive: true });
  const overridePath = path.join(settingsDir, 'kali-dynamic-settings.css');
  writeFileIfChanged(overridePath, dynamicCss);

  // Also write a small JS snippet so kali-tabs-handler.js can read settings
  const settingsJs = [
    '/* ── Kali Settings Bridge (auto-generated) ── */',
    `window.__kaliSettings = {`,
    `  accentColor:              '${accentColor}',`,
    `  enableSpark:              ${enableAll && enableSpark && sparkType !== 'none'},`,
    `  enableTabs:               ${enableAll && enableTabs && chosenTabAnim !== 'none'},`,
    `  enable3D:                 ${enableAll && enable3D && chosenListAnim !== 'none'},`,
    `  enableAnimations:         ${enableAll},`,
    `  enableFolderAnimations:   ${enableAll && enableFolder && chosenFolderAnim !== 'none'},`,
    `  enableAccordionAnimations:${enableAll && enableAccordion && chosenAccordionAnim !== 'none'},`,
    `  enableCyberScanlines:     ${enableCyberScanlines},`,
    `  enableMatrixDigitalRain:  ${enableMatrixDigitalRain},`,
    `  matrixDigitalRainSpeed:  ${matrixDigitalRainSpeed},`,
    `  enableTypeToSpark:        ${enableTypeToSpark},`,
    `  neonGlow:                 ${enableNeonGlow},`,
    `  tabAnimationEffect:       '${tabEffect}',`,
    `  listAnimationEffect:      '${listEffect}',`,
    `  sparkEffectType:          '${sparkType}',`,
    `  folderAnimationEffect:    '${folderEffect}',`,
    `  accordionAnimationEffect: '${accordionEffect}',`,
    `};`,
  ].join('\n');

  const settingsJsPath = path.join(settingsDir, 'kali-settings-bridge.js');
  writeFileIfChanged(settingsJsPath, settingsJs);

  // Ensure override CSS is in vscode_custom_css.imports
  const overrideUri  = getCleanFileUri(overridePath);
  const bridgeUri    = getCleanFileUri(settingsJsPath);
  const cssPath = path.join(context.extensionPath, 'styles', 'kali-animations.css');
  const cssUri = getCleanFileUri(cssPath);
  const handlerPath = path.join(context.extensionPath, 'styles', 'kali-tabs-handler.js');
  const handlerUri = getCleanFileUri(handlerPath);
  const config       = vscode.workspace.getConfiguration('vscode_custom_css');
  let imports = config.get('imports');
  if (!Array.isArray(imports)) imports = [];
  else imports = imports.slice();
  const normalizedImports = normalizeKaliAssetImports(imports, cssUri, handlerUri);
  const cleanedImports = normalizedImports.filter(item =>
    (item === overrideUri || !item.includes('kali-dynamic-settings.css')) &&
    (item === bridgeUri || !item.includes('kali-settings-bridge.js'))
  );
  let changed = cleanedImports.length !== imports.length ||
    cleanedImports.some((item, index) => item !== imports[index]);
  imports = cleanedImports;
  const animationsInstalled = imports.includes(cssUri);
  if (animationsInstalled) {
    const originalImports = imports.slice();
    const hasHandler = imports.includes(handlerUri);
    imports = imports.filter(item =>
      item !== overrideUri && item !== bridgeUri && (!hasHandler || item !== handlerUri)
    );
    const baseCssIndex = imports.indexOf(cssUri);
    imports.splice(baseCssIndex + 1, 0, overrideUri, bridgeUri);
    if (hasHandler) imports.splice(baseCssIndex + 3, 0, handlerUri);
    changed = changed || imports.length !== originalImports.length ||
      imports.some((item, index) => item !== originalImports[index]);
  } else {
    const filteredImports = imports.filter(item => item !== overrideUri && item !== bridgeUri);
    changed = changed || filteredImports.length !== imports.length;
    imports = filteredImports;
  }
  if (changed) {
    await config.update('imports', imports, vscode.ConfigurationTarget.Global);
  }
}

function areWorkbenchAnimationsConfigured(context) {
  const config = vscode.workspace.getConfiguration('vscode_custom_css');
  const imports = config.get('imports');
  if (!Array.isArray(imports) || !vscode.extensions.getExtension(CUSTOM_CSS_EXTENSION_ID)) {
    return false;
  }
  const cssUri = getCleanFileUri(path.join(context.extensionPath, 'styles', 'kali-animations.css'));
  const handlerUri = getCleanFileUri(path.join(context.extensionPath, 'styles', 'kali-tabs-handler.js'));
  return imports.includes(cssUri) && imports.includes(handlerUri);
}

/**
 * Installs and enables the animation suite
 * Modeled on VSCode-Animations (BrandonKirbyson):
 * 1. Configures native smooth caret and fluid scrolling.
 * 2. Adds styles/kali-animations.css to vscode_custom_css.imports.
 * 3. Triggers Custom CSS Loader injection (extension.installCustomCSS).
 * @param {vscode.ExtensionContext} context
 */
async function installFullAnimations(context, preserveSmoothCaret = false) {
  const cssPath = path.join(context.extensionPath, 'styles', 'kali-animations.css');
  const cssUri = getCleanFileUri(cssPath);
  const jsPath = path.join(context.extensionPath, 'styles', 'kali-tabs-handler.js');
  const jsUri = getCleanFileUri(jsPath);
  const target = vscode.ConfigurationTarget.Global;

  try {
    // 1. Enable smooth caret & scrolling in VS Code native settings
    if (!preserveSmoothCaret) {
      await setSmoothCaretEnabled(true);
    }

    // 2. Configure vscode_custom_css.imports with CSS and JS handlers
    const config = vscode.workspace.getConfiguration('vscode_custom_css');
    let imports = config.get('imports') || [];
    if (!Array.isArray(imports)) {
      imports = [];
    }

    imports = normalizeKaliAssetImports(imports, cssUri, jsUri);
    if (!imports.includes(cssUri)) {
      imports.push(cssUri);
    }
    if (!imports.includes(jsUri)) {
      imports.push(jsUri);
    }
    await config.update('imports', imports, target);

    // Apply generated overrides after the base animation stylesheet is registered.
    await applyKaliSettings(context);

    // 3. Verify Custom CSS Loader extension and execute installation
    const isCustomCssInstalled = verifyCustomCSSExtension();
    if (isCustomCssInstalled) {
      try {
        await vscode.commands.executeCommand(INSTALL_COMMAND);
      } catch (cmdErr) {
        console.warn('installCustomCSS command error:', cmdErr);
      }

      vscode.window.showInformationMessage(
        '⚡ Animations & Transitions installed successfully! Reload window to apply.',
        'Reload Window',
        'Open Preview Studio'
      ).then(async selection => {
        if (selection === 'Reload Window') {
          await vscode.commands.executeCommand('workbench.action.reloadWindow');
        } else if (selection === 'Open Preview Studio') {
          openAnimationShowcase(context);
        }
      });
    } else {
      vscode.window.showInformationMessage(
        '⚡ Animations configured in settings! Please install "Custom CSS and JS Loader" to inject workbench animations.',
        'Install Custom CSS and JS',
        'Open Preview Studio'
      ).then(async selection => {
        if (selection === 'Install Custom CSS and JS') {
          vscode.commands.executeCommand('workbench.extensions.installExtension', CUSTOM_CSS_EXTENSION_ID);
        } else if (selection === 'Open Preview Studio') {
          openAnimationShowcase(context);
        }
      });
    }
  } catch (err) {
    console.error('Error applying animation settings:', err);
    vscode.window.showErrorMessage('Could not update animation settings: ' + err.message);
  }
}

/**
 * Uninstalls animation effects safely
 * @param {vscode.ExtensionContext} context
 */
async function uninstallFullAnimations(context) {
  const target = vscode.ConfigurationTarget.Global;

  try {
    await setSmoothCaretEnabled(false);

    // Remove from vscode_custom_css.imports
    const config = vscode.workspace.getConfiguration('vscode_custom_css');
    let imports = config.get('imports') || [];
    if (Array.isArray(imports)) {
      imports = imports.filter(item =>
        !item.includes('kali-animations') &&
        !item.includes('kali-tabs-handler') &&
        !item.includes('kali-dynamic-settings') &&
        !item.includes('kali-settings-bridge')
      );
      await config.update('imports', imports, target);
    }

    const ext = vscode.extensions.getExtension(CUSTOM_CSS_EXTENSION_ID);
    if (ext) {
      try {
        await vscode.commands.executeCommand(UNINSTALL_COMMAND);
      } catch (cmdErr) {
        console.warn('uninstallCustomCSS command error:', cmdErr);
      }
    }

    vscode.window.showInformationMessage(
      'Animations uninstalled and reset to defaults.',
      'Reload Window'
    ).then(async selection => {
      if (selection === 'Reload Window') {
        await vscode.commands.executeCommand('workbench.action.reloadWindow');
      }
    });
  } catch (err) {
    vscode.window.showErrorMessage('Error resetting animations: ' + err.message);
  }
}

/**
 * Sends the current extension settings to the Animation Studio webview.
 */
function postShowcaseSettings() {
  if (!currentShowcasePanel) return;
  const kaliCfg = vscode.workspace.getConfiguration('kaliTheme');
  currentShowcasePanel.webview.postMessage({
    type: 'initSettings',
    settings: {
      accentColor:              kaliCfg.get('accentColor', '#ff828f'),
      enableAnimations:         kaliCfg.get('enableAnimations', true),
      enableBlurEffects:        kaliCfg.get('enableBlurEffects', false),
      smoothCaret:              kaliCfg.get('smoothAnimations', true),
      neonGlow:                 kaliCfg.get('neonGlow', true),
      enableCyberScanlines:     kaliCfg.get('enableCyberScanlines', true),
      enableMatrixDigitalRain:  kaliCfg.get('enableMatrixDigitalRain', true),
      neonGlowIntensity:        kaliCfg.get('neonGlowIntensity', 1),
      cyberScanlinesOpacity:    kaliCfg.get('cyberScanlinesOpacity', 0.75),
      matrixDigitalRainSpeed:   kaliCfg.get('matrixDigitalRainSpeed', 35),
      enableTypeToSpark:        kaliCfg.get('enableTypeToSpark', true),
      enableSpark:              kaliCfg.get('enableSparkEffect', true),
      enableTabs:               kaliCfg.get('enableTabAnimations', true),
      enable3D:                 kaliCfg.get('enable3DFlipList', true),
      enableFolderAnimations:   kaliCfg.get('enableFolderAnimations', true),
      enableAccordionAnimations:kaliCfg.get('enableAccordionAnimations', true),
      tabAnimationEffect:       kaliCfg.get('tabAnimationEffect', 'macos-maximize'),
      listAnimationEffect:      kaliCfg.get('listAnimationEffect', 'fade-stagger'),
      sparkEffectType:          kaliCfg.get('sparkEffectType', 'fire-crimson'),
      folderAnimationEffect:    kaliCfg.get('folderAnimationEffect', 'macos-rotate-spring'),
      accordionAnimationEffect: kaliCfg.get('accordionAnimationEffect', 'macos-spring-chevron')
    }
  });
}

/**
 * Opens or focuses the interactive Animation Showcase Webview
 * @param {vscode.ExtensionContext} context
 */
function openAnimationShowcase(context) {
  const column = vscode.window.activeTextEditor
    ? vscode.window.activeTextEditor.viewColumn
    : undefined;

  if (currentShowcasePanel) {
    currentShowcasePanel.reveal(column);
    return;
  }

  currentShowcasePanel = vscode.window.createWebviewPanel(
    'kaliThemeShowcase',
    '⚡ UI Animation & Transition Studio',
    column || vscode.ViewColumn.One,
    {
      enableScripts: true,
      retainContextWhenHidden: false,
      localResourceRoots: [
        vscode.Uri.file(path.join(context.extensionPath, 'styles')),
        vscode.Uri.file(path.join(context.extensionPath, 'src', 'showcase'))
      ]
    }
  );

  const htmlPath = path.join(context.extensionPath, 'src', 'showcase', 'showcase.html');
  try {
    const htmlContent = fs.readFileSync(htmlPath, 'utf8');
    currentShowcasePanel.webview.html = htmlContent;
  } catch (err) {
    vscode.window.showErrorMessage('Could not load Showcase HTML: ' + err.message);
  }

  // Handle messages from the webview
  currentShowcasePanel.webview.onDidReceiveMessage(
    async message => {
      switch (message.command) {
        case 'ready':
          postShowcaseSettings();
          break;

        case 'installAnimations':
        case 'enableNeonGlow':
          await installFullAnimations(context);
          break;

        case 'enableSmoothAnimations':
          await setSmoothCaretEnabled(true);
          currentShowcasePanel.webview.postMessage({
            type: 'notification',
            text: 'Applied Smooth Caret Glide!',
            icon: '⚡'
          });
          break;

        case 'setSmoothCaret':
          try {
            await setSmoothCaretEnabled(message.enabled === true);
            currentShowcasePanel.webview.postMessage({
              type: 'notification',
              text: message.enabled === true ? 'Smooth caret enabled.' : 'Smooth caret disabled.',
              icon: message.enabled === true ? '⚡' : '⚪'
            });
          } catch (err) {
            console.error('Could not update smooth caret setting:', err);
            vscode.window.showErrorMessage('Could not update smooth caret setting: ' + err.message);
            currentShowcasePanel.webview.postMessage({
              type: 'notification',
              text: 'Could not update the smooth caret setting.',
              icon: '❌'
            });
          }
          break;

        case 'updatePreviewSettings':
          try {
            const kaliCfg = vscode.workspace.getConfiguration('kaliTheme');
            const target = vscode.ConfigurationTarget.Global;
            const updates = [
              ['neonGlow', message.neonGlow],
              ['enableCyberScanlines', message.enableCyberScanlines],
              ['enableMatrixDigitalRain', message.enableMatrixDigitalRain],
              ['enableTypeToSpark', message.enableTypeToSpark]
            ];
            await Promise.all(updates
              .filter(([, value]) => typeof value === 'boolean')
              .map(([key, value]) => kaliCfg.update(key, value, target)));
            await applyKaliSettings(context);
            currentShowcasePanel.webview.postMessage({
              type: 'notification',
              text: 'Saved. Use “Save Settings & Apply” to enable these effects in the live editor.',
              icon: 'ℹ️'
            });
          } catch (err) {
            console.error('Could not save Animation Studio preview settings:', err);
            vscode.window.showErrorMessage('Could not save Animation Studio preview settings: ' + err.message);
            currentShowcasePanel.webview.postMessage({
              type: 'notification',
              text: 'Could not save preview settings.',
              icon: '❌'
            });
          }
          break;

        case 'applySettings':
          try {
            const kaliCfg = vscode.workspace.getConfiguration('kaliTheme');
            const target = vscode.ConfigurationTarget.Global;
            const smoothCaretChanged = message.smoothCaret !== undefined &&
              kaliCfg.get('smoothAnimations') !== message.smoothCaret;
            const updates = [
              ['accentColor', message.accentColor],
              ['enableAnimations', message.enableAnimations],
              ['enableBlurEffects', message.enableBlurEffects],
              ['smoothAnimations', message.smoothCaret],
              ['neonGlow', message.neonGlow],
              ['enableCyberScanlines', message.enableCyberScanlines],
              ['enableMatrixDigitalRain', message.enableMatrixDigitalRain],
              ['neonGlowIntensity', message.neonGlowIntensity],
              ['cyberScanlinesOpacity', message.cyberScanlinesOpacity],
              ['matrixDigitalRainSpeed', message.matrixDigitalRainSpeed],
              ['enableTypeToSpark', message.enableTypeToSpark],
              ['enableSparkEffect', message.enableSpark],
              ['enableTabAnimations', message.enableTabs],
              ['enable3DFlipList', message.enable3D],
              ['enableFolderAnimations', message.enableFolderAnimations],
              ['enableAccordionAnimations', message.enableAccordionAnimations],
              ['tabAnimationEffect', message.tabAnimationEffect],
              ['listAnimationEffect', message.listAnimationEffect],
              ['sparkEffectType', message.sparkEffectType],
              ['folderAnimationEffect', message.folderAnimationEffect],
              ['accordionAnimationEffect', message.accordionAnimationEffect]
            ];
            await Promise.all(updates
              .filter(([key, value]) => value !== undefined && kaliCfg.get(key) !== value)
              .map(([key, value]) => kaliCfg.update(key, value, target)));
            if (smoothCaretChanged) {
              await applySmoothSettings(message.smoothCaret === true);
            }
            await applyKaliSettings(context);
            let applyNotice;
            if (!areWorkbenchAnimationsConfigured(context)) {
              await installFullAnimations(context, true);
              applyNotice = 'Saved. Install Custom CSS and JS Loader if prompted, then reload VS Code.';
            } else {
              const selection = await vscode.window.showInformationMessage(
                'Animation settings saved. Reload the window to apply them in the editor.',
                'Reload Window'
              );
              if (selection === 'Reload Window') {
                await vscode.commands.executeCommand('workbench.action.reloadWindow');
              }
              applyNotice = 'Animation settings saved. Reload the window to see them in the editor.';
            }
            currentShowcasePanel.webview.postMessage({
              type: 'notification',
              text: applyNotice,
              icon: '✅'
            });
          } catch (err) {
            console.error('Could not save Animation Studio settings:', err);
            vscode.window.showErrorMessage('Could not save Animation Studio settings: ' + err.message);
            currentShowcasePanel.webview.postMessage({
              type: 'notification',
              text: 'Could not save animation settings. Check the VS Code error message.',
              icon: '❌'
            });
          }
          break;

        case 'openSettings':
          vscode.commands.executeCommand('workbench.action.openSettings', 'kaliTheme');
          break;

        case 'switchTheme':
          if (message.theme) {
            try {
              await vscode.workspace.getConfiguration('workbench').update('colorTheme', message.theme, vscode.ConfigurationTarget.Global);
            } catch (e) {
              console.warn('switchTheme error:', e);
            }
          }
          break;

        case 'copyCss':
          const cssPath = path.join(context.extensionPath, 'styles', 'kali-animations.css');
          try {
            const cssContent = fs.readFileSync(cssPath, 'utf8');
            await vscode.env.clipboard.writeText(cssContent);
            currentShowcasePanel.webview.postMessage({
              type: 'notification',
              text: 'Animation CSS copied to clipboard!',
              icon: '📋'
            });
          } catch (e) {
            vscode.window.showErrorMessage('Failed to read CSS: ' + e.message);
          }
          break;
      }
    },
    undefined,
    context.subscriptions
  );

  currentShowcasePanel.onDidDispose(
    () => {
      currentShowcasePanel = undefined;
    },
    null,
    context.subscriptions
  );
}

function deactivate() {
  clearTimeout(settingsApplyTimer);
  if (kaliStatusBarItem) {
    kaliStatusBarItem.dispose();
  }
}

module.exports = {
  activate,
  deactivate
};
