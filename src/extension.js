const vscode = require('vscode');
const path = require('path');
const fs = require('fs');

/**
 * Current Webview Panel instance
 */
let currentShowcasePanel = undefined;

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
    await applySmoothSettings(true);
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
    await applySmoothSettings(false);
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
      await applyKaliSettings(context);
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
  const workbenchConfig = vscode.workspace.getConfiguration('workbench');
  const terminalConfig = vscode.workspace.getConfiguration('terminal.integrated');
  const target = vscode.ConfigurationTarget.Global;

  if (enable) {
    await editorConfig.update('cursorSmoothCaretAnimation', 'on', target);
    await editorConfig.update('cursorBlinking', 'smooth', target);
    await editorConfig.update('smoothScrolling', false, target);
    await workbenchConfig.update('list.smoothScrolling', false, target);
    await terminalConfig.update('smoothScrolling', false, target);
  } else {
    await editorConfig.update('cursorSmoothCaretAnimation', 'off', target);
    await editorConfig.update('cursorBlinking', 'blink', target);
    await editorConfig.update('smoothScrolling', false, target);
    await workbenchConfig.update('list.smoothScrolling', false, target);
    await terminalConfig.update('smoothScrolling', false, target);
  }
}

/**
 * Reads all kaliTheme.* settings and writes a dynamic override CSS file
 * so the accent color, animation styles, and feature flags take effect immediately.
 * @param {vscode.ExtensionContext} context
 */
async function applyKaliSettings(context) {
  const cfg = vscode.workspace.getConfiguration('kaliTheme');
  const accentColor   = cfg.get('accentColor',          '#ff828f');
  const enableAll     = cfg.get('enableAnimations',      true);
  const enableSpark   = cfg.get('enableSparkEffect',     true);
  const enableTabs    = cfg.get('enableTabAnimations',   true);
  const enable3D      = cfg.get('enable3DFlipList',      true);
  const enableFolder  = cfg.get('enableFolderAnimations',true);
  const enableAccordion= cfg.get('enableAccordionAnimations', true);
  const tabEffect     = cfg.get('tabAnimationEffect',    'macos-maximize');
  const listEffect    = cfg.get('listAnimationEffect',   '3d-flip');
  const sparkType     = cfg.get('sparkEffectType',       'fire-crimson');
  const folderEffect  = cfg.get('folderAnimationEffect', 'macos-rotate-spring');
  const accordionEffect= cfg.get('accordionAnimationEffect', 'macos-spring-chevron');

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
    /* Master kill-switch */
    !enableAll ? [
      '.monaco-workbench .part.editor .editor-instance,',
      '.tabs-container > .tab.newTab,',
      '.tabs-container > .tab.deletedTab,',
      '.monaco-list .monaco-list-row,',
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
      '.monaco-list .monaco-list-row {',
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
    ].join('\n') : '',
    /* Accordion animations off or chosen none */
    (!enableAccordion || chosenAccordionAnim === 'none') ? [
      '.pane-header::before {',
      '  animation: none !important;',
      '  display: none !important;',
      '}',
      '.pane-header,',
      '.pane-header .codicon,',
      '.pane-body {',
      '  transition: none !important;',
      '  animation: none !important;',
      '}',
    ].join('\n') : '',
  ].filter(Boolean).join('\n');

  const overridePath = path.join(context.extensionPath, 'styles', 'kali-dynamic-settings.css');
  try {
    fs.writeFileSync(overridePath, dynamicCss, 'utf8');
  } catch (err) {
    console.error('applyKaliSettings write error:', err);
  }

  // Also write a small JS snippet so kali-tabs-handler.js can read settings
  const settingsJs = [
    '/* ── Kali Settings Bridge (auto-generated) ── */',
    `window.__kaliSettings = {`,
    `  accentColor:              '${accentColor}',`,
    `  enableSpark:              ${enableSpark && sparkType !== 'none'},`,
    `  enableTabs:               ${enableTabs && chosenTabAnim !== 'none'},`,
    `  enable3D:                 ${enable3D && chosenListAnim !== 'none'},`,
    `  enableAnimations:         ${enableAll},`,
    `  enableFolderAnimations:   ${enableFolder && chosenFolderAnim !== 'none'},`,
    `  enableAccordionAnimations:${enableAccordion && chosenAccordionAnim !== 'none'},`,
    `  tabAnimationEffect:       '${tabEffect}',`,
    `  listAnimationEffect:      '${listEffect}',`,
    `  sparkEffectType:          '${sparkType}',`,
    `  folderAnimationEffect:    '${folderEffect}',`,
    `  accordionAnimationEffect: '${accordionEffect}',`,
    `};`,
  ].join('\n');

  const settingsJsPath = path.join(context.extensionPath, 'styles', 'kali-settings-bridge.js');
  try {
    fs.writeFileSync(settingsJsPath, settingsJs, 'utf8');
  } catch (err) {
    console.error('applyKaliSettings bridge write error:', err);
  }

  // Ensure override CSS is in vscode_custom_css.imports
  const overrideUri  = getCleanFileUri(overridePath);
  const bridgeUri    = getCleanFileUri(settingsJsPath);
  const config       = vscode.workspace.getConfiguration('vscode_custom_css');
  let imports        = config.get('imports') || [];
  if (!Array.isArray(imports)) imports = [];
  let changed = false;
  if (!imports.includes(overrideUri))  { imports.push(overrideUri);  changed = true; }
  if (!imports.includes(bridgeUri))    { imports.push(bridgeUri);    changed = true; }
  if (changed) {
    try {
      await config.update('imports', imports, vscode.ConfigurationTarget.Global);
    } catch (e) {
      console.warn('applyKaliSettings: could not update imports', e);
    }
  }
}

