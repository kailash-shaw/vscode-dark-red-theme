/**
 * Kali Theme — macOS Animation Handler v2
 * COMPILED FROM: src/handlers/kali-animation-handler.ts
 * DO NOT EDIT directly — edit the TypeScript source instead.
 *
 * Features:
 *  1. macOS maximize/minimize tab animations via MutationObserver
 *  2. Re-trigger editor animation on EVERY tab switch (not just first open)
 *  3. Spark particle effect on click anywhere in editor
 */

(function kaliAnimationHandler() {
  'use strict';

  /* ─── Spark configurations for multiple visual styles ────────────────── */
  function getSparkConfig() {
    var s = window.__kaliSettings || {};
    var type = s.sparkEffectType || 'fire-crimson';
    var accent = s.accentColor || '#ff828f';

    if (type === 'none') return null;

    if (type === 'electric-cyber') {
      return {
        type: 'electric-cyber',
        colors: [accent, '#00e5ff', '#7000ff', '#a27ef5', '#00ffcc', '#ffffff'],
        count: 14,
        speed: 4.5,
        gravity: 0.05,
        decay: 0.03,
        shape: 'circle',
        blur: 10
      };
    } else if (type === 'golden-star') {
      return {
        type: 'golden-star',
        colors: ['#ffd700', '#ffaa00', '#fff275', '#ff8800', '#ffffff', accent],
        count: 12,
        speed: 3.2,
        gravity: 0.06,
        decay: 0.024,
        shape: 'star',
        blur: 8
      };
    } else if (type === 'rainbow-neon') {
      return {
        type: 'rainbow-neon',
        colors: ['#ff3366', '#00e5ff', '#27ef7e', '#ffd700', '#a27ef5', '#ff828f', '#ffffff'],
        count: 16,
        speed: 4.0,
        gravity: 0.08,
        decay: 0.028,
        shape: 'circle',
        blur: 9
      };
    } else if (type === 'subtle-glow') {
      return {
        type: 'subtle-glow',
        colors: [accent, '#ff828f', '#ffffff'],
        count: 8,
        speed: 1.8,
        gravity: -0.02, // float gently upwards
        decay: 0.018,
        shape: 'glow',
        blur: 12
      };
    } else {
      // Default: fire-crimson
      return {
        type: 'fire-crimson',
        colors: [accent, '#ec275f', '#f5445e', '#ff5887', '#a27ef5', '#ffffff'],
        count: 12,
        speed: 3.5,
        gravity: 0.09,
        decay: 0.032,
        shape: 'circle',
        blur: 7
      };
    }
  }

  function drawStar(ctx, cx, cy, spikes, outerRadius, innerRadius, color) {
    var rot = (Math.PI / 2) * 3;
    var x = cx;
    var y = cy;
    var step = Math.PI / spikes;

    ctx.beginPath();
    ctx.moveTo(cx, cy - outerRadius);
    for (var i = 0; i < spikes; i++) {
      x = cx + Math.cos(rot) * outerRadius;
      y = cy + Math.sin(rot) * outerRadius;
      ctx.lineTo(x, y);
      rot += step;

      x = cx + Math.cos(rot) * innerRadius;
      y = cy + Math.sin(rot) * innerRadius;
      ctx.lineTo(x, y);
      rot += step;
    }
    ctx.lineTo(cx, cy - outerRadius);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  /* ─── Helpers ───────────────────────────────────────────────────────── */
  function waitForElements(selector, fn) {
    var els = document.querySelectorAll(selector);
    if (els.length > 0) {
      fn(els);
      return;
    }

    var observer = new MutationObserver(function (mutations) {
      var found = [];
      mutations.forEach(function (mutation) {
        mutation.addedNodes.forEach(function (node) {
          if (node.nodeType !== 1) return;
          if (node.matches && node.matches(selector)) found.push(node);
          if (node.querySelectorAll) {
            node.querySelectorAll(selector).forEach(function (el) {
              if (found.indexOf(el) === -1) found.push(el);
            });
          }
        });
      });
      if (found.length === 0) return;
      observer.disconnect();
      fn(found);
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
  }

  /* ═══════════════════════════════════════════════════════════════════════
     §1  Tab Maximize / Minimize Observer
     ═══════════════════════════════════════════════════════════════════════ */
  function initTabsHandler() {
    var observerSettings = {
      childList:          true,
      attributes:         true,
      attributeOldValue:  true,
      attributeFilter:    ['aria-label'],
      subtree:            true,
    };

    var tabsObserver = new MutationObserver(function (mutations) {
      var added   = null;
      var updated = [];

      mutations.forEach(function (mutation) {
        var target = mutation.target;
        var inContainer =
          (target.classList && target.classList.contains('tabs-container')) ||
          (target.parentElement && target.parentElement.classList.contains('tabs-container'));
        if (!inContainer) return;

        if (mutation.type === 'childList') {
          if (mutation.addedNodes.length > 0)   added = mutation.addedNodes[0];
        } else if (mutation.type === 'attributes') {
          if (mutation.attributeName !== 'aria-label') return;
          if (mutation.oldValue === mutation.target.getAttribute('aria-label')) return;
          updated.push(mutation.target);
        }
      });

      if (!added && updated.length === 0) return;

      /* TAB OPENED → maximize zoom */
      if (added && added.classList && added.classList.contains('tab')) {
        added.classList.add('newTab');
      } else if (updated.length > 0) {
        updated[0].classList.add('newTab');
      }

      /* Do not reinsert removed tabs: it can swallow the click that closed them. */
    });

    waitForElements('.tabs-container', function (containers) {
      containers.forEach(function (c) { tabsObserver.observe(c, observerSettings); });
    });

    /* Watch for new split-view panes */
    var splitViewObserver = new MutationObserver(function (mutations) {
      mutations.forEach(function (mutation) {
        if (mutation.type !== 'childList') return;
        mutation.addedNodes.forEach(function (node) {
          if (node.nodeType !== 1) return;
          var container = node.classList && node.classList.contains('tabs-container')
            ? node
            : node.querySelector && node.querySelector('.tabs-container');
          if (container) tabsObserver.observe(container, observerSettings);
        });
      });
    });

    waitForElements('.split-view-container', function (splitViews) {
      splitViews.forEach(function (sv) {
        splitViewObserver.observe(sv, { childList: true });
      });
    });
  }

  /* ═══════════════════════════════════════════════════════════════════════
     §2  Spark particle effect on click in editor
     ═══════════════════════════════════════════════════════════════════════ */
  function createSpark(originX, originY) {
    var cfg = getSparkConfig();
    if (!cfg) return;

    var canvas = document.createElement('canvas');
    var ctx    = canvas.getContext('2d');
    var SIZE   = 96;
    canvas.width  = SIZE;
    canvas.height = SIZE;
    canvas.style.cssText = [
      'position:fixed',
      'left:' + (originX - SIZE / 2) + 'px',
      'top:'  + (originY - SIZE / 2) + 'px',
      'pointer-events:none',
      'z-index:999999',
      'transform-origin:center',
    ].join(';');
    document.body.appendChild(canvas);

    var count = Math.min(cfg.count, 8);
    var particles = [];
    for (var i = 0; i < count; i++) {
      var angle = Math.random() * Math.PI * 2;
      var speed = (cfg.speed * 0.4) + Math.random() * cfg.speed;
      particles.push({
        x:      SIZE / 2,
        y:      SIZE / 2,
        vx:     Math.cos(angle) * speed,
        vy:     Math.sin(angle) * speed,
        alpha:  1,
        radius: cfg.shape === 'glow' ? (2 + Math.random() * 3) : (1.5 + Math.random() * 2.2),
        color:  cfg.colors[Math.floor(Math.random() * cfg.colors.length)],
        decay:  Math.max(cfg.decay + Math.random() * 0.02, 0.08),
        shape:  cfg.shape,
        rot:    Math.random() * Math.PI,
        vRot:   (Math.random() - 0.5) * 0.1,
      });
    }

    var rafId;
    function draw() {
      ctx.clearRect(0, 0, SIZE, SIZE);
      var alive = false;
      for (var j = 0; j < particles.length; j++) {
        var p = particles[j];
        if (p.alpha <= 0) continue;
        alive    = true;
        p.x     += p.vx;
        p.y     += p.vy;
        p.vy    += cfg.gravity;         /* gravity */
        p.vx    *= 0.97;                /* air friction */
        p.alpha  = Math.max(0, p.alpha - p.decay);
        p.rot   += p.vRot;

        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;

        if (p.shape === 'star') {
          drawStar(ctx, p.x, p.y, 4, p.radius * 2, p.radius * 0.8, p.color);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.globalAlpha = 1;
      }
      if (alive) {
        rafId = requestAnimationFrame(draw);
      } else {
        canvas.remove();
        cancelAnimationFrame(rafId);
      }
    }
    rafId = requestAnimationFrame(draw);
  }

  function initSparkEffect() {
    var lastSparkAt = 0;
    document.addEventListener('mousedown', function (e) {
      var now = performance.now();
      if (now - lastSparkAt < 100) return;
      lastSparkAt = now;
      var target = e.target;
      if (!target) return;
      var el = target.nodeType === 1 ? target : target.parentElement;
      if (!el || !el.closest) return;

      /* Skip spark effect when clicking the tab close button or actions */
      var isTabClose =
        el.closest('.tab-actions') ||
        el.closest('.action-item') ||
        el.closest('.action-label') ||
        el.closest('.codicon-close') ||
        el.closest('[aria-label*="Close"]') ||
        el.closest('[title*="Close"]');
      if (isTabClose) return;

      /* Also skip sparks inside Find / Replace widget and overlays */
      if (el.closest('.find-widget') || el.closest('.editor-widget')) return;

      /* Fire anywhere in the editor area, tabs, breadcrumbs, or editor content */
      var inEditor =
        el.closest('.part.editor') ||
        el.closest('.monaco-editor') ||
        el.closest('.editor-instance') ||
        el.closest('.tabs-container') ||
        el.closest('.tab') ||
        el.closest('.editor-group-container');
      if (!inEditor) return;
      createSpark(e.clientX, e.clientY);
    }, { passive: true, capture: true });
  }

  function initWorkbenchEffects(settings) {
    if (settings.enableCyberScanlines !== true &&
        settings.neonGlow !== true &&
        settings.enableMatrixDigitalRain !== true &&
        settings.enableTypeToSpark !== true) return;
    var matrixStates = new Map();

    function stopMatrix(editor) {
      var state = matrixStates.get(editor);
      if (!state) return;
      clearInterval(state.timer);
      state.canvas.remove();
      matrixStates.delete(editor);
    }

    function startMatrix(editor) {
      if (matrixStates.has(editor)) return;
      var canvas = document.createElement('canvas');
      canvas.className = 'kali-matrix-rain';
      editor.appendChild(canvas);
      var ctx = canvas.getContext('2d', { alpha: true });
      if (!ctx) {
        canvas.remove();
        return;
      }

      var drops = [];
      var width = 0;
      var height = 0;
      function draw() {
        if (document.hidden || !editor.isConnected) return;
        var rect = editor.getBoundingClientRect();
        var nextWidth = Math.max(1, Math.floor(rect.width / 2));
        var nextHeight = Math.max(1, Math.floor(rect.height / 2));
        if (nextWidth !== width || nextHeight !== height) {
          width = nextWidth;
          height = nextHeight;
          canvas.width = width;
          canvas.height = height;
          drops = Array.from({ length: Math.ceil(width / 10) }, function () {
            return Math.random() * height;
          });
        }

        ctx.clearRect(0, 0, width, height);
        ctx.font = '9px monospace';
        for (var column = 0; column < drops.length; column++) {
          var x = column * 10;
          for (var tail = 0; tail < 4; tail++) {
            var y = (drops[column] - tail * 10 + height) % height;
            ctx.globalAlpha = 0.26 - tail * 0.05;
            ctx.fillStyle = tail === 0 ? '#c8ffd2' : '#42ff72';
            ctx.fillText(String.fromCharCode(0x30a0 + Math.floor(Math.random() * 96)), x, y);
          }
          drops[column] += 2;
          if (drops[column] > height + 40) drops[column] = 0;
        }
        ctx.globalAlpha = 1;
      }

      var speed = Number.isFinite(settings.matrixDigitalRainSpeed)
        ? Math.min(60, Math.max(15, settings.matrixDigitalRainSpeed))
        : 35;
      var timer = setInterval(draw, Math.round(4200 / speed));
      matrixStates.set(editor, { canvas: canvas, timer: timer });
      draw();
    }

    function configureEditor(editor) {
      editor.classList.toggle('kali-cyber-scanlines', settings.enableCyberScanlines === true);
      editor.classList.toggle('kali-neon-glow', settings.neonGlow === true);
      if (settings.enableMatrixDigitalRain === true) startMatrix(editor);
      else stopMatrix(editor);
    }

    function visitEditors(node, callback) {
      if (!node || node.nodeType !== 1) return;
      if (node.matches && node.matches('.monaco-editor')) callback(node);
      if (node.querySelectorAll) node.querySelectorAll('.monaco-editor').forEach(callback);
    }

    document.querySelectorAll('.monaco-editor').forEach(configureEditor);
    var observer = new MutationObserver(function (mutations) {
      mutations.forEach(function (mutation) {
        mutation.addedNodes.forEach(function (node) {
          visitEditors(node, configureEditor);
        });
        mutation.removedNodes.forEach(function (node) {
          visitEditors(node, stopMatrix);
        });
      });
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });

    if (settings.enableTypeToSpark === true) {
      var lastTypeSparkAt = 0;
      document.addEventListener('beforeinput', function (event) {
        if (event.inputType !== 'insertText' && event.inputType !== 'insertCompositionText') return;
        if (typeof event.data !== 'string' || event.data.length === 0) return;
        var now = performance.now();
        if (now - lastTypeSparkAt < 100) return;
        var target = event.target;
        var editor = target && target.closest ? target.closest('.monaco-editor') : null;
        if (!editor) return;
        var cursor = editor.querySelector('.cursors-layer .cursor:not(.secondary-cursor)') ||
          editor.querySelector('.cursors-layer .cursor');
        if (!cursor) return;
        var rect = cursor.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) return;
        lastTypeSparkAt = now;
        createSpark(rect.left, rect.top + rect.height / 2);
      }, true);
    }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     §3b Find & Replace Widget 1-Click Close Handler (Ctrl+F / Ctrl+H)
     ═══════════════════════════════════════════════════════════════════════ */
  function initFindWidgetHandler() {
    window.addEventListener('click', function (e) {
      var target = e.target;
      if (!target) return;
      var el = target.nodeType === 1 ? target : target.parentElement;
      if (!el || !el.closest) return;

      var closeBtn =
        el.closest('.find-widget > .button.codicon-widget-close') ||
        el.closest('.find-widget .codicon-widget-close') ||
        el.closest('.find-widget .button[aria-label*="Close"]') ||
        el.closest('.find-widget .button[title*="Close"]');

      if (closeBtn) {
        var findWidget = closeBtn.closest('.find-widget');
        if (findWidget) {
          findWidget.classList.remove('visible');
          findWidget.setAttribute('aria-hidden', 'true');
        }
      }
    }, { capture: true, passive: true });
  }

  /* ═══════════════════════════════════════════════════════════════════════
     §4  Folder & Accordion Observer
     ═══════════════════════════════════════════════════════════════════════ */
  function initFolderObserver() {
    var observerSettings = {
      attributes: true,
      attributeFilter: ['aria-expanded'],
      subtree: true
    };

    var folderObserver = new MutationObserver(function (mutations) {
      mutations.forEach(function (m) {
        if (m.type === 'attributes' && m.attributeName === 'aria-expanded') {
          var target = m.target;
          var isExpanded = target.getAttribute('aria-expanded') === 'true';
          if (isExpanded) {
            var icons = target.querySelectorAll('.custom-icon, .folder-icon, .rootfolder-icon');
            icons.forEach(function (icon) {
              icon.style.animation = 'none';
              void icon.offsetWidth;
              icon.style.animation = '';
            });
          }
        }
      });
    });

    waitForElements('.explorer-folders-view, .monaco-tree-views-gesture, .pane-body', function (trees) {
      trees.forEach(function (t) { folderObserver.observe(t, observerSettings); });
    });
  }

  /* ─── Boot ──────────────────────────────────────────────────────────── */
  function boot() {
    var settings = window.__kaliSettings || {};
    var enableAll     = settings.enableAnimations  !== false;
    var enableTabs    = settings.enableTabs        !== false;
    var enableSpark   = settings.enableSpark       !== false;
    var enableFolders = settings.enableFolders     !== false && settings.enableFolderAnimations !== false;

    if (enableAll && enableTabs)    initTabsHandler();
    if (enableAll && enableSpark)   initSparkEffect();
    if (enableAll)                  initWorkbenchEffects(settings);
    initFindWidgetHandler();
    if (enableAll && enableFolders) initFolderObserver();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  console.log('[Kali Theme] Animation handler v2 loaded ✓');
})();
