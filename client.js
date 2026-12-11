window.__ModuleLoader__.load({
  id: 'dsh-paper-themes',
  factory() {
    if (window.__DSH_PAPER_THEMES_MOUNTED__) return;
    window.__DSH_PAPER_THEMES_MOUNTED__ = true;

    const STORAGE_KEY = 'dsh-paper-themes:state:v1';
    const IDB_NAME = 'dsh-paper-themes-db';
    const IDB_STORE = 'assets';
    const IDB_BG_KEY = 'custom-bg-blob';

    const THEMES = {
      parchment: {
        name: '旧书页',
        sub: '古纸 · 朱砂 · 墨韵',
        swatch: ['#F3EBD8', '#E6DAC0', '#9E4731']
      },
      pine: {
        name: '雨夜松烟',
        sub: '暗青 · 松墨 · 苔光',
        swatch: ['#12181E', '#1B242D', '#6BB8A8']
      },
      celadon: {
        name: '青瓷雾白',
        sub: '天青 · 霜白 · 玉润',
        swatch: ['#EEF3F0', '#E1EAE5', '#2D7A6E']
      },
      off: {
        name: '原版默认',
        sub: '还原 DSH 原生配色',
        swatch: ['#FFFFFF', '#F3F4F6', '#4D6BFE']
      }
    };

    const DEFAULT_STATE = {
      theme: 'parchment',
      bgMode: 'none', // 'none' | 'idb' | 'url'
      bgUrl: '',
      bgOpacity: 38,  // 0..100
      bgBlur: 2,      // 0..24 px
      bgVeil: 74      // 0..95 %
    };

    let state = loadState();
    let activeBlobUrl = null;

    function loadState() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return { ...DEFAULT_STATE };
        const parsed = JSON.parse(raw);
        return {
          ...DEFAULT_STATE,
          ...parsed,
          theme: THEMES[parsed.theme] ? parsed.theme : DEFAULT_STATE.theme
        };
      } catch {
        return { ...DEFAULT_STATE };
      }
    }

    function saveState() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch {}
    }

    // --- Minimal IndexedDB helper for local wallpaper persistence ---
    function openDB() {
      return new Promise((resolve, reject) => {
        const req = indexedDB.open(IDB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(IDB_STORE)) {
            db.createObjectStore(IDB_STORE);
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
    }

    async function idbPutBg(blob) {
      const db = await openDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put(blob, IDB_BG_KEY);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    }

    async function idbGetBg() {
      const db = await openDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, 'readonly');
        const req = tx.objectStore(IDB_STORE).get(IDB_BG_KEY);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
    }

    async function idbDeleteBg() {
      const db = await openDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).delete(IDB_BG_KEY);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    }

    // Inline SVG subtle paper grain (tiny, cached once, zero network)
    const PAPER_NOISE_SVG =
      "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.055'/%3E%3C/svg%3E";

    const STYLE_ID = 'dsh-paper-themes-style';
    const cssText = `
/* === dsh-paper-themes === */
:root {
  --dsh-pt-bg-url: none;
  --dsh-pt-bg-opacity: 0.38;
  --dsh-pt-bg-blur: 2px;
  --dsh-pt-veil-alpha: 0.74;
}

/* 1. 旧书页 (Parchment) */
html[data-dsh-pt="parchment"],
html[data-dsh-pt="parchment"] body,
html[data-dsh-pt="parchment"] [data-theme],
html[data-dsh-pt="parchment"] #root,
html[data-dsh-pt="parchment"] #app {
  color-scheme: light;
  --dsh-pt-base: #F3EBD8;
  --dsh-pt-layer1: #E9DEC5;
  --dsh-pt-layer2: #DFD1B2;
  --dsh-pt-elevated: #FAF5E8;
  --dsh-pt-fill1: rgba(107, 86, 59, 0.085);
  --dsh-pt-fill2: rgba(107, 86, 59, 0.145);
  --dsh-pt-surface-rgb: 243, 235, 216;
  --dsh-pt-border: rgba(107, 86, 59, 0.17);
  --dsh-pt-border-strong: rgba(107, 86, 59, 0.30);
  --dsh-pt-text: #2A2118;
  --dsh-pt-text-2: #574838;
  --dsh-pt-text-3: #7D6C58;
  --dsh-pt-accent: #9E4731;
  --dsh-pt-accent-soft: rgba(158, 71, 49, 0.13);
  --dsh-pt-on-accent: #FAF5E8;
  --dsh-pt-tooltip-bg: #362B20;
  --dsh-pt-tooltip-text: #F6EFE0;
  --dsh-pt-hover: rgba(107, 86, 59, 0.085);
  --dsh-pt-code-bg: rgba(94, 74, 48, 0.085);

  /* Surfaces & layers (full coverage so DSH dark mode never leaks through) */
  --dsw-alias-bg-base: var(--dsh-pt-base) !important;
  --dsw-alias-bg-l1: var(--dsh-pt-layer1) !important;
  --dsw-alias-bg-l2: var(--dsh-pt-layer2) !important;
  --dsw-alias-bg-layer-1: var(--dsh-pt-layer1) !important;
  --dsw-alias-bg-layer-2: var(--dsh-pt-elevated) !important;
  --dsw-alias-bg-layer-3: var(--dsh-pt-layer2) !important;
  --dsw-alias-bg-layer-4: var(--dsh-pt-layer2) !important;
  --dsw-alias-bg-elevated: var(--dsh-pt-elevated) !important;
  --dsw-alias-bg-overlay: var(--dsh-pt-elevated) !important;
  --dsw-alias-bg-module-platform: var(--dsh-pt-layer1) !important;
  --dsw-alias-bg-document-preview: var(--dsh-pt-elevated) !important;
  --dsw-alias-bg-skeleton: var(--dsh-pt-layer2) !important;
  --dsw-alias-card-fill: var(--dsh-pt-elevated) !important;
  --dsw-alias-card-fill-hover: var(--dsh-pt-layer1) !important;
  --dsw-alias-card-tile-fill: var(--dsh-pt-layer1) !important;
  --dsw-alias-settings-card-fill: var(--dsh-pt-elevated) !important;
  --dsw-alias-settings-card-stroke: var(--dsh-pt-border) !important;
  --dsw-alias-hovercard-bg: var(--dsh-pt-elevated) !important;
  --dsw-alias-menu-group-header-fill: var(--dsh-pt-layer1) !important;
  --dsw-alias-onboarding-card-fill: var(--dsh-pt-elevated) !important;
  --dsw-alias-onboarding-secondary-fill: var(--dsh-pt-layer1) !important;
  --dsw-alias-illustration-surface: var(--dsh-pt-layer1) !important;
  --dsw-alias-fill-l1: var(--dsh-pt-fill1) !important;
  --dsw-alias-fill-l2: var(--dsh-pt-fill2) !important;
  --dsw-alias-fill-tsp-secondary: var(--dsh-pt-hover) !important;
  --dsw-alias-button-elevated-fill: var(--dsh-pt-elevated) !important;
  --dsw-alias-button-floating-fill: var(--dsh-pt-elevated) !important;
  --dsw-alias-button-tool-bar-fill: var(--dsh-pt-fill1) !important;
  --dsw-alias-button-ghost-active-fill: var(--dsh-pt-fill2) !important;
  --dsw-alias-button-ghost-active-border: var(--dsh-pt-border-strong) !important;
  --dsw-alias-button-primary-fill: var(--dsh-pt-accent) !important;
  --dsw-alias-button-contrast-fill: var(--dsh-pt-text) !important;
  --dsw-alias-turn-trigger-bg: var(--dsh-pt-fill1) !important;
  --dsw-alias-turn-trigger-bg-hover: var(--dsh-pt-fill2) !important;
  --dsw-alias-interactive-bg-hover: var(--dsh-pt-hover) !important;
  --dsw-alias-interactive-bg-hover-solid: var(--dsh-pt-layer2) !important;
  --dsw-alias-interactive-bg-active: var(--dsh-pt-fill2) !important;
  --dsw-alias-interactive-bg-hover-accent: var(--dsh-pt-accent-soft) !important;
  /* Borders */
  --dsw-alias-border-l1: var(--dsh-pt-border) !important;
  --dsw-alias-border-l2: var(--dsh-pt-border) !important;
  --dsw-alias-border-l2-darkmode-thin: var(--dsh-pt-border) !important;
  --dsw-alias-border-l3: var(--dsh-pt-border-strong) !important;
  --dsw-alias-border-l4: var(--dsh-pt-border-strong) !important;
  --dsw-alias-border-selected: var(--dsh-pt-accent) !important;
  /* Labels & Typography */
  --dsw-alias-label-primary: var(--dsh-pt-text) !important;
  --dsw-alias-label-primary-foreground: var(--dsh-pt-text) !important;
  --dsw-alias-label-primary-dimmed: var(--dsh-pt-text-2) !important;
  --dsw-alias-label-secondary: var(--dsh-pt-text-2) !important;
  --dsw-alias-label-tertiary: var(--dsh-pt-text-3) !important;
  --dsw-alias-label-quaternary: var(--dsh-pt-text-3) !important;
  --dsw-alias-label-caption: var(--dsh-pt-text-2) !important;
  --dsw-alias-label-dimmed: var(--dsh-pt-text-3) !important;
  --dsw-alias-label-document-preview: var(--dsh-pt-text) !important;
  --dsw-alias-label-on-color: var(--dsh-pt-on-accent) !important;
  --dsw-alias-hovercard-label-primary: var(--dsh-pt-text) !important;
  --dsw-alias-hovercard-label-secondary: var(--dsh-pt-text-2) !important;
  --dsw-alias-hovercard-label-tertiary: var(--dsh-pt-text-3) !important;
  --dsw-alias-tooltip-bg: var(--dsh-pt-tooltip-bg) !important;
  --dsw-alias-tooltip-label: var(--dsh-pt-tooltip-text) !important;
  --dsw-alias-toast-bg: var(--dsh-pt-tooltip-bg) !important;
  --dsw-alias-toast-label: var(--dsh-pt-tooltip-text) !important;
  /* Brand & Accents */
  --dsw-alias-brand-primary: var(--dsh-pt-accent) !important;
  --dsw-alias-brand-text: var(--dsh-pt-accent) !important;
  --dsw-alias-state-business-primary: var(--dsh-pt-accent) !important;
  --dsw-alias-state-business-tertiary: var(--dsh-pt-accent-soft) !important;

  /* DSH Specific Surface Tokens (sidebar, composer input, bubbles, menus, window frame) */
  --dsw-specific-sidebar-fill: var(--dsh-pt-layer1) !important;
  --dsw-specific-sidebar-tint: var(--dsh-pt-layer1) !important;
  --dsw-specific-sidebar-glass-fill: var(--dsh-pt-fill1) !important;
  --dsw-specific-sidebar-glass-hover: var(--dsh-pt-fill2) !important;
  --dsw-specific-sidebar-glass-collapsed-fill: var(--dsh-pt-fill1) !important;
  --dsw-specific-sidebar-glass-collapsed-hover: var(--dsh-pt-fill2) !important;
  --dsw-specific-sidebar-nav-item-active: var(--dsh-pt-fill2) !important;
  --dsw-specific-sidebar-nav-item-active-accent: var(--dsh-pt-accent-soft) !important;
  --dsw-specific-sidebar-wash-top: transparent !important;
  --dsw-specific-sidebar-wash-top-clear: transparent !important;
  --dsw-specific-sidebar-wash-bottom: transparent !important;
  --dsw-specific-sidebar-wash-bottom-clear: transparent !important;
  --dsw-specific-sidebar-right-flash: transparent !important;
  --dsw-desktop-window-tint: var(--dsh-pt-layer1) !important;
  --dsw-specific-input-major: var(--dsh-pt-elevated) !important;
  --dsw-specific-login-input: var(--dsh-pt-elevated) !important;
  --dsw-specific-bubble: var(--dsh-pt-layer1) !important;
  --dsw-specific-bubble-highlight: var(--dsh-pt-accent-soft) !important;
  --dsw-menu-surface-fill: var(--dsh-pt-elevated) !important;
  --dsw-specific-menu: var(--dsh-pt-elevated) !important;
  --dsw-alias-label-primary-bluish: var(--dsh-pt-text) !important;
  --dsw-specific-selector: var(--dsh-pt-elevated) !important;
  --dsw-specific-tip: var(--dsh-pt-layer1) !important;
  --dsw-specific-guide-hero: var(--dsh-pt-base) !important;
  --dsw-specific-file-upload-track: var(--dsh-pt-fill1) !important;
  --dsw-linear-gradient-think: linear-gradient(180deg, var(--dsh-pt-base) 20%, transparent 100%) !important;
  --dsw-linear-think-select: linear-gradient(180deg, var(--dsh-pt-layer1) 20%, transparent 100%) !important;
  /* Scrollbar */

  --dsw-alias-scrollbar-bg-l1: var(--dsh-pt-border-strong) !important;
  --dsw-alias-scrollbar-bg-l2: var(--dsh-pt-border) !important;
  background-color: var(--dsh-pt-base) !important;
  color: var(--dsh-pt-text) !important;
}

/* 2. 雨夜松烟 (Pine) */
html[data-dsh-pt="pine"],
html[data-dsh-pt="pine"] body,
html[data-dsh-pt="pine"] [data-theme],
html[data-dsh-pt="pine"] #root,
html[data-dsh-pt="pine"] #app {
  color-scheme: dark;
  --dsh-pt-base: #12181E;
  --dsh-pt-layer1: #172028;
  --dsh-pt-layer2: #1F2A34;
  --dsh-pt-elevated: #1B252E;
  --dsh-pt-fill1: rgba(173, 198, 206, 0.08);
  --dsh-pt-fill2: rgba(173, 198, 206, 0.14);
  --dsh-pt-surface-rgb: 18, 24, 30;
  --dsh-pt-border: rgba(173, 198, 206, 0.13);
  --dsh-pt-border-strong: rgba(173, 198, 206, 0.24);
  --dsh-pt-text: #E2E9EB;
  --dsh-pt-text-2: #A5B6BC;
  --dsh-pt-text-3: #768A91;
  --dsh-pt-accent: #6BB8A8;
  --dsh-pt-accent-soft: rgba(107, 184, 168, 0.15);
  --dsh-pt-on-accent: #0E1716;
  --dsh-pt-tooltip-bg: #24313D;
  --dsh-pt-tooltip-text: #E2E9EB;
  --dsh-pt-hover: rgba(173, 198, 206, 0.085);
  --dsh-pt-code-bg: rgba(9, 13, 17, 0.55);

  /* Surfaces & layers (full coverage so DSH dark mode never leaks through) */
  --dsw-alias-bg-base: var(--dsh-pt-base) !important;
  --dsw-alias-bg-l1: var(--dsh-pt-layer1) !important;
  --dsw-alias-bg-l2: var(--dsh-pt-layer2) !important;
  --dsw-alias-bg-layer-1: var(--dsh-pt-layer1) !important;
  --dsw-alias-bg-layer-2: var(--dsh-pt-elevated) !important;
  --dsw-alias-bg-layer-3: var(--dsh-pt-layer2) !important;
  --dsw-alias-bg-layer-4: var(--dsh-pt-layer2) !important;
  --dsw-alias-bg-elevated: var(--dsh-pt-elevated) !important;
  --dsw-alias-bg-overlay: var(--dsh-pt-elevated) !important;
  --dsw-alias-bg-module-platform: var(--dsh-pt-layer1) !important;
  --dsw-alias-bg-document-preview: var(--dsh-pt-elevated) !important;
  --dsw-alias-bg-skeleton: var(--dsh-pt-layer2) !important;
  --dsw-alias-card-fill: var(--dsh-pt-elevated) !important;
  --dsw-alias-card-fill-hover: var(--dsh-pt-layer1) !important;
  --dsw-alias-card-tile-fill: var(--dsh-pt-layer1) !important;
  --dsw-alias-settings-card-fill: var(--dsh-pt-elevated) !important;
  --dsw-alias-settings-card-stroke: var(--dsh-pt-border) !important;
  --dsw-alias-hovercard-bg: var(--dsh-pt-elevated) !important;
  --dsw-alias-menu-group-header-fill: var(--dsh-pt-layer1) !important;
  --dsw-alias-onboarding-card-fill: var(--dsh-pt-elevated) !important;
  --dsw-alias-onboarding-secondary-fill: var(--dsh-pt-layer1) !important;
  --dsw-alias-illustration-surface: var(--dsh-pt-layer1) !important;
  --dsw-alias-fill-l1: var(--dsh-pt-fill1) !important;
  --dsw-alias-fill-l2: var(--dsh-pt-fill2) !important;
  --dsw-alias-fill-tsp-secondary: var(--dsh-pt-hover) !important;
  --dsw-alias-button-elevated-fill: var(--dsh-pt-elevated) !important;
  --dsw-alias-button-floating-fill: var(--dsh-pt-elevated) !important;
  --dsw-alias-button-tool-bar-fill: var(--dsh-pt-fill1) !important;
  --dsw-alias-button-ghost-active-fill: var(--dsh-pt-fill2) !important;
  --dsw-alias-button-ghost-active-border: var(--dsh-pt-border-strong) !important;
  --dsw-alias-button-primary-fill: var(--dsh-pt-accent) !important;
  --dsw-alias-button-contrast-fill: var(--dsh-pt-text) !important;
  --dsw-alias-turn-trigger-bg: var(--dsh-pt-fill1) !important;
  --dsw-alias-turn-trigger-bg-hover: var(--dsh-pt-fill2) !important;
  --dsw-alias-interactive-bg-hover: var(--dsh-pt-hover) !important;
  --dsw-alias-interactive-bg-hover-solid: var(--dsh-pt-layer2) !important;
  --dsw-alias-interactive-bg-active: var(--dsh-pt-fill2) !important;
  --dsw-alias-interactive-bg-hover-accent: var(--dsh-pt-accent-soft) !important;
  /* Borders */
  --dsw-alias-border-l1: var(--dsh-pt-border) !important;
  --dsw-alias-border-l2: var(--dsh-pt-border) !important;
  --dsw-alias-border-l2-darkmode-thin: var(--dsh-pt-border) !important;
  --dsw-alias-border-l3: var(--dsh-pt-border-strong) !important;
  --dsw-alias-border-l4: var(--dsh-pt-border-strong) !important;
  --dsw-alias-border-selected: var(--dsh-pt-accent) !important;
  /* Labels & Typography */
  --dsw-alias-label-primary: var(--dsh-pt-text) !important;
  --dsw-alias-label-primary-foreground: var(--dsh-pt-text) !important;
  --dsw-alias-label-primary-dimmed: var(--dsh-pt-text-2) !important;
  --dsw-alias-label-secondary: var(--dsh-pt-text-2) !important;
  --dsw-alias-label-tertiary: var(--dsh-pt-text-3) !important;
  --dsw-alias-label-quaternary: var(--dsh-pt-text-3) !important;
  --dsw-alias-label-caption: var(--dsh-pt-text-2) !important;
  --dsw-alias-label-dimmed: var(--dsh-pt-text-3) !important;
  --dsw-alias-label-document-preview: var(--dsh-pt-text) !important;
  --dsw-alias-label-on-color: var(--dsh-pt-on-accent) !important;
  --dsw-alias-hovercard-label-primary: var(--dsh-pt-text) !important;
  --dsw-alias-hovercard-label-secondary: var(--dsh-pt-text-2) !important;
  --dsw-alias-hovercard-label-tertiary: var(--dsh-pt-text-3) !important;
  --dsw-alias-tooltip-bg: var(--dsh-pt-tooltip-bg) !important;
  --dsw-alias-tooltip-label: var(--dsh-pt-tooltip-text) !important;
  --dsw-alias-toast-bg: var(--dsh-pt-tooltip-bg) !important;
  --dsw-alias-toast-label: var(--dsh-pt-tooltip-text) !important;
  /* Brand & Accents */
  --dsw-alias-brand-primary: var(--dsh-pt-accent) !important;
  --dsw-alias-brand-text: var(--dsh-pt-accent) !important;
  --dsw-alias-state-business-primary: var(--dsh-pt-accent) !important;
  --dsw-alias-state-business-tertiary: var(--dsh-pt-accent-soft) !important;

  /* DSH Specific Surface Tokens (sidebar, composer input, bubbles, menus, window frame) */
  --dsw-specific-sidebar-fill: var(--dsh-pt-layer1) !important;
  --dsw-specific-sidebar-tint: var(--dsh-pt-layer1) !important;
  --dsw-specific-sidebar-glass-fill: var(--dsh-pt-fill1) !important;
  --dsw-specific-sidebar-glass-hover: var(--dsh-pt-fill2) !important;
  --dsw-specific-sidebar-glass-collapsed-fill: var(--dsh-pt-fill1) !important;
  --dsw-specific-sidebar-glass-collapsed-hover: var(--dsh-pt-fill2) !important;
  --dsw-specific-sidebar-nav-item-active: var(--dsh-pt-fill2) !important;
  --dsw-specific-sidebar-nav-item-active-accent: var(--dsh-pt-accent-soft) !important;
  --dsw-specific-sidebar-wash-top: transparent !important;
  --dsw-specific-sidebar-wash-top-clear: transparent !important;
  --dsw-specific-sidebar-wash-bottom: transparent !important;
  --dsw-specific-sidebar-wash-bottom-clear: transparent !important;
  --dsw-specific-sidebar-right-flash: transparent !important;
  --dsw-desktop-window-tint: var(--dsh-pt-layer1) !important;
  --dsw-specific-input-major: var(--dsh-pt-elevated) !important;
  --dsw-specific-login-input: var(--dsh-pt-elevated) !important;
  --dsw-specific-bubble: var(--dsh-pt-layer1) !important;
  --dsw-specific-bubble-highlight: var(--dsh-pt-accent-soft) !important;
  --dsw-menu-surface-fill: var(--dsh-pt-elevated) !important;
  --dsw-specific-menu: var(--dsh-pt-elevated) !important;
  --dsw-alias-label-primary-bluish: var(--dsh-pt-text) !important;
  --dsw-specific-selector: var(--dsh-pt-elevated) !important;
  --dsw-specific-tip: var(--dsh-pt-layer1) !important;
  --dsw-specific-guide-hero: var(--dsh-pt-base) !important;
  --dsw-specific-file-upload-track: var(--dsh-pt-fill1) !important;
  --dsw-linear-gradient-think: linear-gradient(180deg, var(--dsh-pt-base) 20%, transparent 100%) !important;
  --dsw-linear-think-select: linear-gradient(180deg, var(--dsh-pt-layer1) 20%, transparent 100%) !important;
  /* Scrollbar */

  --dsw-alias-scrollbar-bg-l1: var(--dsh-pt-border-strong) !important;
  --dsw-alias-scrollbar-bg-l2: var(--dsh-pt-border) !important;
  background-color: var(--dsh-pt-base) !important;
  color: var(--dsh-pt-text) !important;
}

/* 3. 青瓷雾白 (Celadon) */
html[data-dsh-pt="celadon"],
html[data-dsh-pt="celadon"] body,
html[data-dsh-pt="celadon"] [data-theme],
html[data-dsh-pt="celadon"] #root,
html[data-dsh-pt="celadon"] #app {
  color-scheme: light;
  --dsh-pt-base: #EEF3F0;
  --dsh-pt-layer1: #E3ECE7;
  --dsh-pt-layer2: #D6E3DC;
  --dsh-pt-elevated: #F7FAF8;
  --dsh-pt-fill1: rgba(45, 92, 84, 0.075);
  --dsh-pt-fill2: rgba(45, 92, 84, 0.13);
  --dsh-pt-surface-rgb: 238, 243, 240;
  --dsh-pt-border: rgba(45, 92, 84, 0.14);
  --dsh-pt-border-strong: rgba(45, 92, 84, 0.25);
  --dsh-pt-text: #1D2C29;
  --dsh-pt-text-2: #485F5A;
  --dsh-pt-text-3: #6F8782;
  --dsh-pt-accent: #2D7A6E;
  --dsh-pt-accent-soft: rgba(45, 122, 110, 0.12);
  --dsh-pt-on-accent: #F7FAF8;
  --dsh-pt-tooltip-bg: #1F302D;
  --dsh-pt-tooltip-text: #EFF5F2;
  --dsh-pt-hover: rgba(45, 92, 84, 0.075);
  --dsh-pt-code-bg: rgba(45, 92, 84, 0.075);

  /* Surfaces & layers (full coverage so DSH dark mode never leaks through) */
  --dsw-alias-bg-base: var(--dsh-pt-base) !important;
  --dsw-alias-bg-l1: var(--dsh-pt-layer1) !important;
  --dsw-alias-bg-l2: var(--dsh-pt-layer2) !important;
  --dsw-alias-bg-layer-1: var(--dsh-pt-layer1) !important;
  --dsw-alias-bg-layer-2: var(--dsh-pt-elevated) !important;
  --dsw-alias-bg-layer-3: var(--dsh-pt-layer2) !important;
  --dsw-alias-bg-layer-4: var(--dsh-pt-layer2) !important;
  --dsw-alias-bg-elevated: var(--dsh-pt-elevated) !important;
  --dsw-alias-bg-overlay: var(--dsh-pt-elevated) !important;
  --dsw-alias-bg-module-platform: var(--dsh-pt-layer1) !important;
  --dsw-alias-bg-document-preview: var(--dsh-pt-elevated) !important;
  --dsw-alias-bg-skeleton: var(--dsh-pt-layer2) !important;
  --dsw-alias-card-fill: var(--dsh-pt-elevated) !important;
  --dsw-alias-card-fill-hover: var(--dsh-pt-layer1) !important;
  --dsw-alias-card-tile-fill: var(--dsh-pt-layer1) !important;
  --dsw-alias-settings-card-fill: var(--dsh-pt-elevated) !important;
  --dsw-alias-settings-card-stroke: var(--dsh-pt-border) !important;
  --dsw-alias-hovercard-bg: var(--dsh-pt-elevated) !important;
  --dsw-alias-menu-group-header-fill: var(--dsh-pt-layer1) !important;
  --dsw-alias-onboarding-card-fill: var(--dsh-pt-elevated) !important;
  --dsw-alias-onboarding-secondary-fill: var(--dsh-pt-layer1) !important;
  --dsw-alias-illustration-surface: var(--dsh-pt-layer1) !important;
  --dsw-alias-fill-l1: var(--dsh-pt-fill1) !important;
  --dsw-alias-fill-l2: var(--dsh-pt-fill2) !important;
  --dsw-alias-fill-tsp-secondary: var(--dsh-pt-hover) !important;
  --dsw-alias-button-elevated-fill: var(--dsh-pt-elevated) !important;
  --dsw-alias-button-floating-fill: var(--dsh-pt-elevated) !important;
  --dsw-alias-button-tool-bar-fill: var(--dsh-pt-fill1) !important;
  --dsw-alias-button-ghost-active-fill: var(--dsh-pt-fill2) !important;
  --dsw-alias-button-ghost-active-border: var(--dsh-pt-border-strong) !important;
  --dsw-alias-button-primary-fill: var(--dsh-pt-accent) !important;
  --dsw-alias-button-contrast-fill: var(--dsh-pt-text) !important;
  --dsw-alias-turn-trigger-bg: var(--dsh-pt-fill1) !important;
  --dsw-alias-turn-trigger-bg-hover: var(--dsh-pt-fill2) !important;
  --dsw-alias-interactive-bg-hover: var(--dsh-pt-hover) !important;
  --dsw-alias-interactive-bg-hover-solid: var(--dsh-pt-layer2) !important;
  --dsw-alias-interactive-bg-active: var(--dsh-pt-fill2) !important;
  --dsw-alias-interactive-bg-hover-accent: var(--dsh-pt-accent-soft) !important;
  /* Borders */
  --dsw-alias-border-l1: var(--dsh-pt-border) !important;
  --dsw-alias-border-l2: var(--dsh-pt-border) !important;
  --dsw-alias-border-l2-darkmode-thin: var(--dsh-pt-border) !important;
  --dsw-alias-border-l3: var(--dsh-pt-border-strong) !important;
  --dsw-alias-border-l4: var(--dsh-pt-border-strong) !important;
  --dsw-alias-border-selected: var(--dsh-pt-accent) !important;
  /* Labels & Typography */
  --dsw-alias-label-primary: var(--dsh-pt-text) !important;
  --dsw-alias-label-primary-foreground: var(--dsh-pt-text) !important;
  --dsw-alias-label-primary-dimmed: var(--dsh-pt-text-2) !important;
  --dsw-alias-label-secondary: var(--dsh-pt-text-2) !important;
  --dsw-alias-label-tertiary: var(--dsh-pt-text-3) !important;
  --dsw-alias-label-quaternary: var(--dsh-pt-text-3) !important;
  --dsw-alias-label-caption: var(--dsh-pt-text-2) !important;
  --dsw-alias-label-dimmed: var(--dsh-pt-text-3) !important;
  --dsw-alias-label-document-preview: var(--dsh-pt-text) !important;
  --dsw-alias-label-on-color: var(--dsh-pt-on-accent) !important;
  --dsw-alias-hovercard-label-primary: var(--dsh-pt-text) !important;
  --dsw-alias-hovercard-label-secondary: var(--dsh-pt-text-2) !important;
  --dsw-alias-hovercard-label-tertiary: var(--dsh-pt-text-3) !important;
  --dsw-alias-tooltip-bg: var(--dsh-pt-tooltip-bg) !important;
  --dsw-alias-tooltip-label: var(--dsh-pt-tooltip-text) !important;
  --dsw-alias-toast-bg: var(--dsh-pt-tooltip-bg) !important;
  --dsw-alias-toast-label: var(--dsh-pt-tooltip-text) !important;
  /* Brand & Accents */
  --dsw-alias-brand-primary: var(--dsh-pt-accent) !important;
  --dsw-alias-brand-text: var(--dsh-pt-accent) !important;
  --dsw-alias-state-business-primary: var(--dsh-pt-accent) !important;
  --dsw-alias-state-business-tertiary: var(--dsh-pt-accent-soft) !important;

  /* DSH Specific Surface Tokens (sidebar, composer input, bubbles, menus, window frame) */
  --dsw-specific-sidebar-fill: var(--dsh-pt-layer1) !important;
  --dsw-specific-sidebar-tint: var(--dsh-pt-layer1) !important;
  --dsw-specific-sidebar-glass-fill: var(--dsh-pt-fill1) !important;
  --dsw-specific-sidebar-glass-hover: var(--dsh-pt-fill2) !important;
  --dsw-specific-sidebar-glass-collapsed-fill: var(--dsh-pt-fill1) !important;
  --dsw-specific-sidebar-glass-collapsed-hover: var(--dsh-pt-fill2) !important;
  --dsw-specific-sidebar-nav-item-active: var(--dsh-pt-fill2) !important;
  --dsw-specific-sidebar-nav-item-active-accent: var(--dsh-pt-accent-soft) !important;
  --dsw-specific-sidebar-wash-top: transparent !important;
  --dsw-specific-sidebar-wash-top-clear: transparent !important;
  --dsw-specific-sidebar-wash-bottom: transparent !important;
  --dsw-specific-sidebar-wash-bottom-clear: transparent !important;
  --dsw-specific-sidebar-right-flash: transparent !important;
  --dsw-desktop-window-tint: var(--dsh-pt-layer1) !important;
  --dsw-specific-input-major: var(--dsh-pt-elevated) !important;
  --dsw-specific-login-input: var(--dsh-pt-elevated) !important;
  --dsw-specific-bubble: var(--dsh-pt-layer1) !important;
  --dsw-specific-bubble-highlight: var(--dsh-pt-accent-soft) !important;
  --dsw-menu-surface-fill: var(--dsh-pt-elevated) !important;
  --dsw-specific-menu: var(--dsh-pt-elevated) !important;
  --dsw-alias-label-primary-bluish: var(--dsh-pt-text) !important;
  --dsw-specific-selector: var(--dsh-pt-elevated) !important;
  --dsw-specific-tip: var(--dsh-pt-layer1) !important;
  --dsw-specific-guide-hero: var(--dsh-pt-base) !important;
  --dsw-specific-file-upload-track: var(--dsh-pt-fill1) !important;
  --dsw-linear-gradient-think: linear-gradient(180deg, var(--dsh-pt-base) 20%, transparent 100%) !important;
  --dsw-linear-think-select: linear-gradient(180deg, var(--dsh-pt-layer1) 20%, transparent 100%) !important;
  /* Scrollbar */

  --dsw-alias-scrollbar-bg-l1: var(--dsh-pt-border-strong) !important;
  --dsw-alias-scrollbar-bg-l2: var(--dsh-pt-border) !important;
  background-color: var(--dsh-pt-base) !important;
  color: var(--dsh-pt-text) !important;
}

/* Parchment subtle paper grain & soft edge vignette (pointer-events: none, GPU-cheap) */
html[data-dsh-pt="parchment"] body::after {
  content: "";
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 9990;
  background-image:
    radial-gradient(ellipse at center, transparent 58%, rgba(92, 69, 41, 0.11) 100%),
    url("${PAPER_NOISE_SVG}");
  background-repeat: no-repeat, repeat;
  background-size: 100% 100%, 180px 180px;
}

/* Ensure popover / context / model-picker menus use clean opaque-enough paper surface */
html[data-dsh-pt]:not([data-dsh-pt="off"]) [data-menu-material],
html[data-dsh-pt]:not([data-dsh-pt="off"]) [role="menu"],
html[data-dsh-pt]:not([data-dsh-pt="off"]) [role="listbox"] {
  --dsw-menu-surface-fill: var(--dsh-pt-elevated) !important;
  --dsw-specific-menu: var(--dsh-pt-elevated) !important;
  --dsw-alias-label-primary: var(--dsh-pt-text) !important;
  --dsw-alias-label-secondary: var(--dsh-pt-text-2) !important;
  --dsw-alias-label-tertiary: var(--dsh-pt-text-3) !important;
}

/* Subtle typography & code polish for active themes */
html[data-dsh-pt]:not([data-dsh-pt="off"]) pre,
html[data-dsh-pt]:not([data-dsh-pt="off"]) code {
  border-color: var(--dsh-pt-border);
}

/* Custom background image layer */
#dsh-pt-bg-layer {
  position: fixed;
  inset: -24px;
  z-index: 0;
  pointer-events: none;
  background-position: center center;
  background-size: cover;
  background-repeat: no-repeat;
  background-image: var(--dsh-pt-bg-url);
  opacity: 0;
  filter: blur(var(--dsh-pt-bg-blur));
  transform: scale(1.03);
  transition: opacity 0.25s ease;
}
html[data-dsh-pt-has-bg="1"] #dsh-pt-bg-layer {
  opacity: var(--dsh-pt-bg-opacity);
}
html[data-dsh-pt-has-bg="1"] #root,
html[data-dsh-pt-has-bg="1"] #app,
html[data-dsh-pt-has-bg="1"] main {
  position: relative;
  z-index: 1;
}
/* Translucent veil when custom background is active so text stays crisp */
html[data-dsh-pt-has-bg="1"][data-dsh-pt="parchment"],
html[data-dsh-pt-has-bg="1"][data-dsh-pt="pine"],
html[data-dsh-pt-has-bg="1"][data-dsh-pt="celadon"] {
  --dsw-alias-bg-base: rgba(var(--dsh-pt-surface-rgb), var(--dsh-pt-veil-alpha)) !important;
}
html[data-dsh-pt-has-bg="1"][data-dsh-pt="off"] {
  --dsw-alias-bg-base: rgba(255, 255, 255, var(--dsh-pt-veil-alpha)) !important;
}

/* Floating trigger pill */
#dsh-pt-trigger {
  position: fixed;
  right: 54px;
  top: 44px;
  z-index: 2147483000;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 11px;
  border-radius: 999px;
  border: 1px solid rgba(120, 100, 75, 0.25);
  background: rgba(243, 235, 216, 0.86);
  color: #2F261D;
  font-size: 12px;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
  line-height: 1;
  cursor: pointer;
  backdrop-filter: blur(8px);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
  opacity: 0.72;
  transition: opacity 0.18s ease, transform 0.18s ease;
}
#dsh-pt-trigger:hover {
  opacity: 1;
  transform: translateY(-1px);
}
html[data-dsh-pt="pine"] #dsh-pt-trigger {
  background: rgba(24, 32, 40, 0.88);
  color: #DCE4E6;
  border-color: rgba(173, 198, 206, 0.24);
}
html[data-dsh-pt="celadon"] #dsh-pt-trigger {
  background: rgba(238, 243, 240, 0.88);
  color: #1F2E2B;
  border-color: rgba(45, 92, 84, 0.22);
}
#dsh-pt-trigger .pt-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--dsh-pt-accent, #9E4731);
  flex-shrink: 0;
}

/* Floating panel */
#dsh-pt-panel {
  position: fixed;
  right: 18px;
  top: 78px;
  z-index: 2147483001;
  width: 312px;
  max-width: calc(100vw - 28px);
  padding: 14px;
  border-radius: 14px;
  border: 1px solid rgba(120, 100, 75, 0.24);
  background: rgba(248, 243, 232, 0.96);
  color: #2F261D;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
  font-size: 12.5px;
  box-shadow: 0 14px 36px rgba(0, 0, 0, 0.16);
  backdrop-filter: blur(14px);
  display: none;
}
#dsh-pt-panel.open {
  display: block;
}
html[data-dsh-pt="pine"] #dsh-pt-panel {
  background: rgba(22, 29, 36, 0.96);
  color: #DCE4E6;
  border-color: rgba(173, 198, 206, 0.2);
}
html[data-dsh-pt="celadon"] #dsh-pt-panel {
  background: rgba(243, 247, 245, 0.96);
  color: #1F2E2B;
  border-color: rgba(45, 92, 84, 0.2);
}
#dsh-pt-panel .pt-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}
#dsh-pt-panel .pt-title {
  font-weight: 600;
  font-size: 13.5px;
}
#dsh-pt-panel .pt-kbd {
  font-size: 11px;
  opacity: 0.65;
}
#dsh-pt-panel .pt-close {
  border: none;
  background: transparent;
  color: inherit;
  font-size: 16px;
  cursor: pointer;
  padding: 2px 6px;
  border-radius: 6px;
  opacity: 0.7;
}
#dsh-pt-panel .pt-close:hover {
  opacity: 1;
  background: rgba(128, 128, 128, 0.14);
}
#dsh-pt-panel .pt-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-bottom: 12px;
}
#dsh-pt-panel .pt-card {
  text-align: left;
  padding: 8px 9px;
  border-radius: 10px;
  border: 1px solid rgba(128, 128, 128, 0.22);
  background: rgba(128, 128, 128, 0.05);
  color: inherit;
  cursor: pointer;
  transition: border-color 0.15s ease, background 0.15s ease;
}
#dsh-pt-panel .pt-card:hover {
  background: rgba(128, 128, 128, 0.11);
}
#dsh-pt-panel .pt-card.active {
  border-color: var(--dsh-pt-accent, #9E4731);
  box-shadow: inset 0 0 0 1px var(--dsh-pt-accent, #9E4731);
}
#dsh-pt-panel .pt-swatches {
  display: flex;
  gap: 4px;
  margin-bottom: 6px;
}
#dsh-pt-panel .pt-swatches span {
  width: 14px;
  height: 14px;
  border-radius: 4px;
  border: 1px solid rgba(0, 0, 0, 0.14);
}
#dsh-pt-panel .pt-card-name {
  font-weight: 600;
  font-size: 12.5px;
}
#dsh-pt-panel .pt-card-sub {
  font-size: 10.5px;
  opacity: 0.68;
  margin-top: 2px;
}
#dsh-pt-panel .pt-sec {
  padding-top: 10px;
  border-top: 1px solid rgba(128, 128, 128, 0.18);
}
#dsh-pt-panel .pt-sec-label {
  font-weight: 600;
  font-size: 12px;
  margin-bottom: 8px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
#dsh-pt-panel .pt-row {
  display: flex;
  gap: 6px;
  margin-bottom: 8px;
}
#dsh-pt-panel .pt-btn {
  flex: 1;
  padding: 6px 8px;
  border-radius: 8px;
  border: 1px solid rgba(128, 128, 128, 0.25);
  background: rgba(128, 128, 128, 0.08);
  color: inherit;
  font-size: 12px;
  cursor: pointer;
}
#dsh-pt-panel .pt-btn:hover {
  background: rgba(128, 128, 128, 0.16);
}
#dsh-pt-panel .pt-input {
  flex: 1;
  min-width: 0;
  padding: 5px 8px;
  border-radius: 8px;
  border: 1px solid rgba(128, 128, 128, 0.26);
  background: rgba(128, 128, 128, 0.06);
  color: inherit;
  font-size: 11.5px;
  outline: none;
}
#dsh-pt-panel .pt-slider-row {
  display: grid;
  grid-template-columns: 74px 1fr 34px;
  align-items: center;
  gap: 6px;
  margin-bottom: 6px;
  font-size: 11.5px;
}
#dsh-pt-panel input[type="range"] {
  width: 100%;
  accent-color: var(--dsh-pt-accent, #9E4731);
}
#dsh-pt-panel .pt-val {
  text-align: right;
  font-variant-numeric: tabular-nums;
  opacity: 0.78;
}
#dsh-pt-panel .pt-hint {
  margin-top: 6px;
  font-size: 10.5px;
  opacity: 0.65;
  line-height: 1.4;
}
`;

    function ensureStyleAndBgLayer() {
      if (!document.getElementById(STYLE_ID)) {
        const style = document.createElement('style');
        style.id = STYLE_ID;
        style.textContent = cssText;
        document.head.appendChild(style);
      }
      if (!document.getElementById('dsh-pt-bg-layer') && document.body) {
        const layer = document.createElement('div');
        layer.id = 'dsh-pt-bg-layer';
        layer.setAttribute('aria-hidden', 'true');
        document.body.prepend(layer);
      }
    }

    let origDarkTheme = null;

    function syncDarkThemeAttr() {
      if (!document.body) return;
      if (origDarkTheme === null) {
        origDarkTheme = document.body.hasAttribute('data-ds-dark-theme');
      }
      if (state.theme === 'parchment' || state.theme === 'celadon') {
        document.body.removeAttribute('data-ds-dark-theme');
      } else if (state.theme === 'pine') {
        document.body.setAttribute('data-ds-dark-theme', '');
      } else {
        if (origDarkTheme) document.body.setAttribute('data-ds-dark-theme', '');
        else document.body.removeAttribute('data-ds-dark-theme');
      }
    }

    function applyVisualVars() {
      const root = document.documentElement;
      root.setAttribute('data-dsh-pt', state.theme);
      syncDarkThemeAttr();
      root.style.setProperty('--dsh-pt-bg-opacity', String(Math.max(0, Math.min(100, state.bgOpacity)) / 100));
      root.style.setProperty('--dsh-pt-bg-blur', `${Math.max(0, Math.min(24, state.bgBlur))}px`);
      root.style.setProperty('--dsh-pt-veil-alpha', String(Math.max(0, Math.min(95, state.bgVeil)) / 100));

      let effectiveUrl = '';
      if (state.bgMode === 'idb' && activeBlobUrl) {
        effectiveUrl = activeBlobUrl;
      } else if (state.bgMode === 'url' && state.bgUrl) {
        effectiveUrl = state.bgUrl;
      }

      if (effectiveUrl) {
        const safeUrl = effectiveUrl.replace(/"/g, '%22');
        root.style.setProperty('--dsh-pt-bg-url', `url("${safeUrl}")`);
        root.setAttribute('data-dsh-pt-has-bg', '1');
      } else {
        root.style.setProperty('--dsh-pt-bg-url', 'none');
        root.removeAttribute('data-dsh-pt-has-bg');
      }

      syncPanelUI();
    }

    let panelEl = null;

    function syncPanelUI() {
      if (!panelEl) return;
      panelEl.querySelectorAll('.pt-card').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.theme === state.theme);
      });
      const urlInput = panelEl.querySelector('#dsh-pt-url');
      if (urlInput && document.activeElement !== urlInput) {
        urlInput.value = state.bgMode === 'url' ? state.bgUrl : '';
      }
      const map = [
        ['opacity', state.bgOpacity, '%'],
        ['blur', state.bgBlur, 'px'],
        ['veil', state.bgVeil, '%']
      ];
      for (const [k, v, unit] of map) {
        const input = panelEl.querySelector(`#dsh-pt-${k}`);
        const val = panelEl.querySelector(`#dsh-pt-${k}-val`);
        if (input) input.value = String(v);
        if (val) val.textContent = `${v}${unit}`;
      }
      const status = panelEl.querySelector('#dsh-pt-bg-status');
      if (status) {
        status.textContent =
          state.bgMode === 'idb' ? '已启用本地图片' :
          state.bgMode === 'url' && state.bgUrl ? '已启用网络图片' : '未设置';
      }
    }

    function mountUI() {
      if (document.getElementById('dsh-pt-trigger') || !document.body) return;

      const trigger = document.createElement('button');
      trigger.id = 'dsh-pt-trigger';
      trigger.type = 'button';
      trigger.title = '切换主题 / 自定义背景 (Alt+T)';
      trigger.innerHTML = '<span class="pt-dot"></span><span>主题</span>';

      const panel = document.createElement('div');
      panel.id = 'dsh-pt-panel';
      panelEl = panel;

      const cardsHtml = Object.entries(THEMES)
        .map(([key, t]) => `
          <button type="button" class="pt-card" data-theme="${key}">
            <div class="pt-swatches">
              <span style="background:${t.swatch[0]}"></span>
              <span style="background:${t.swatch[1]}"></span>
              <span style="background:${t.swatch[2]}"></span>
            </div>
            <div class="pt-card-name">${t.name}</div>
            <div class="pt-card-sub">${t.sub}</div>
          </button>`)
        .join('');

      panel.innerHTML = `
        <div class="pt-head">
          <div>
            <span class="pt-title">纸韵主题</span>
            <span class="pt-kbd"> · Alt+T</span>
          </div>
          <button type="button" class="pt-close" aria-label="关闭">×</button>
        </div>
        <div class="pt-grid">${cardsHtml}</div>
        <div class="pt-sec">
          <div class="pt-sec-label">
            <span>自定义背景图</span>
            <span id="dsh-pt-bg-status" style="font-weight:400;opacity:.68;font-size:11px">未设置</span>
          </div>
          <div class="pt-row">
            <button type="button" class="pt-btn" id="dsh-pt-pick">选择本地图片</button>
            <button type="button" class="pt-btn" id="dsh-pt-clear">清除背景</button>
            <input type="file" id="dsh-pt-file" accept="image/*" style="display:none" />
          </div>
          <div class="pt-row">
            <input type="text" class="pt-input" id="dsh-pt-url" placeholder="或粘贴图片 URL / data:URI" />
            <button type="button" class="pt-btn" id="dsh-pt-apply-url" style="flex:0 0 auto;padding:5px 10px">应用</button>
          </div>
          <div class="pt-slider-row">
            <span>背景显影</span>
            <input type="range" id="dsh-pt-opacity" min="5" max="100" step="1" />
            <span class="pt-val" id="dsh-pt-opacity-val"></span>
          </div>
          <div class="pt-slider-row">
            <span>背景模糊</span>
            <input type="range" id="dsh-pt-blur" min="0" max="24" step="1" />
            <span class="pt-val" id="dsh-pt-blur-val"></span>
          </div>
          <div class="pt-slider-row">
            <span>纸面纱罩</span>
            <input type="range" id="dsh-pt-veil" min="20" max="95" step="1" />
            <span class="pt-val" id="dsh-pt-veil-val"></span>
          </div>
          <div class="pt-hint">纯 CSS 变量覆盖，零轮询。也支持控制台调用 <code>window.dshPaperTheme</code>。</div>
        </div>
      `;

      document.body.appendChild(trigger);
      document.body.appendChild(panel);

      trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        panel.classList.toggle('open');
      });

      panel.querySelector('.pt-close').addEventListener('click', () => {
        panel.classList.remove('open');
      });

      document.addEventListener('click', (e) => {
        if (panel.classList.contains('open') && !panel.contains(e.target) && e.target !== trigger) {
          panel.classList.remove('open');
        }
      });

      document.addEventListener('keydown', (e) => {
        if (e.altKey && !e.ctrlKey && !e.metaKey && e.key.toLowerCase() === 't') {
          e.preventDefault();
          panel.classList.toggle('open');
        } else if (e.key === 'Escape' && panel.classList.contains('open')) {
          panel.classList.remove('open');
        }
      });

      panel.querySelectorAll('.pt-card').forEach((btn) => {
        btn.addEventListener('click', () => {
          api.setTheme(btn.dataset.theme);
        });
      });

      const fileInput = panel.querySelector('#dsh-pt-file');
      panel.querySelector('#dsh-pt-pick').addEventListener('click', () => fileInput.click());
      fileInput.addEventListener('change', async () => {
        const file = fileInput.files && fileInput.files[0];
        if (!file) return;
        try {
          await idbPutBg(file);
          if (activeBlobUrl) URL.revokeObjectURL(activeBlobUrl);
          activeBlobUrl = URL.createObjectURL(file);
          state.bgMode = 'idb';
          state.bgUrl = '';
          saveState();
          applyVisualVars();
        } catch (err) {
          console.error('[dsh-paper-themes] failed to store local image:', err);
        } finally {
          fileInput.value = '';
        }
      });

      panel.querySelector('#dsh-pt-clear').addEventListener('click', () => {
        api.clearBackground();
      });

      const applyUrl = () => {
        const val = panel.querySelector('#dsh-pt-url').value.trim();
        if (!val) return;
        api.setBackground(val);
      };
      panel.querySelector('#dsh-pt-apply-url').addEventListener('click', applyUrl);
      panel.querySelector('#dsh-pt-url').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') applyUrl();
      });

      const bindSlider = (id, key) => {
        panel.querySelector(`#dsh-pt-${id}`).addEventListener('input', (e) => {
          state[key] = Number(e.target.value);
          saveState();
          applyVisualVars();
        });
      };
      bindSlider('opacity', 'bgOpacity');
      bindSlider('blur', 'bgBlur');
      bindSlider('veil', 'bgVeil');

      syncPanelUI();
    }

    const api = {
      themes: Object.keys(THEMES),
      getState() {
        return { ...state };
      },
      setTheme(themeName) {
        if (!THEMES[themeName]) {
          console.warn('[dsh-paper-themes] unknown theme:', themeName);
          return false;
        }
        state.theme = themeName;
        saveState();
        applyVisualVars();
        return true;
      },
      setBackground(urlOrDataUri, opts = {}) {
        if (typeof urlOrDataUri === 'string' && urlOrDataUri.trim()) {
          state.bgMode = 'url';
          state.bgUrl = urlOrDataUri.trim();
        }
        if (typeof opts.opacity === 'number') state.bgOpacity = opts.opacity;
        if (typeof opts.blur === 'number') state.bgBlur = opts.blur;
        if (typeof opts.veil === 'number') state.bgVeil = opts.veil;
        saveState();
        applyVisualVars();
      },
      async clearBackground() {
        if (activeBlobUrl) {
          URL.revokeObjectURL(activeBlobUrl);
          activeBlobUrl = null;
        }
        state.bgMode = 'none';
        state.bgUrl = '';
        saveState();
        try { await idbDeleteBg(); } catch {}
        applyVisualVars();
      },
      openPanel() {
        if (panelEl) panelEl.classList.add('open');
      },
      closePanel() {
        if (panelEl) panelEl.classList.remove('open');
      }
    };

    window.dshPaperTheme = api;

    async function boot() {
      ensureStyleAndBgLayer();
      if (state.bgMode === 'idb') {
        try {
          const blob = await idbGetBg();
          if (blob) {
            activeBlobUrl = URL.createObjectURL(blob);
          } else {
            state.bgMode = 'none';
            saveState();
          }
        } catch {}
      }
      applyVisualVars();
      mountUI();
    }

    function safeBoot(retries = 0) {
      if (typeof document === 'undefined') return;
      if (!document.head || !document.body) {
        if (document.readyState === 'loading') {
          document.addEventListener('DOMContentLoaded', () => safeBoot(0), { once: true });
        } else if (retries < 20) {
          requestAnimationFrame(() => safeBoot(retries + 1));
        }
        return;
      }
      boot();
    }

    function unmount() {
      try {
        window.__DSH_PAPER_THEMES_MOUNTED__ = false;
        if (activeBlobUrl) {
          URL.revokeObjectURL(activeBlobUrl);
          activeBlobUrl = null;
        }
        for (const id of [STYLE_ID, 'dsh-pt-bg-layer', 'dsh-pt-trigger', 'dsh-pt-panel']) {
          const el = document.getElementById(id);
          if (el) el.remove();
        }
        document.documentElement.removeAttribute('data-dsh-pt');
        document.documentElement.removeAttribute('data-dsh-pt-has-bg');
        if (document.body && origDarkTheme !== null) { if (origDarkTheme) document.body.setAttribute('data-ds-dark-theme', ''); else document.body.removeAttribute('data-ds-dark-theme'); }
      } catch {}
    }

    return {
      apply() {
        safeBoot();
      },
      dispose() {
        unmount();
      }
    };
  }
});
