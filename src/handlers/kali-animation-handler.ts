/**
 * Kali Theme — macOS Animation Handler
 * SOURCE: src/handlers/kali-animation-handler.ts
 *
 * Compiled output → styles/kali-tabs-handler.js
 *
 * Features:
 *  1. macOS maximize/minimize tab animations via MutationObserver
 *  2. Re-trigger editor animate on EVERY tab switch (not just first open)
 *  3. Spark particle effect on click anywhere in editor
 *  4. Split-view awareness
 */

// ─── Timing constants (must match --kali-dur-* in kali-animations.scss) ──────
const TAB_CLOSE_MS   = 180;
const EDITOR_OPEN_MS = 320;

// ─── Spark colors (Kali Dark palette) ─────────────────────────────────────────
const SPARK_COLORS: string[] = [
  '#ff828f', // Kali red-pink (tab active border)
  '#ec275f', // Kali primary red
  '#f5445e', // activity bar badge
  '#ff5887', // text link
  '#a27ef5', // purple accent
  '#ffffff',  // white
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function waitForElements(
  selector: string,
  fn: (els: NodeListOf<Element>) => void,
  rate = 12
): void {
  const id = setInterval(() => {
    const els = document.querySelectorAll(selector);
    if (els.length > 0) {
      clearInterval(id);
      fn(els);
    }
  }, rate);
}

/** Force CSS animation restart on an element, then release transform when finished */
function restartAnimation(el: HTMLElement): void {
  el.style.animation = 'none';
  el.style.transform = 'none';
  void el.offsetWidth; // reflow
  el.style.animation = '';

  const onEnd = () => {
    el.style.transform = 'none';
    el.style.animation = 'none';
    el.removeEventListener('animationend', onEnd);
  };
  el.addEventListener('animationend', onEnd);
}

// ─── §1  Tab Maximize / Minimize Observer ─────────────────────────────────────

function initTabsHandler(): void {
  const observerSettings: MutationObserverInit = {
    childList:          true,
    attributes:         true,
    attributeOldValue:  true,
    attributeFilter:    ['aria-label'],
    subtree:            true,
  };

  const tabsObserver = new MutationObserver((mutations) => {
    let added: Node | null   = null;
    let removed: Node | null = null;
    const updated: Element[] = [];

    for (const mutation of mutations) {
      const target = mutation.target as HTMLElement;
      const inContainer =
        target.className === 'tabs-container' ||
        target.parentElement?.className === 'tabs-container';
      if (!inContainer) continue;

      if (mutation.type === 'childList') {
        if (mutation.addedNodes.length > 0)   added   = mutation.addedNodes[0];
        if (mutation.removedNodes.length > 0) {
          const node = mutation.removedNodes[0] as HTMLElement;
          if (!node.classList?.contains('deletedTab')) removed = node;
        }
      } else if (mutation.type === 'attributes') {
        if (mutation.attributeName !== 'aria-label') continue;
        if (mutation.oldValue === (mutation.target as HTMLElement).getAttribute('aria-label')) continue;
        updated.push(mutation.target as Element);
      }
    }

    if (!added && !removed && updated.length === 0) return;

    const tabs = document.querySelectorAll<HTMLElement>('.tabs-container > .tab');
    tabs.forEach((tab) => {
      tab.classList.remove('newTab', 'moveLeft', 'moveRight');
      void tab.offsetWidth; // force reflow → restart animation
    });

    // TAB OPENED
    if (added && updated.length > 0) {
      (updated[0] as HTMLElement).classList.add('newTab');
      for (let i = 1; i < updated.length; i++) {
        (updated[i] as HTMLElement).classList.add('moveRight');
      }
    }

    // TAB CLOSED — re-insert ghost element so close animation is visible
    if (removed) {
      const container = (mutations[0]?.target as HTMLElement)?.closest?.('.tabs-container') as HTMLElement | null
        ?? (mutations[0]?.target?.className === 'tabs-container' ? mutations[0].target as HTMLElement : null);

      if (container) {
        const ghost = removed as HTMLElement;
        ghost.classList.add('deletedTab');
        const firstTab = container.querySelector<HTMLElement>('.tab:not(.deletedTab)');
        firstTab ? container.insertBefore(ghost, firstTab) : container.appendChild(ghost);
        setTimeout(() => ghost.parentNode?.removeChild(ghost), TAB_CLOSE_MS + 60);
      }

      updated.forEach((tab) => (tab as HTMLElement).classList.add('moveLeft'));
    }
  });

  waitForElements('.tabs-container', (containers) => {
    containers.forEach((c) => tabsObserver.observe(c, observerSettings));
  });

  // Also watch for new split-view panes
  const splitViewObserver = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (mutation.type !== 'childList') continue;
      mutation.addedNodes.forEach((node) => {
        if ((node as HTMLElement).nodeType !== 1) return;
        const container = (node as HTMLElement).querySelector?.('.tabs-container');
        if (container) tabsObserver.observe(container, observerSettings);
      });
    }
  });

  waitForElements('.split-view-container', (splitViews) => {
    splitViews.forEach((sv) => splitViewObserver.observe(sv, { childList: true }));
  });
}

