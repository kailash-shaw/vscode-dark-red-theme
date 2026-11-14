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

  /* ─── Timing (must match --kali-dur-* CSS vars) ─────────────────────── */
  var TAB_CLOSE_MS = 180;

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
  function waitForElements(selector, fn, rate) {
    rate = rate || 12;
    var id = setInterval(function () {
      var els = document.querySelectorAll(selector);
      if (els.length > 0) { clearInterval(id); fn(els); }
    }, rate);
  }

  /** Force CSS animation restart: clear → reflow → restore, then clear transform on end */
  function restartAnimation(el) {
    el.style.animation = 'none';
    el.style.transform = 'none';
    void el.offsetWidth;
    el.style.animation = '';

    function onEnd() {
      el.style.transform = 'none';
      el.style.animation = 'none';
      el.removeEventListener('animationend', onEnd);
    }
    el.addEventListener('animationend', onEnd);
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
      var removed = null;
      var updated = [];

      mutations.forEach(function (mutation) {
        var target = mutation.target;
        var inContainer =
          target.className === 'tabs-container' ||
          (target.parentElement && target.parentElement.className === 'tabs-container');
        if (!inContainer) return;

        if (mutation.type === 'childList') {
          if (mutation.addedNodes.length > 0)   added = mutation.addedNodes[0];
          if (mutation.removedNodes.length > 0) {
            var node = mutation.removedNodes[0];
            if (node.classList && !node.classList.contains('deletedTab')) removed = node;
          }
        } else if (mutation.type === 'attributes') {
          if (mutation.attributeName !== 'aria-label') return;
          if (mutation.oldValue === mutation.target.getAttribute('aria-label')) return;
          updated.push(mutation.target);
        }
      });

      if (!added && !removed && updated.length === 0) return;

      /* Strip old classes, force reflow to restart animations */
      var tabs = document.querySelectorAll('.tabs-container > .tab');
      tabs.forEach(function (tab) {
        tab.classList.remove('newTab', 'moveLeft', 'moveRight');
        void tab.offsetWidth;
      });

      /* TAB OPENED → maximize zoom */
      if (added && updated.length > 0) {
        updated[0].classList.add('newTab');
        for (var i = 1; i < updated.length; i++) {
          updated[i].classList.add('moveRight');
        }
      }

      /* TAB CLOSED → animate remaining tabs shifting left (NO ghost re-insertion) */
      if (removed) {
        /* Just animate the remaining tabs sliding left — do NOT re-insert the
           removed node. Re-inserting caused the click event that triggered the
           close to get lost, requiring a second click. */
        updated.forEach(function (tab) { tab.classList.add('moveLeft'); });
      }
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
          var container = node.querySelector && node.querySelector('.tabs-container');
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
     §2  Re-trigger editor animate on EVERY tab switch
         VS Code reuses .editor-instance elements. CSS animation only plays
         once on creation. We watch aria-selected changes on tabs and restart
         the animation on the visible editor-instance each time.
     ═══════════════════════════════════════════════════════════════════════ */
  function initEditorSwitchAnimation() {
    var switchObserver = new MutationObserver(function (mutations) {
      for (var i = 0; i < mutations.length; i++) {
        var m = mutations[i];
        if (
          m.type === 'attributes' &&
          m.attributeName === 'aria-selected' &&
          m.target.getAttribute('aria-selected') === 'true'
        ) {
          /* Small delay so VS Code can swap the editor content first */
          setTimeout(function () {
            var instances = document.querySelectorAll('.editor-instance');
            instances.forEach(function (instance) {
              var container = instance.closest('.editor-container');
              if (!container) return;

              /* Skip hidden containers */
              var style = window.getComputedStyle(container);
              if (style.display === 'none' || style.visibility === 'hidden') return;
              var groupContainer = instance.closest('.editor-group-container');
              if (groupContainer && groupContainer.classList.contains('empty')) return;

              restartAnimation(instance);
            });
          }, 20);
          break;
        }
      }
    });

    /* Observe existing tabs */
    waitForElements('.tabs-container > .tab', function (tabs) {
      tabs.forEach(function (tab) {
        switchObserver.observe(tab, { attributes: true, attributeFilter: ['aria-selected'] });
      });
    });

    /* Also observe future tabs added dynamically */
    var tabContainerObserver = new MutationObserver(function (mutations) {
      mutations.forEach(function (m) {
        m.addedNodes.forEach(function (node) {
          if (node.classList && node.classList.contains('tab')) {
            switchObserver.observe(node, { attributes: true, attributeFilter: ['aria-selected'] });
          }
        });
      });
    });

    waitForElements('.tabs-container', function (containers) {
      containers.forEach(function (c) {
        tabContainerObserver.observe(c, { childList: true });
      });
    });
  }

  /* ═══════════════════════════════════════════════════════════════════════
     §3  Spark particle effect on click in editor
     ═══════════════════════════════════════════════════════════════════════ */
  function createSpark(originX, originY) {
    var canvas = document.createElement('canvas');
    var ctx    = canvas.getContext('2d');
    var SIZE   = 180;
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

    var cfg = getSparkConfig();
    if (!cfg) return;

    var count = cfg.count + Math.floor(Math.random() * 5);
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
        decay:  cfg.decay + Math.random() * 0.02,
        shape:  cfg.shape,
        blur:   cfg.blur,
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

        ctx.save();
        ctx.globalAlpha  = p.alpha;
        ctx.shadowBlur   = p.blur;
        ctx.shadowColor  = p.color;

        if (p.shape === 'star') {
          drawStar(ctx, p.x, p.y, 4, p.radius * 2, p.radius * 0.8, p.color);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.fill();
        }

        ctx.restore();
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
    document.addEventListener('mousedown', function (e) {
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
    if (enableAll)                  initEditorSwitchAnimation();
    if (enableAll && enableSpark)   initSparkEffect();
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
