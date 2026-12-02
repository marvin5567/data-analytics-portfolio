/**
 * App shell — hash routing, title menu, panel mounting, sound, focus.
 */

import { GraphScene } from './scene/graph.js';
import { uiSound } from './ui/audio.js';
import { getPanel, notFoundPanel } from './ui/panels.js';
import { getProjectPanel } from './pages/project.js';
import { showToast } from './ui/toast.js';

const BASE_TITLE = 'Karim Abouelnour — Data Analyst & AI Automation';

const ROUTE_TITLES = {
  projects: 'Selected work — Karim Abouelnour',
  about: 'About — Karim Abouelnour',
  skills: 'Capabilities — Karim Abouelnour',
  contact: 'Contact — Karim Abouelnour',
  resume: 'Resume — Karim Abouelnour',
  notfound: 'Missing file — Karim Abouelnour',
};

const PANEL_NAMES = new Set(['projects', 'about', 'skills', 'contact', 'resume']);

const SOUND_OFF_ICON = `
  <svg class="sound-off" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
    <path d="M4 9h3l4-3v12l-4-3H4z"/>
    <path d="M16 9l5 6M21 9l-5 6"/>
  </svg>
`;

const SOUND_ON_ICON = `
  <svg class="sound-on" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
    <path d="M4 9h3l4-3v12l-4-3H4z"/>
    <path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12"/>
  </svg>
`;

