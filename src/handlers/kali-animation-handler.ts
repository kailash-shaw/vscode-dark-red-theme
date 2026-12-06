/**
 * Kali Theme — macOS Animation Handler
 * SOURCE: src/handlers/kali-animation-handler.ts
 *
 * Compiled output → styles/kali-tabs-handler.js
 *
 * Features:
 *  1. macOS maximize/minimize tab animations via MutationObserver
 *  2. Lightweight spark particle effect on click in the editor
 *  4. Split-view awareness
 */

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
  fn: (els: Element[]) => void
): void {
  const existing = Array.from(document.querySelectorAll(selector));
  if (existing.length > 0) {
    fn(existing);
    return;
  }

  const observer = new MutationObserver((mutations) => {
    const found = new Set<Element>();
    for (const mutation of mutations) {
      mutation.addedNodes.forEach((node) => {
        if (node.nodeType !== 1) return;
        const element = node as Element;
        if (element.matches(selector)) found.add(element);
        element.querySelectorAll(selector).forEach((match) => found.add(match));
      });
    }
    if (found.size === 0) return;
    observer.disconnect();
    fn(Array.from(found));
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });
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
    let added: HTMLElement | null = null;
    const updated: Element[] = [];

    for (const mutation of mutations) {
      const target = mutation.target as HTMLElement;
      const inContainer =
        target.classList.contains('tabs-container') ||
        target.parentElement?.classList.contains('tabs-container');
      if (!inContainer) continue;

      if (mutation.type === 'childList') {
        for (let i = 0; i < mutation.addedNodes.length; i++) {
          const node = mutation.addedNodes[i];
          if (node.nodeType !== 1) continue;
          const element = node as HTMLElement;
          if (element.classList.contains('tab')) added = element;
        }
      } else if (mutation.type === 'attributes') {
        if (mutation.attributeName !== 'aria-label') continue;
        if (mutation.oldValue === (mutation.target as HTMLElement).getAttribute('aria-label')) continue;
        updated.push(mutation.target as Element);
      }
    }

    if (!added && updated.length === 0) return;

    if (added) added.classList.add('newTab');
    else if (updated.length > 0) (updated[0] as HTMLElement).classList.add('newTab');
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
  const SIZE    = 96;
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

  const count = 6;
  const particles: Particle[] = Array.from({ length: count }, () => {
    const angle  = Math.random() * Math.PI * 2;
    const speed  = 1 + Math.random() * 2;
    return {
      x:      SIZE / 2,
      y:      SIZE / 2,
      vx:     Math.cos(angle) * speed,
      vy:     Math.sin(angle) * speed,
      alpha:  1,
      radius: 1 + Math.random() * 1.5,
      color:  SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)],
      decay:  0.08 + Math.random() * 0.01,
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
      ctx.fill();
    }
    ctx.globalAlpha = 1;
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
  let lastSparkAt = 0;
  document.addEventListener('mousedown', (e: MouseEvent) => {
    const now = performance.now();
    if (now - lastSparkAt < 100) return;
    lastSparkAt = now;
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

interface WorkbenchEffectsSettings {
  enableAnimations?: boolean;
  enableCyberScanlines?: boolean;
  enableMatrixDigitalRain?: boolean;
  matrixDigitalRainSpeed?: number;
  enableTypeToSpark?: boolean;
  neonGlow?: boolean;
}

function initWorkbenchEffects(settings: WorkbenchEffectsSettings): void {
  if (settings.enableCyberScanlines !== true &&
      settings.neonGlow !== true &&
      settings.enableMatrixDigitalRain !== true &&
      settings.enableTypeToSpark !== true) return;
  const matrixStates = new Map<HTMLElement, { canvas: HTMLCanvasElement; timer: number }>();

  function stopMatrix(editor: HTMLElement): void {
    const state = matrixStates.get(editor);
    if (!state) return;
    window.clearInterval(state.timer);
    state.canvas.remove();
    matrixStates.delete(editor);
  }

  function startMatrix(editor: HTMLElement): void {
    if (matrixStates.has(editor)) return;
    const canvas = document.createElement('canvas');
    canvas.className = 'kali-matrix-rain';
    editor.appendChild(canvas);
    const canvasContext = canvas.getContext('2d', { alpha: true });
    if (!canvasContext) {
      canvas.remove();
      return;
    }
    const ctx: CanvasRenderingContext2D = canvasContext;

    let drops: number[] = [];
    let width = 0;
    let height = 0;
    function draw(): void {
      if (document.hidden || !editor.isConnected) return;
      const rect = editor.getBoundingClientRect();
      const nextWidth = Math.max(1, Math.floor(rect.width / 2));
      const nextHeight = Math.max(1, Math.floor(rect.height / 2));
      if (nextWidth !== width || nextHeight !== height) {
        width = nextWidth;
        height = nextHeight;
        canvas.width = width;
        canvas.height = height;
        drops = Array.from({ length: Math.ceil(width / 10) }, () => Math.random() * height);
      }

      ctx.clearRect(0, 0, width, height);
      ctx.font = '9px monospace';
      for (let column = 0; column < drops.length; column++) {
        const x = column * 10;
        for (let tail = 0; tail < 4; tail++) {
          const y = (drops[column] - tail * 10 + height) % height;
          ctx.globalAlpha = 0.26 - tail * 0.05;
          ctx.fillStyle = tail === 0 ? '#c8ffd2' : '#42ff72';
          ctx.fillText(String.fromCharCode(0x30a0 + Math.floor(Math.random() * 96)), x, y);
        }
        drops[column] += 2;
        if (drops[column] > height + 40) drops[column] = 0;
      }
      ctx.globalAlpha = 1;
    }

    const speed = settings.matrixDigitalRainSpeed ?? 35;
    const interval = Math.round(4200 / Math.min(60, Math.max(15, speed)));
    const timer = window.setInterval(draw, interval);
    matrixStates.set(editor, { canvas, timer });
    draw();
  }

  function configureEditor(editor: HTMLElement): void {
    editor.classList.toggle('kali-cyber-scanlines', settings.enableCyberScanlines === true);
    editor.classList.toggle('kali-neon-glow', settings.neonGlow === true);
    if (settings.enableMatrixDigitalRain === true) startMatrix(editor);
    else stopMatrix(editor);
  }

  function visitEditors(node: Node, callback: (editor: HTMLElement) => void): void {
    if (!(node instanceof HTMLElement)) return;
    if (node.matches('.monaco-editor')) callback(node);
    node.querySelectorAll<HTMLElement>('.monaco-editor').forEach(callback);
  }

  document.querySelectorAll<HTMLElement>('.monaco-editor').forEach(configureEditor);
  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      mutation.addedNodes.forEach((node) => visitEditors(node, configureEditor));
      mutation.removedNodes.forEach((node) => visitEditors(node, stopMatrix));
    });
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });

  if (settings.enableTypeToSpark === true) {
    let lastTypeSparkAt = 0;
    document.addEventListener('beforeinput', (event: InputEvent) => {
      if (event.inputType !== 'insertText' && event.inputType !== 'insertCompositionText') return;
      if (typeof event.data !== 'string' || event.data.length === 0) return;
      const now = performance.now();
      if (now - lastTypeSparkAt < 100) return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      const editor = target.closest<HTMLElement>('.monaco-editor');
      if (!editor) return;
      const cursor = editor.querySelector<HTMLElement>('.cursors-layer .cursor:not(.secondary-cursor)') ||
        editor.querySelector<HTMLElement>('.cursors-layer .cursor');
      if (!cursor) return;
      const rect = cursor.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) return;
      lastTypeSparkAt = now;
      createSpark(rect.left, rect.top + rect.height / 2);
    }, true);
  }
}

// ─── Boot ─────────────────────────────────────────────────────────────────────

(function boot() {
  const settings = (window as Window & { __kaliSettings?: WorkbenchEffectsSettings }).__kaliSettings || {};
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      initTabsHandler();
      initSparkEffect();
      if (settings.enableAnimations !== false) initWorkbenchEffects(settings);
    });
  } else {
    initTabsHandler();
    initSparkEffect();
    if (settings.enableAnimations !== false) initWorkbenchEffects(settings);
  }
  console.log('[Kali Theme] Animation handler v2 loaded ✓');
})();

