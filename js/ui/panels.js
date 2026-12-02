/**
 * Menu panels — case files, about, capabilities, contact, resume.
 *
 * Each panel returns { label, crumb, html, init? }. The app supplies the
 * chrome (breadcrumb, close button, audio toggle, footnote) around it.
 */

import { projects } from '../data/projects.js';
import { site } from '../data/site.js';

/* ---------------------------------------------------------
   Small helpers
   --------------------------------------------------------- */
function escapeHTML(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

const ICONS = {
  mail: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="m3 7 9 6 9-6"/></svg>`,
  github: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/></svg>`,
  linkedin: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>`,
  kaggle: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4v16"/><path d="M4 14 12 6"/><path d="m8.5 10.5 7.5 9.5"/><circle cx="19" cy="6" r="2"/></svg>`,
  file: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M9 13h6M9 17h4"/></svg>`,
};

function contactRow({ label, meta, href, icon, pendingMessage }) {
  const content = `
    ${icon}
    <span class="link-row-label">${escapeHTML(label)}</span>
    <span class="link-row-meta">${escapeHTML(meta)}</span>
  `;

  if (href) {
    const external = /^https?:/i.test(href);
    return `<a class="link-row" href="${escapeHTML(href)}"${external ? ' target="_blank" rel="noreferrer"' : ''}>${content}</a>`;
  }

  return `<button class="link-row is-pending" type="button" data-pending data-pending-message="${escapeHTML(pendingMessage)}">${content}</button>`;
}

/* ---------------------------------------------------------
   Case files
   --------------------------------------------------------- */
const ACCENTS = {
  signal: 'var(--signal)',
  ledger: 'var(--violet)',
  atlas: 'var(--jade)',
};

function cardHTML(project) {
  const index = projects.indexOf(project) + 1;
  const accent = ACCENTS[project.accentClass] || 'var(--signal)';
  const tags = (project.tags || []).map(tag => `<span class="mini-tag">${escapeHTML(tag)}</span>`).join('');

  return `
    <a class="archive-card" href="#/project/${escapeHTML(project.slug)}" style="--card-accent: ${accent}">
      <div class="archive-card-media" aria-hidden="true">
        ${project.status ? `<span class="archive-card-status">${escapeHTML(project.status)}</span>` : ''}
        <span class="archive-card-mark">${String(index).padStart(2, '0')}</span>
      </div>
      <div class="archive-card-body">
        <div class="archive-card-top">
          <span>${escapeHTML(project.categoryLabel || 'Case study')}</span>
          <span>${escapeHTML(project.role || '')}</span>
        </div>
        <h3 class="archive-card-title">${escapeHTML(project.title)}</h3>
        <p class="archive-card-desc">${escapeHTML(project.tagline)}</p>
        <div class="archive-card-foot">
          <div class="archive-card-tags">${tags}</div>
          <span class="archive-card-open">Open case file <svg aria-hidden="true"><use href="#arrow-right" /></svg></span>
        </div>
      </div>
    </a>
  `;
}

function projectStats(activeFilters) {
  const visible = activeFilters.length
    ? projects.filter(p => (p.tags || []).some(tag => activeFilters.includes(tag)))
    : projects;
  return { pool: projects, visible };
}

function archiveFilterTags() {
  const tags = new Set();
  projects.forEach(project => (project.tags || []).forEach(tag => tags.add(tag)));
  return [...tags];
}

function filterChipsHTML(activeFilters) {
  return archiveFilterTags()
    .map(tag => `
      <button class="filter-chip${activeFilters.includes(tag) ? ' is-active' : ''}" type="button" data-filter="${escapeHTML(tag)}">
        ${escapeHTML(tag)}
      </button>
    `)
    .join('');
}

function archiveGridHTML(activeFilters) {
  const { visible } = projectStats(activeFilters);
  return visible.map(cardHTML).join('');
}

function archiveCountHTML(activeFilters) {
  const { pool, visible } = projectStats(activeFilters);
  return `Showing ${visible.length} of ${pool.length} case file${pool.length === 1 ? '' : 's'}`;
}

export function projectsPanel() {
  const initialFilters = [];

  return {
    label: 'Selected work',
    crumb: 'Selected work',
    html: `
      <div class="panel-intro">
        <span class="eyebrow">Index · Selected work</span>
        <h2 class="panel-title">Case files</h2>
        <p class="panel-lead">
          Three builds across analytics engineering, AI-assisted operations,
          and applied machine learning. Each one starts with a decision that
          needed to be faster, clearer, or less manual.
        </p>
      </div>

      <div class="archive-toolbar">
        <span class="archive-count" data-archive-count>${archiveCountHTML(initialFilters)}</span>
      </div>

      <div class="archive-filters" data-archive-filters>
        ${filterChipsHTML(initialFilters)}
      </div>

      <div class="archive-grid" data-archive-grid>
        ${archiveGridHTML(initialFilters)}
      </div>
    `,
    init(root) {
      const filtersEl = root.querySelector('[data-archive-filters]');
      const gridEl = root.querySelector('[data-archive-grid]');
      const countEl = root.querySelector('[data-archive-count]');

      let activeFilters = [];

      filtersEl.addEventListener('click', (event) => {
        const chip = event.target.closest('[data-filter]');
        if (!chip) return;

        const filter = chip.dataset.filter;
        activeFilters = activeFilters.includes(filter)
          ? activeFilters.filter(item => item !== filter)
          : [...activeFilters, filter];

        chip.classList.toggle('is-active', activeFilters.includes(filter));
        gridEl.innerHTML = archiveGridHTML(activeFilters);
        countEl.textContent = archiveCountHTML(activeFilters);
      });
    },
  };
}

/* ---------------------------------------------------------
   About
   --------------------------------------------------------- */
export function aboutPanel() {
  return {
    label: 'About',
    crumb: 'About',
    panelClass: 'panel-about',
    html: `
      <div class="panel-intro about-intro">
        <span class="eyebrow">Profile · About</span>
        <h2 class="panel-title">Data, with a bias toward action.</h2>
        <p class="panel-lead">
          I'm Karim — a data analyst and automation builder. I like messy
          operational problems: the kind where the answer is half model,
          half process, and half getting everyone to use the same definition.
        </p>
      </div>

      <div class="about-layout">
        <aside class="about-rail about-rail-left" aria-label="Profile">
          <div class="about-profile">
            <div class="about-monogram" aria-hidden="true">K<span>A</span></div>
            <div class="about-profile-name">${escapeHTML(site.name)}</div>
            <div class="about-profile-role">${escapeHTML(site.role)}</div>
          </div>

          <div class="about-fact">
            <span class="about-fact-label">Focus</span>
            <span class="about-fact-value">Analytics engineering, applied AI, decision support</span>
          </div>

          <div class="about-fact">
            <span class="about-fact-label">Currently</span>
            <span class="about-fact-value">Open to roles and useful freelance problems</span>
          </div>
        </aside>

        <div class="about-story">
          <p>
            I started on the systems side of games — scene flow, events, tooling —
            and found that the part I liked most was the same everywhere: making a
            messy process legible, then removing the friction. That is what pulled
            me toward analytics.
          </p>

          <p>
            Now I work across the stack: SQL and Python for the model layer, dbt for
            structure, BI for the last mile, and LLM-assisted workflows where a
            human review step still belongs in the loop. I have built dashboards
            that finance actually opens, pipelines that survive a handoff, and
            automations that know when to stop.
          </p>

          <p>
            I care about definitions that stay consistent, dashboards that answer a
            question instead of decorating one, and automation that fails loudly
            instead of silently. I would rather ship a small pipeline people trust
            than a large one they check by hand.
          </p>

          <p class="about-closing">
            If a process is repeated, it can probably be measured. If it can be
            measured, it can probably be improved — or automated.
          </p>

          <p class="about-signoff">— Karim</p>
        </div>

        <aside class="about-rail about-rail-right" aria-label="Principles">
          <div class="about-principles">
            <div class="principle">
              <span class="principle-index">01</span>
              <div class="principle-body">
                <strong>Model the decision</strong>
                <span>Start from the question the business is actually asking.</span>
              </div>
            </div>
            <div class="principle">
              <span class="principle-index">02</span>
              <div class="principle-body">
                <strong>Automate the repeatable</strong>
                <span>Escalate the ambiguous. Keep a human where judgment matters.</span>
              </div>
            </div>
            <div class="principle">
              <span class="principle-index">03</span>
              <div class="principle-body">
                <strong>Make it legible</strong>
                <span>Definitions, lineage, and documentation are part of the product.</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    `,
  };
}

/* ---------------------------------------------------------
   Capabilities
   --------------------------------------------------------- */
const skillSets = [
  {
    title: 'Analysis',
    key: ['SQL', 'Python'],
    tags: ['SQL', 'Python', 'pandas', 'NumPy', 'Statistical testing', 'Excel'],
  },
  {
    title: 'Modeling & storage',
    key: ['dbt'],
    tags: ['dbt', 'PostgreSQL', 'BigQuery', 'DuckDB', 'Dimensional modeling'],
  },
  {
    title: 'AI & automation',
    key: ['OpenAI API', 'n8n'],
    tags: ['OpenAI API', 'Structured outputs', 'LangChain', 'n8n', 'FastAPI', 'Prompt evaluation'],
  },
  {
    title: 'Visualization',
    key: ['Power BI', 'Streamlit'],
    tags: ['Power BI', 'Looker Studio', 'Streamlit', 'Plotly', 'Matplotlib'],
  },
  {
    title: 'Engineering',
    key: ['Git', 'Docker'],
    tags: ['Git', 'Docker', 'GitHub Actions', 'pytest', 'Great Expectations'],
  },
  {
    title: 'Practice',
    key: ['Metric definition'],
    tags: ['Stakeholder discovery', 'Metric definition', 'Experiment design', 'Documentation'],
  },
];

export function skillsPanel() {
  const sets = skillSets.map(set => `
    <section class="skill-set">
      <div class="skill-set-head">
        <h3>${escapeHTML(set.title)}</h3>
      </div>
      <div class="skill-tags">
        ${set.tags.map(tag => `
          <span class="skill-tag${set.key.includes(tag) ? ' is-key' : ''}">${escapeHTML(tag)}</span>
        `).join('')}
      </div>
    </section>
  `).join('');

  return {
    label: 'Capabilities',
    crumb: 'Capabilities',
    html: `
      <div class="panel-intro">
        <span class="eyebrow">Capabilities · Toolkit</span>
        <h2 class="panel-title">The working stack</h2>
        <p class="panel-lead">
          Tools I reach for when a question needs a model, a pipeline needs
          structure, or a workflow needs to stop being manual.
        </p>
      </div>

      <div class="panel-rule"></div>

      <div class="skills-grid">
        ${sets}
      </div>

      <p class="skill-note">
        <strong>Where I'm strongest:</strong> the boundary work. A pipeline that
        needs a model, a dashboard that needs a definition, or a workflow that
        needs a human review step. I am comfortable owning the whole path from
        source system to the meeting where the number is used.
      </p>
    `,
  };
}

/* ---------------------------------------------------------
   Contact
   --------------------------------------------------------- */
export function contactPanel() {
  const emailHref = site.email ? `mailto:${site.email}` : null;

  return {
    label: 'Contact',
    crumb: 'Contact',
    html: `
      <div class="panel-intro">
        <span class="eyebrow">Signal · Contact</span>
        <h2 class="panel-title">Let's make the data useful.</h2>
        <p class="panel-lead">
          I'm open to data analyst, analytics engineering, and AI automation
          roles — plus freelance work where a process needs to be measured or
          automated.
        </p>
      </div>

      <div class="panel-rule"></div>

      <div class="contact-grid">
        <div class="contact-copy">
          <p>
            If you have a reporting mess, a pipeline nobody trusts, or a
            repetitive workflow that eats a team's week, I'd like to hear about
            it. The fastest route is email; the rest is below.
          </p>

          <div class="link-list">
            ${contactRow({
              label: site.email || 'Email',
              meta: site.email ? 'Best route' : 'Not linked yet',
              href: emailHref,
              icon: ICONS.mail,
              pendingMessage: 'Email is not linked yet. Add it in js/data/site.js.',
            })}
            ${contactRow({
              label: 'GitHub',
              meta: site.github ? 'Code & projects' : 'Not linked yet',
              href: site.github,
              icon: ICONS.github,
              pendingMessage: 'GitHub is not linked yet. Add it in js/data/site.js.',
            })}
            ${contactRow({
              label: 'LinkedIn',
              meta: site.linkedin ? 'Professional' : 'Not linked yet',
              href: site.linkedin,
              icon: ICONS.linkedin,
              pendingMessage: 'LinkedIn is not linked yet. Add it in js/data/site.js.',
            })}
            ${contactRow({
              label: 'Kaggle',
              meta: site.kaggle ? 'Notebooks & datasets' : 'Not linked yet',
              href: site.kaggle,
              icon: ICONS.kaggle,
              pendingMessage: 'Kaggle is not linked yet. Add it in js/data/site.js.',
            })}
          </div>
        </div>

        <aside class="availability-card">
          <div class="id-status">
            <span class="status-dot" aria-hidden="true"></span>
            Available
          </div>
          <h3>Open to the right problem</h3>
          <p>
            I'm looking for teams where the data work is close to the decision,
            and where automation is treated as a product rather than a one-off
            script.
          </p>
          <ul class="availability-list">
            ${site.availability.map(item => `<li>${escapeHTML(item)}</li>`).join('')}
          </ul>
        </aside>
      </div>
    `,
  };
}

/* ---------------------------------------------------------
   Resume
   --------------------------------------------------------- */
export function resumePanel() {
  const hasResume = Boolean(site.resumeUrl);

  const resumeAction = hasResume
    ? `<a class="btn btn-signal" href="${escapeHTML(site.resumeUrl)}" target="_blank" rel="noreferrer">
         ${ICONS.file} Download PDF
       </a>`
    : `<button class="btn is-pending" type="button" data-pending data-pending-message="The resume PDF is not linked yet. Add it in js/data/site.js.">
         ${ICONS.file} PDF coming soon
       </button>`;

  const selectedWork = projects.map(project => `
    <li>
      <a href="#/project/${escapeHTML(project.slug)}">${escapeHTML(project.title)}</a>
      — ${escapeHTML(project.tagline)}
    </li>
  `).join('');

  return {
    label: 'Resume',
    crumb: 'Resume',
    html: `
      <div class="panel-intro">
        <span class="eyebrow">Dossier · Resume</span>
        <h2 class="panel-title">The formal version</h2>
        <p class="panel-lead">
          The short version: what I work on, how I got here, and where the work
          lives.
        </p>
      </div>

      <div class="panel-rule"></div>

      <div class="resume-file">
        <div class="resume-file-icon" aria-hidden="true">${ICONS.file}</div>
        <div class="resume-file-info">
          <h3>${escapeHTML(site.name)} — Resume</h3>
          <p class="resume-file-meta">PDF · Updated ${escapeHTML(site.resumeUpdated)}</p>
        </div>
        ${resumeAction}
      </div>

      <p class="resume-note">
        ${hasResume
          ? 'A print-ready copy is available to download. It covers the same education, selected work, and core strengths as this panel.'
          : 'A print-ready PDF is being finalized. In the meantime, this panel and the case files cover the same ground.'}
      </p>

      <div class="panel-rule"></div>

      <section class="detail-section">
        <h2>Education</h2>
        <ul>
          <li>B.S. at the Egyptian University of Informatics (EUI).</li>
          <li>Focused on data systems, statistics, and applied AI.</li>
        </ul>
      </section>

      <section class="detail-section">
        <h2>Selected work</h2>
        <ul>${selectedWork}</ul>
      </section>

      <section class="detail-section">
        <h2>Core strengths</h2>
        <ul>
          <li>Analytics engineering — dimensional models, incremental pipelines, and metric layers that stay consistent.</li>
          <li>Applied AI — document extraction, classification, and workflow automation with human review.</li>
          <li>Decision support — dashboards, cohort analysis, and experiment readouts for non-technical stakeholders.</li>
          <li>Delivery — scoping ambiguous problems into small, measurable releases.</li>
        </ul>
      </section>
    `,
  };
}

/* ---------------------------------------------------------
   Not found
   --------------------------------------------------------- */
export function notFoundPanel() {
  return {
    label: 'Missing file',
    crumb: 'Missing file',
    html: `
      <div class="panel-intro">
        <span class="eyebrow">Index error · 404</span>
        <h2 class="panel-title">That route isn't in the index</h2>
        <p class="panel-lead">
          The workspace kept the page, but not this one. Head back to the case
          files and pick another route.
        </p>
      </div>

      <div class="panel-rule"></div>

      <div class="detail-placeholder">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">
          <path d="M4 5h6l2 3h8v11H4z" />
          <path d="M9 13h6" />
        </svg>
        <span>The requested route does not exist.</span>
      </div>

      <div class="detail-links" style="margin-top: 1.4rem;">
        <a class="btn btn-signal" href="#/projects">Browse case files</a>
        <a class="btn" href="#/">Return to title</a>
      </div>
    `,
  };
}

/* ---------------------------------------------------------
   Lookup
   --------------------------------------------------------- */
const panels = {
  projects: projectsPanel,
  about: aboutPanel,
  skills: skillsPanel,
  contact: contactPanel,
  resume: resumePanel,
};

export function getPanel(name) {
  return panels[name] ? panels[name]() : null;
}