function escapeHTML(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function parseRoute() {
  let raw = window.location.hash.replace(/^#/, '');

  if (!raw || raw === '/') return { name: 'home' };

  const parts = raw
    .replace(/^\/+|\/+$/g, '')
    .split('/')
    .filter(Boolean)
    .map((part) => {
      try {
        return decodeURIComponent(part);
      } catch {
        return part;
      }
    });

  if (parts[0] === 'project') {
    return parts[1] ? { name: 'project', slug: parts[1] } : { name: 'projects' };
  }

  if (PANEL_NAMES.has(parts[0])) return { name: parts[0] };

  return { name: 'notfound' };
}

function soundToggleHTML() {
  const enabled = uiSound.isEnabled;
  return `
    <button
      class="sound-toggle"
      type="button"
      data-sound-toggle
      aria-pressed="${enabled}"
      aria-label="${enabled ? 'Audio on' : 'Audio off'} — toggle interface sound"
    >
      ${SOUND_OFF_ICON}
      ${SOUND_ON_ICON}
      <span class="sound-label">${enabled ? 'Audio on' : 'Audio off'}</span>
    </button>
  `;
}

class App {
  constructor() {
    this.canvas = document.getElementById('graph-canvas');
    this.titleScreen = document.getElementById('title-screen');
    this.menu = document.getElementById('title-menu');
    this.menuItems = this.menu ? [...this.menu.querySelectorAll('.menu-item')] : [];
    this.note = document.getElementById('menu-note');
    this.panelRoot = document.getElementById('panel-root');
    this.boot = document.getElementById('boot');

    this.scene = null;
    this.layer = null;
    this.currentKey = null;
    this.selected = 0;
    this.noteTimer = null;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  init() {
    this.initScene();
    this.initTitle();
    this.bindEvents();
    this.handleRoute(true);

    window.addEventListener('hashchange', () => this.handleRoute());
    window.addEventListener('resize', () => {
      if (this.layer) {
        if (window.innerWidth <= 1100) {
          this.hideTitle();
        } else {
          this.showTitleForPanel();
        }
      }
    });

    this.hideBoot();
    if (import.meta.env.DEV) window.__app = this;
  }

  /* ---------------- Scene ---------------- */
  initScene() {
    if (!this.canvas) return;

    try {
      this.scene = new GraphScene(this.canvas);
      this.scene.start();
      if (import.meta.env.DEV) window.__graph = this.scene;
    } catch (error) {
      console.warn('Graph scene unavailable; using the CSS fallback.', error);
      this.scene = null;
      document.body.classList.add('scene-fallback');
    }
  }

  hideBoot() {
    const reveal = () => {
      this.boot?.classList.add('is-done');
      if (this.scene) document.body.classList.add('scene-ready');
    };

    // Let the first composited frame land before lifting the loader.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      setTimeout(reveal, this.reducedMotion ? 0 : 420);
    }));

    // Safety net: never leave the loader up if frames are throttled.
    setTimeout(reveal, 1600);
  }

  /* ---------------- Title menu ---------------- */
  initTitle() {
    this.menuItems.forEach((item, index) => {
      item.addEventListener('mouseenter', () => this.selectMenuItem(index));
      item.addEventListener('focus', () => this.selectMenuItem(index));
      item.addEventListener('click', () => {
        const target = `#/${item.dataset.panel}`;
        if (window.location.hash === target) {
          this.navigate('#/');
        } else {
          this.navigate(target);
        }
      });
    });

    if (this.menuItems.length) this.selectMenuItem(0, { silent: true, force: true });
  }

  selectMenuItem(index, { silent = false, force = false } = {}) {
    if (!this.menuItems.length) return;

    const total = this.menuItems.length;
    const next = ((index % total) + total) % total;
    if (!force && next === this.selected) return;

    this.selected = next;

    this.menuItems.forEach((item, itemIndex) => {
      item.classList.toggle('is-selected', itemIndex === this.selected);
    });

    const item = this.menuItems[this.selected];
    const desc = item.dataset.desc;
    if (desc && this.note) this.setNote(desc);
    this.scene?.setFocus(item.dataset.panel);

    if (!silent) uiSound.hover();
  }

  setNote(text) {
    if (!this.note) return;

    this.note.classList.add('is-swapping');
    if (this.noteTimer) clearTimeout(this.noteTimer);

    this.noteTimer = setTimeout(() => {
      const mark = document.createElement('span');
      mark.className = 'note-mark';
      mark.setAttribute('aria-hidden', 'true');
      mark.textContent = '✳';
      this.note.replaceChildren(mark, document.createTextNode(text));
      this.note.classList.remove('is-swapping');
    }, 120);
  }

  focusMenu() {
    this.menuItems[this.selected]?.focus({ preventScroll: true });
  }

  openSelected() {
    const item = this.menuItems[this.selected];
    if (item) this.navigate(`#/${item.dataset.panel}`);
  }

  /* ---------------- Routing ---------------- */
  navigate(hash) {
    if (window.location.hash === hash) {
      this.handleRoute();
      return;
    }
    window.location.hash = hash;
  }

  handleRoute(initial = false) {
    const route = parseRoute();
    const key = `${route.name}:${route.slug || ''}`;

    if (!initial && key === this.currentKey) return;
    this.currentKey = key;

    if (route.name === 'home') {
      const hadPanel = Boolean(this.layer);

      this.closePanel();
      this.showTitle();
      this.scene?.setMode('home');
      this.scene?.setFocus('home');
      document.title = BASE_TITLE;
      this.menuItems.forEach((item) => item.classList.remove('is-active'));

      if (!initial && hadPanel) {
        setTimeout(() => {
          if (this.currentKey === 'home:') this.focusMenu();
        }, this.reducedMotion ? 0 : 520);
      }
      return;
    }

    let def = null;
    if (route.name === 'project') def = getProjectPanel(route.slug);
    if (!def && route.name !== 'project') def = getPanel(route.name);
    if (!def) def = notFoundPanel();

    this.closePanel({ instant: true });

    // Highlight active menu item on the left
    const panelIdx = this.menuItems.findIndex((item) => item.dataset.panel === route.name);
    if (panelIdx !== -1) {
      this.selectMenuItem(panelIdx, { silent: true, force: true });
    }
    this.menuItems.forEach((item, idx) => {
      item.classList.toggle('is-active', idx === panelIdx);
    });

    if (window.innerWidth <= 1100) {
      this.hideTitle();
    } else {
      this.showTitleForPanel();
    }

    this.mountPanel(def, route);
    this.scene?.setMode('panel');
    this.scene?.setFocus(route.name);

    document.title = route.name === 'project' || route.name === 'notfound'
      ? `${def.label} — Karim Abouelnour`
      : ROUTE_TITLES[route.name] || BASE_TITLE;
  }

  showTitle() {
    if (!this.titleScreen) return;
    this.titleScreen.classList.remove('is-behind');
    this.titleScreen.inert = false;
    this.titleScreen.removeAttribute('aria-hidden');
    document.body.classList.remove('has-panel');
  }

  showTitleForPanel() {
    if (!this.titleScreen) return;
    this.titleScreen.classList.remove('is-behind');
    this.titleScreen.inert = false;
    this.titleScreen.removeAttribute('aria-hidden');
    document.body.classList.add('has-panel');
  }

  hideTitle() {
    if (!this.titleScreen) return;
    this.titleScreen.classList.add('is-behind');
    this.titleScreen.inert = true;
    this.titleScreen.setAttribute('aria-hidden', 'true');
    document.body.classList.add('has-panel');
  }

  /* ---------------- Panels ---------------- */
  mountPanel(def, route) {
    if (!this.panelRoot) return;

    const layer = document.createElement('div');
    layer.className = 'panel-layer';
    layer.innerHTML = `
      <section
        class="panel${def.panelClass ? ` ${def.panelClass}` : ''}"
        role="dialog"
        aria-modal="true"
        aria-label="${escapeHTML(def.label || 'Panel')}"
        tabindex="-1"
      >
        <header class="panel-bar">
          <div class="panel-breadcrumb">
            <span class="crumb-dot" aria-hidden="true"></span>
            <span>Workspace</span>
            <span aria-hidden="true">/</span>
            <strong class="crumb-page">${escapeHTML(def.crumb || def.label || '')}</strong>
          </div>

          <div class="panel-bar-actions">
            ${def.backHref ? `
              <a class="panel-back" href="${escapeHTML(def.backHref)}">
                <svg aria-hidden="true"><use href="#arrow-left" /></svg>
                <span>${escapeHTML(def.backLabel || 'Back')}</span>
              </a>
            ` : ''}
            ${soundToggleHTML()}
            <button class="panel-close" type="button" data-panel-close aria-label="Close panel">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18"/>
              </svg>
              <span>Close</span>
            </button>
          </div>
        </header>

        <div class="panel-scroll" data-panel-scroll>
          ${def.html || ''}
          <div class="panel-footnote">
            <span>Karim Abouelnour · Data &amp; AI · 2026</span>
            <span>Esc to close</span>
          </div>
        </div>
      </section>
    `;

    this.panelRoot.replaceChildren(layer);
    this.layer = layer;

    const panel = layer.querySelector('.panel');
    const title = panel?.querySelector('.panel-title');

    if (title) {
      title.id = 'panel-title';
      panel.setAttribute('aria-labelledby', 'panel-title');
      panel.removeAttribute('aria-label');
    }

    try {
      def.init?.(panel, { route, navigate: (hash) => this.navigate(hash) });
    } catch (error) {
      console.error('Panel failed to initialise.', error);
    }

    this.syncSoundToggles();

    layer.addEventListener('click', (event) => {
      if (event.target === layer) {
        event.preventDefault();
        this.navigate('#/');
      }
    });

    requestAnimationFrame(() => {
      panel?.focus({ preventScroll: true });
    });
  }

  closePanel({ instant = false } = {}) {
    const layer = this.layer;
    this.layer = null;
    if (!layer) return;

    if (instant || this.reducedMotion) {
      layer.remove();
      return;
    }

    layer.querySelector('.panel')?.classList.add('is-closing');
    setTimeout(() => layer.remove(), 320);
  }

  goBack() {
    uiSound.back();
    const route = parseRoute();
    this.navigate(route.name === 'project' ? '#/projects' : '#/');
  }

  /* ---------------- Sound ---------------- */
  bindEvents() {
    this.bindKeyboard();
    this.bindSound();

    document.addEventListener('pointerdown', () => uiSound.unlock(), { passive: true });
  }

  bindSound() {
    document.addEventListener('pointerover', (event) => {
      const target = event.target.closest('button, a[href], [data-pending]');
      if (!target || target.contains(event.relatedTarget)) return;
      uiSound.hover();
    });

    document.addEventListener('click', (event) => {
      const toggle = event.target.closest('[data-sound-toggle]');
      if (toggle) {
        event.preventDefault();
        this.toggleSound();
        return;
      }

      const pending = event.target.closest('[data-pending]');
      if (pending) {
        event.preventDefault();
        uiSound.back();
        const message = pending.dataset.pendingMessage || 'That link is not wired up yet.';
        showToast(message);
        return;
      }

      const close = event.target.closest('[data-panel-close]');
      if (close) {
        event.preventDefault();
        uiSound.back();
        this.navigate('#/');
        return;
      }

      const backLink = event.target.closest('.panel-back, .detail-back');
      if (backLink) {
        uiSound.back();
        return;
      }

      const interactive = event.target.closest('a[href], button');
      if (interactive) uiSound.confirm();
    });
  }

  toggleSound() {
    uiSound.toggle();
    this.syncSoundToggles();
  }

  syncSoundToggles() {
    const enabled = uiSound.isEnabled;

    document.querySelectorAll('[data-sound-toggle]').forEach((button) => {
      button.setAttribute('aria-pressed', String(enabled));
      button.setAttribute(
        'aria-label',
        `${enabled ? 'Audio on' : 'Audio off'} — toggle interface sound`
      );
      const label = button.querySelector('.sound-label');
      if (label) label.textContent = enabled ? 'Audio on' : 'Audio off';
    });
  }

  bindKeyboard() {
    window.addEventListener('keydown', (event) => {
      if (event.defaultPrevented) return;

      const target = event.target;
      const typing = target instanceof HTMLElement && (
        target.isContentEditable ||
        /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)
      );
      if (typing) return;

      if (!event.ctrlKey && !event.metaKey && !event.altKey && event.key.toLowerCase() === 'm') {
        event.preventDefault();
        this.toggleSound();
        return;
      }

      if (this.layer) {
        if (event.key === 'Escape') {
          event.preventDefault();
          this.goBack();
          return;
        }
        if (event.key === 'Tab') this.trapFocus(event);
        return;
      }

      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        this.selectMenuItem(this.selected + (event.key === 'ArrowDown' ? 1 : -1));
        this.menuItems[this.selected]?.focus({ preventScroll: true });
        return;
      }

      if (event.key === 'Home' || event.key === 'End') {
        event.preventDefault();
        this.selectMenuItem(event.key === 'Home' ? 0 : this.menuItems.length - 1);
        this.menuItems[this.selected]?.focus({ preventScroll: true });
        return;
      }

      if (event.key === 'Enter' && !(target instanceof HTMLElement && target.classList.contains('menu-item'))) {
        event.preventDefault();
        this.openSelected();
      }
    });
  }

  trapFocus(event) {
    if (!this.layer) return;

    const panel = this.layer.querySelector('.panel');
    const focusables = [...this.layer.querySelectorAll(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )].filter((element) => element.offsetParent !== null);

    if (!focusables.length) {
      event.preventDefault();
      panel?.focus();
      return;
    }

    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement;

    if (event.shiftKey) {
      if (active === first || !this.layer.contains(active)) {
        event.preventDefault();
        last.focus();
      }
    } else if (active === last) {
      event.preventDefault();
      first.focus();
    }
  }
}

const app = new App();

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => app.init(), { once: true });
} else {
  app.init();
}