// ─── §2  Re-trigger editor animation on EVERY tab switch ─────────────────────
// VS Code reuses editor-instance elements. The CSS animation only plays once
// on creation. We watch for tab aria-selected changes and restart the animation
// on the currently visible editor-instance.

function initEditorSwitchAnimation(): void {
  const switchObserver = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (
        mutation.type === 'attributes' &&
        mutation.attributeName === 'aria-selected' &&
        (mutation.target as HTMLElement).getAttribute('aria-selected') === 'true'
      ) {
        // Small delay to let VS Code swap the editor content first
        setTimeout(() => {
          // Find ALL visible .editor-instance elements and replay their animation
          document.querySelectorAll<HTMLElement>('.editor-instance').forEach((instance) => {
            const container = instance.closest<HTMLElement>('.editor-container');
            if (!container) return;
            // Only animate the visible (non-hidden) one
            const isHidden =
              container.style.display === 'none' ||
              container.style.visibility === 'hidden' ||
              container.classList.contains('hidden') ||
              container.closest<HTMLElement>('.editor-group-container')?.classList.contains('empty');
            if (isHidden) return;
            restartAnimation(instance);
          });
        }, 20);
        break;
      }
    }
  });

  // Observe all tabs for aria-selected changes
  waitForElements('.tabs-container > .tab', (tabs) => {
    tabs.forEach((tab) =>
      switchObserver.observe(tab, { attributes: true, attributeFilter: ['aria-selected'] })
    );
  });

  // Also watch future tabs
  const tabContainerObserver = new MutationObserver((mutations) => {
    for (const m of mutations) {
      m.addedNodes.forEach((node) => {
        if ((node as HTMLElement).classList?.contains('tab')) {
          switchObserver.observe(node, { attributes: true, attributeFilter: ['aria-selected'] });
        }
      });
    }
  });

  waitForElements('.tabs-container', (containers) => {
    containers.forEach((c) =>
      tabContainerObserver.observe(c, { childList: true })
    );
  });
}

// ─── §3  Spark / Click particle effect ────────────────────────────────────────

interface Particle {
  x:  number;
  y:  number;
  vx: number;
  vy: number;
  alpha:  number;
  radius: number;
  color:  string;
  decay:  number;
}

function createSpark(originX: number, originY: number): void {
  const canvas  = document.createElement('canvas');
  const ctx     = canvas.getContext('2d')!;
  const SIZE    = 160;
  canvas.width  = SIZE;
  canvas.height = SIZE;
  canvas.style.cssText = `
    position: fixed;
    left:     ${originX - SIZE / 2}px;
    top:      ${originY - SIZE / 2}px;
    pointer-events: none;
    z-index:  999999;
    transform-origin: center;
  `;
  document.body.appendChild(canvas);

  const count = 10 + Math.floor(Math.random() * 6); // 10–15 sparks
  const particles: Particle[] = Array.from({ length: count }, () => {
    const angle  = Math.random() * Math.PI * 2;
    const speed  = 1.5 + Math.random() * 3.5;
    return {
      x:      SIZE / 2,
      y:      SIZE / 2,
      vx:     Math.cos(angle) * speed,
      vy:     Math.sin(angle) * speed,
      alpha:  1,
      radius: 1.5 + Math.random() * 2.5,
      color:  SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)],
      decay:  0.03 + Math.random() * 0.04,
    };
  });

  let rafId: number;
  function draw() {
    ctx.clearRect(0, 0, SIZE, SIZE);
    let alive = false;
    for (const p of particles) {
      if (p.alpha <= 0) continue;
      alive = true;
      p.x    += p.vx;
      p.y    += p.vy;
      p.vy   += 0.08;  // gentle gravity
      p.alpha = Math.max(0, p.alpha - p.decay);

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle   = p.color;
      ctx.globalAlpha = p.alpha;
      // Glow
      ctx.shadowBlur  = 6;
      ctx.shadowColor = p.color;
      ctx.fill();
      ctx.shadowBlur  = 0;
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

function initSparkEffect(): void {
  // Listen on the whole workbench so it fires everywhere in the editor
  document.addEventListener('mousedown', (e: MouseEvent) => {
    const target = e.target as HTMLElement | null;
    if (!target) return;
    const el = target.nodeType === 1 ? target : target.parentElement;
    if (!el || !el.closest) return;

    // Skip spark effect when clicking the tab close button
    const isTabClose =
      el.closest('.tab-actions') ||
      el.closest('.codicon-close') ||
      el.closest('[aria-label*="Close"]') ||
      el.closest('[title*="Close"]');
    if (isTabClose) return;

    // Fire anywhere in the editor area, tabs, breadcrumbs, or editor content
    const inEditor =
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

// ─── Boot ─────────────────────────────────────────────────────────────────────

(function boot() {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      initTabsHandler();
      initEditorSwitchAnimation();
      initSparkEffect();
    });
  } else {
    initTabsHandler();
    initEditorSwitchAnimation();
    initSparkEffect();
  }
  console.log('[Kali Theme] Animation handler v2 loaded ✓');
})();

