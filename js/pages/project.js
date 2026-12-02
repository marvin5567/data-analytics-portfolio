/**
 * Project detail file.
 * Returns the inner content of a panel; the app supplies the chrome.
 */

import { projects } from '../data/projects.js';
import { renderCodeBlock, initCodeBlocks } from '../components/codeBlock.js';

const CATEGORY_LABELS = {
  analytics: 'Analytics engineering',
  automation: 'AI automation',
  ml: 'Applied ML',
};

function escapeHTML(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function usableLink(url) {
  if (!url) return null;
  return url;
}

const mediaIcon = {
  image: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="1.5"/><circle cx="8.5" cy="9" r="1.5"/><path d="m21 16-5-5L5 20"/></svg>`,
  video: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="1.5"/><path d="m10 9 5 3-5 3z" fill="currentColor" stroke="none"/></svg>`,
};

const arrowIcon = `<svg aria-hidden="true"><use href="#arrow-right" /></svg>`;

/* ---------------------------------------------------------
   Gallery
   --------------------------------------------------------- */
function galleryMainInner(item, index) {
  if (!item) {
    return `
      ${mediaIcon.image}
      <span class="gallery-main-label">Media not added yet</span>
    `;
  }

  const number = String(index + 1).padStart(2, '0');
  const label = item.label || `${item.type === 'video' ? 'Video' : 'Image'} ${number}`;

  if (!item.url) {
    return `
      ${mediaIcon[item.type] || mediaIcon.image}
      <span class="gallery-main-label">${escapeHTML(label)} · awaiting capture</span>
    `;
  }

  const media = item.type === 'video'
    ? `<video class="gallery-media" src="${escapeHTML(item.url)}" controls playsinline preload="metadata"></video>`
    : `<img class="gallery-media" src="${escapeHTML(item.url)}" alt="${escapeHTML(label)}" />`;

  return `${media}<span class="gallery-main-label">${escapeHTML(label)}</span>`;
}

function galleryHTML(project) {
  const gallery = project.gallery || [];
  if (!gallery.length) {
    return `
      <div class="detail-gallery">
        <div class="gallery-main" data-gallery-main>${galleryMainInner(null, 0)}</div>
      </div>
    `;
  }

  const thumbs = gallery.map((item, index) => `
    <button
      class="gallery-thumb${index === 0 ? ' is-active' : ''}"
      type="button"
      data-gallery-index="${index}"
      aria-label="Show ${escapeHTML(item.label || `item ${index + 1}`)}"
      aria-pressed="${index === 0}"
    >${String(index + 1).padStart(2, '0')}</button>
  `).join('');

  return `
    <div class="detail-gallery">
      <div class="gallery-main" data-gallery-main>${galleryMainInner(gallery[0], 0)}</div>
      <div class="gallery-thumbs" role="group" aria-label="Gallery">
        ${thumbs}
      </div>
    </div>
  `;
}

/* ---------------------------------------------------------
   Sections
   --------------------------------------------------------- */
function sectionMediaHTML(project, type) {
  const items = (project.gallery || []).filter(item => item.type === type);

  if (type === 'image') {
    const cells = items.length
      ? items.map((item, index) => item.url
        ? `<img class="gallery-media detail-media-image" src="${escapeHTML(item.url)}" alt="${escapeHTML(item.label || '')}" />`
        : `
          <div class="detail-placeholder">
            ${mediaIcon.image}
            <span>${escapeHTML(item.label || `Screenshot ${String(index + 1).padStart(2, '0')}`)}</span>
          </div>
        `)
      : [0, 1, 2].map(index => `
          <div class="detail-placeholder">
            ${mediaIcon.image}
            <span>Visual ${String(index + 1).padStart(2, '0')}</span>
          </div>
        `);

    return `<div class="detail-media-grid">${cells.join('')}</div>`;
  }

  const video = items.find(item => item.url);
  if (!video) {
    const label = items[0]?.label || 'Walkthrough';
    return `
      <div class="detail-placeholder">
        ${mediaIcon.video}
        <span>${escapeHTML(label)} · awaiting capture</span>
      </div>
    `;
  }

  if (/youtube\.com|youtu\.be|vimeo\.com/i.test(video.url)) {
    return `<iframe class="detail-video" src="${escapeHTML(video.url)}" title="Project walkthrough" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
  }

  return `<video class="detail-video" src="${escapeHTML(video.url)}" controls playsinline preload="metadata"></video>`;
}

function renderSection(project, section) {
  const title = section.title ? `<h2>${escapeHTML(section.title)}</h2>` : '';

  switch (section.type) {
    case 'text': {
      const content = section.content
        ? `<p>${escapeHTML(section.content)}</p>`
        : '<p class="detail-empty">Notes for this section are still being written.</p>';
      return `<section class="detail-section">${title}${content}</section>`;
    }

    case 'code':
      return `
        <section class="detail-section">
          ${renderCodeBlock(section.content, section.language, section.filename || section.title)}
        </section>
      `;

    case 'image':
      return `<section class="detail-section">${title}${sectionMediaHTML(project, 'image')}</section>`;

    case 'video':
      return `<section class="detail-section">${title}${sectionMediaHTML(project, 'video')}</section>`;

    case 'list': {
      const items = (section.items || []).map(item => `<li>${escapeHTML(item)}</li>`).join('');
      return `<section class="detail-section">${title}<ul>${items}</ul></section>`;
    }

    default:
      return '';
  }
}

/* ---------------------------------------------------------
   Content
   --------------------------------------------------------- */
function kickerHTML(project) {
  const parts = [
    CATEGORY_LABELS[project.category] || project.categoryLabel || 'Case study',
    project.role,
    project.timeline,
  ].filter(Boolean);

  return parts
    .map(part => escapeHTML(part))
    .join(' <span class="dot" aria-hidden="true"></span> ');
}

function linksHTML(project) {
  const demo = usableLink(project.demoUrl);
  const github = usableLink(project.githubUrl);

  const links = [
    demo
      ? `<a class="btn btn-signal" href="${escapeHTML(demo)}" target="_blank" rel="noreferrer">Live build ${arrowIcon}</a>`
      : '',
    github
      ? `<a class="btn" href="${escapeHTML(github)}" target="_blank" rel="noreferrer">View source ${arrowIcon}</a>`
      : '',
  ].filter(Boolean);

  return links.length ? `<div class="detail-links">${links.join('')}</div>` : '';
}

function metricsHTML(project) {
  const metrics = project.metrics || [];
  if (!metrics.length) return '';

  return `
    <div class="detail-metrics">
      ${metrics.map(metric => `
        <div class="metric">
          <span class="metric-value">${escapeHTML(metric.value)}</span>
          <span class="metric-label">${escapeHTML(metric.label)}</span>
        </div>
      `).join('')}
    </div>
  `;
}

function tabsHTML(project) {
  const tabs = project.tabs || [];
  if (!tabs.length) return '';

  const nav = tabs.map((tab, index) => `
    <button
      class="detail-tab${index === 0 ? ' is-active' : ''}"
      type="button"
      role="tab"
      id="detail-tab-${index}"
      aria-controls="detail-panel-${index}"
      aria-selected="${index === 0}"
      data-detail-tab="${index}"
    >${escapeHTML(tab.label)}</button>
  `).join('');

  const content = tabs.map((tab, index) => `
    <div
      class="detail-tab-panel${index === 0 ? ' is-active' : ''}"
      id="detail-panel-${index}"
      role="tabpanel"
      aria-labelledby="detail-tab-${index}"
      data-detail-panel="${index}"
    >
      ${(tab.sections || []).map(section => renderSection(project, section)).join('')}
    </div>
  `).join('');

  return `
    <div class="detail-tabs" role="tablist" aria-label="Case study sections">${nav}</div>
    ${content}
  `;
}

function navHTML(project, projectIndex) {
  const previous = projectIndex > 0 ? projects[projectIndex - 1] : null;
  const next = projectIndex < projects.length - 1 ? projects[projectIndex + 1] : null;

  if (!previous && !next) return '';

  return `
    <nav class="detail-nav" aria-label="Case study navigation">
      ${previous ? `
        <a class="detail-nav-link" href="#/project/${escapeHTML(previous.slug)}">
          <span class="detail-nav-label">Previous case</span>
          <span class="detail-nav-title">${escapeHTML(previous.title)}</span>
        </a>
      ` : '<span></span>'}
      ${next ? `
        <a class="detail-nav-link next" href="#/project/${escapeHTML(next.slug)}">
          <span class="detail-nav-label">Next case</span>
          <span class="detail-nav-title">${escapeHTML(next.title)}</span>
        </a>
      ` : ''}
    </nav>
  `;
}

/* ---------------------------------------------------------
   Public
   --------------------------------------------------------- */
export function getProjectPanel(slug) {
  const projectIndex = projects.findIndex(project => project.slug === slug);
  const project = projects[projectIndex];
  if (!project) return null;

  const badges = [
    project.status
      ? `<span class="badge ${project.statusType === 'type' ? 'badge-type' : 'badge-status'}">${escapeHTML(project.status)}</span>`
      : '',
    project.role ? `<span class="badge badge-role">${escapeHTML(project.role)}</span>` : '',
    project.timeline ? `<span class="badge">${escapeHTML(project.timeline)}</span>` : '',
  ].filter(Boolean).join('');

  const tech = (project.tech || [])
    .map(item => `<span class="badge">${escapeHTML(item)}</span>`)
    .join('');

  return {
    label: project.title,
    crumb: `Case files / ${project.title}`,
    backHref: '#/projects',
    backLabel: 'Case files',
    html: `
      <a class="detail-back" href="#/projects">
        <svg aria-hidden="true"><use href="#arrow-left" /></svg>
        Back to case files
      </a>

      <div class="detail-hero">
        <div>
          <div class="detail-kicker">${kickerHTML(project)}</div>
          <h2 class="detail-title">${escapeHTML(project.title)}</h2>
          <p class="detail-tagline">${escapeHTML(project.tagline)}</p>
          <div class="detail-meta">${badges}</div>
          <div class="detail-meta">${tech}</div>
          ${linksHTML(project)}
        </div>

        ${galleryHTML(project)}
      </div>

      ${metricsHTML(project)}

      ${tabsHTML(project)}

      ${navHTML(project, projectIndex)}
    `,
    init(root) {
      initCodeBlocks(root);

      const tabs = [...root.querySelectorAll('[data-detail-tab]')];
      const panels = [...root.querySelectorAll('[data-detail-panel]')];

      tabs.forEach(tab => {
        tab.addEventListener('click', () => {
          const target = Number(tab.dataset.detailTab);

          tabs.forEach(item => {
            const active = item === tab;
            item.classList.toggle('is-active', active);
            item.setAttribute('aria-selected', String(active));
            item.tabIndex = active ? 0 : -1;
          });

          panels.forEach(panel => {
            panel.classList.toggle('is-active', Number(panel.dataset.detailPanel) === target);
          });

          initCodeBlocks(root);
        });
      });

      if (tabs.length) {
        tabs.forEach((tab, index) => {
          tab.tabIndex = index === 0 ? 0 : -1;
        });

        root.querySelector('.detail-tabs')?.addEventListener('keydown', (event) => {
          if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
          event.preventDefault();

          const current = tabs.findIndex(tab => tab.classList.contains('is-active'));
          let nextIndex = current;

          if (event.key === 'ArrowRight') nextIndex = (current + 1) % tabs.length;
          if (event.key === 'ArrowLeft') nextIndex = (current - 1 + tabs.length) % tabs.length;
          if (event.key === 'Home') nextIndex = 0;
          if (event.key === 'End') nextIndex = tabs.length - 1;

          tabs[nextIndex].focus();
          tabs[nextIndex].click();
        });
      }

      const gallery = project.gallery || [];
      const main = root.querySelector('[data-gallery-main]');
      const thumbs = [...root.querySelectorAll('[data-gallery-index]')];

      thumbs.forEach(thumb => {
        thumb.addEventListener('click', () => {
          const index = Number(thumb.dataset.galleryIndex);

          thumbs.forEach(item => {
            const active = item === thumb;
            item.classList.toggle('is-active', active);
            item.setAttribute('aria-pressed', String(active));
          });

          if (main) main.innerHTML = galleryMainInner(gallery[index], index);
        });
      });
    },
  };
}