/**
 * Installs and enables the animation suite
 * Modeled on VSCode-Animations (BrandonKirbyson):
 * 1. Configures native smooth caret and fluid scrolling.
 * 2. Adds styles/kali-animations.css to vscode_custom_css.imports.
 * 3. Triggers Custom CSS Loader injection (extension.installCustomCSS).
 * @param {vscode.ExtensionContext} context
 */
async function installFullAnimations(context) {
  const cssPath = path.join(context.extensionPath, 'styles', 'kali-animations.css');
  const cssUri = getCleanFileUri(cssPath);
  const jsPath = path.join(context.extensionPath, 'styles', 'kali-tabs-handler.js');
  const jsUri = getCleanFileUri(jsPath);
  const target = vscode.ConfigurationTarget.Global;

  try {
    // 1. Enable smooth caret & scrolling in VS Code native settings
    await applySmoothSettings(true);

    // 1b. Apply kali-specific settings (accent color, feature flags)
    await applyKaliSettings(context);

    // 2. Configure vscode_custom_css.imports with CSS and JS handlers
    const config = vscode.workspace.getConfiguration('vscode_custom_css');
    let imports = config.get('imports') || [];
    if (!Array.isArray(imports)) {
      imports = [];
    }

    if (!imports.includes(cssUri)) {
      imports.push(cssUri);
    }
    if (!imports.includes(jsUri)) {
      imports.push(jsUri);
    }
    await config.update('imports', imports, target);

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
    await applySmoothSettings(false);

    // Remove from vscode_custom_css.imports
    const config = vscode.workspace.getConfiguration('vscode_custom_css');
    let imports = config.get('imports') || [];
    if (Array.isArray(imports)) {
      imports = imports.filter(item => !item.includes('kali-animations') && !item.includes('kali-tabs-handler'));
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
      retainContextWhenHidden: true,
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

    // Send current settings so UI controls reflect user's current configuration
    setTimeout(() => {
      if (currentShowcasePanel) {
        const kaliCfg = vscode.workspace.getConfiguration('kaliTheme');
        currentShowcasePanel.webview.postMessage({
          type: 'initSettings',
          settings: {
            accentColor:              kaliCfg.get('accentColor', '#ff828f'),
            enableAnimations:         kaliCfg.get('enableAnimations', true),
            enableSpark:              kaliCfg.get('enableSparkEffect', true),
            enableTabs:               kaliCfg.get('enableTabAnimations', true),
            enable3D:                 kaliCfg.get('enable3DFlipList', true),
            enableFolderAnimations:   kaliCfg.get('enableFolderAnimations', true),
            enableAccordionAnimations:kaliCfg.get('enableAccordionAnimations', true),
            tabAnimationEffect:       kaliCfg.get('tabAnimationEffect', 'macos-maximize'),
            listAnimationEffect:      kaliCfg.get('listAnimationEffect', '3d-flip'),
            sparkEffectType:          kaliCfg.get('sparkEffectType', 'fire-crimson'),
            folderAnimationEffect:    kaliCfg.get('folderAnimationEffect', 'macos-rotate-spring'),
            accordionAnimationEffect: kaliCfg.get('accordionAnimationEffect', 'macos-spring-chevron')
          }
        });
      }
    }, 200);
  } catch (err) {
    vscode.window.showErrorMessage('Could not load Showcase HTML: ' + err.message);
  }

  // Handle messages from the webview
  currentShowcasePanel.webview.onDidReceiveMessage(
    async message => {
      switch (message.command) {
        case 'installAnimations':
        case 'enableNeonGlow':
          await installFullAnimations(context);
          currentShowcasePanel.webview.postMessage({
            type: 'notification',
            text: 'macOS UI Animations Installed & Configured!',
            icon: '🔥'
          });
          break;

        case 'enableSmoothAnimations':
          await applySmoothSettings(true);
          currentShowcasePanel.webview.postMessage({
            type: 'notification',
            text: 'Applied Smooth Caret Glide!',
            icon: '⚡'
          });
          break;

        case 'applySettings':
          try {
            const kaliCfg = vscode.workspace.getConfiguration('kaliTheme');
            const target = vscode.ConfigurationTarget.Global;
            if (message.accentColor) await kaliCfg.update('accentColor', message.accentColor, target);
            if (message.enableAnimations !== undefined) await kaliCfg.update('enableAnimations', message.enableAnimations, target);
            if (message.enableSpark !== undefined) await kaliCfg.update('enableSparkEffect', message.enableSpark, target);
            if (message.enableTabs !== undefined) await kaliCfg.update('enableTabAnimations', message.enableTabs, target);
            if (message.enable3D !== undefined) await kaliCfg.update('enable3DFlipList', message.enable3D, target);
            if (message.enableFolderAnimations !== undefined) await kaliCfg.update('enableFolderAnimations', message.enableFolderAnimations, target);
            if (message.enableAccordionAnimations !== undefined) await kaliCfg.update('enableAccordionAnimations', message.enableAccordionAnimations, target);
            if (message.tabAnimationEffect) await kaliCfg.update('tabAnimationEffect', message.tabAnimationEffect, target);
            if (message.listAnimationEffect) await kaliCfg.update('listAnimationEffect', message.listAnimationEffect, target);
            if (message.sparkEffectType) await kaliCfg.update('sparkEffectType', message.sparkEffectType, target);
            if (message.folderAnimationEffect) await kaliCfg.update('folderAnimationEffect', message.folderAnimationEffect, target);
            if (message.accordionAnimationEffect) await kaliCfg.update('accordionAnimationEffect', message.accordionAnimationEffect, target);
          } catch (e) {
            console.warn('applySettings error:', e);
          }
          await applyKaliSettings(context);
          currentShowcasePanel.webview.postMessage({
            type: 'notification',
            text: 'Animation settings saved! Reload window to apply.',
            icon: '✅'
          });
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
  if (kaliStatusBarItem) {
    kaliStatusBarItem.dispose();
  }
}

module.exports = {
  activate,
  deactivate
};
