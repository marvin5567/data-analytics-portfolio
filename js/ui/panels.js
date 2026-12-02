/**
 * Menu panels — projects, about, capabilities, contact, resume.
 *
 * Each panel returns { label, crumb, html, init? }. The app supplies the
 * chrome (breadcrumb and close button) around it.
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
   Projects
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
          <span>${escapeHTML(project.categoryLabel || 'Project')}</span>
          <span>${escapeHTML(project.role || '')}</span>
        </div>
        <h3 class="archive-card-title">${escapeHTML(project.title)}</h3>
        <p class="archive-card-desc">${escapeHTML(project.tagline)}</p>
        <div class="archive-card-foot">
          <div class="archive-card-tags">${tags}</div>
          <span class="archive-card-open">Open project <svg aria-hidden="true"><use href="#arrow-right" /></svg></span>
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
  return `Showing ${visible.length} of ${pool.length} project${pool.length === 1 ? '' : 's'}`;
}

export function projectsPanel() {
  const initialFilters = [];

  return {
    label: 'Projects',
    crumb: 'Projects',
    html: `
      <div class="panel-intro">
        <span class="eyebrow">Projects</span>
        <h2 class="panel-title">Projects</h2>
        <p class="panel-lead">
          Three projects from coursework and independent work. Each entry covers
          the data, the work performed, and the result.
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
        <span class="eyebrow">About</span>
        <h2 class="panel-title">Karim Abouelnour</h2>
        <p class="panel-lead">
          Business Informatics undergraduate at the Egyptian University of
          Informatics, expected to graduate in June 2028 with a CGPA of
          3.43/4.00.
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
            <span class="about-fact-value">Data analysis, ETL pipelines, reporting</span>
          </div>

          <div class="about-fact">
            <span class="about-fact-label">Currently</span>
            <span class="about-fact-value">BSc Business Informatics, expected June 2028</span>
          </div>
        </aside>

        <div class="about-story">
          <p>
            I study Business Informatics at the Egyptian University of
            Informatics. My work combines coursework in statistics and business
            systems with hands-on data projects in SQL, PostgreSQL, Python, R,
            and Excel.
          </p>

          <p>
            I built an ETL pipeline that captured 1,200+ player profiles, an
            Excel dashboard covering 1,196 loan applications, and an R analysis
            of 9,000+ course records. Each project involved cleaning the source
            data, checking the result, and presenting it in a form someone else
            could use.
          </p>

          <p>
            In 2023 I worked as a backend intern at RevisionDojo. I built Python
            data pipelines integrating the OpenAI API to curate an educational
            question bank used by 5,000+ active students, and restructured
            relational database schemas from one-to-many to many-to-many
            relationships.
          </p>
        </div>

        <aside class="about-rail about-rail-right" aria-label="Coursework">
          <div class="about-principles">
            <div class="principle">
              <span class="principle-index">01</span>
              <div class="principle-body">
                <strong>Programming in Python I &amp; II</strong>
                <span>Python fundamentals and applied scripting.</span>
              </div>
            </div>
            <div class="principle">
              <span class="principle-index">02</span>
              <div class="principle-body">
                <strong>Statistics I &amp; II</strong>
                <span>Probability, inference, and regression.</span>
              </div>
            </div>
            <div class="principle">
              <span class="principle-index">03</span>
              <div class="principle-body">
                <strong>Analysis &amp; Modeling of Business Processes &amp; Systems</strong>
                <span>Process analysis and system modeling.</span>
              </div>
            </div>
            <div class="principle">
              <span class="principle-index">04</span>
              <div class="principle-body">
                <strong>Applied Analytics for Solving Business Problems</strong>
                <span>Coursework behind the loan dashboard project.</span>
              </div>
            </div>
            <div class="principle">
              <span class="principle-index">05</span>
              <div class="principle-body">
                <strong>Agentic AI</strong>
                <span>AI agents and applied automation.</span>
              </div>
            </div>
            <div class="principle">
              <span class="principle-index">06</span>
              <div class="principle-body">
                <strong>Business Information Technology</strong>
                <span>Information systems and business context.</span>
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
    title: 'Analysis & statistics',
    key: ['SQL', 'Python', 'R', 'Excel'],
    tags: [
      'SQL', 'PostgreSQL', 'pgAdmin', 'Python', 'R', 'RStudio', 'Excel',
      'Exploratory data analysis', 'Data cleaning', 'Data quality audits',
      'Hypothesis testing', 'ANOVA', 'Welch’s t-tests', 'Chi-square tests',
      'Confidence intervals',
    ],
  },
  {
    title: 'Data engineering & automation',
    key: ['ETL pipelines', 'n8n', 'OpenAI API'],
    tags: [
      'ETL pipelines', 'Relational database design', 'Data modeling', 'JSONB',
      'n8n', 'AI agents', 'OpenAI API', 'Git',
    ],
  },
  {
    title: 'Reporting & visualization',
    key: ['PivotTables', 'KPI dashboards'],
    tags: [
      'Excel PivotTables', 'PivotCharts', 'KPI dashboards', 'Slicers',
      'Timelines', 'Automated reporting', 'Data visualization', 'LaTeX',
    ],
  },
  {
    title: 'Languages',
    key: ['English', 'Arabic'],
    tags: [
      'English (native/bilingual)', 'Arabic (native/bilingual)',
      'Spanish (limited working proficiency)',
    ],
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
        <span class="eyebrow">Capabilities</span>
        <h2 class="panel-title">Skills</h2>
        <p class="panel-lead">
          Tools and methods used across coursework, projects, and the
          RevisionDojo internship.
        </p>
      </div>

      <div class="panel-rule"></div>

      <div class="skills-grid">
        ${sets}
      </div>

      <p class="skill-note">
        <strong>Education:</strong> BSc Business Informatics at the Egyptian
        University of Informatics, expected June 2028. CGPA: 3.43/4.00.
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
        <span class="eyebrow">Contact</span>
        <h2 class="panel-title">Contact</h2>
        <p class="panel-lead">
          For data analytics internships and project work, email is the best
          route. GitHub and LinkedIn are below.
        </p>
      </div>

      <div class="panel-rule"></div>

      <div class="contact-grid">
        <div class="contact-copy">
          <p>
            I am based in Egypt and available for data analytics and science
            internships, reporting work, and ETL projects.
          </p>

          <div class="link-list">
            ${contactRow({
              label: site.email || 'Email',
              meta: 'Email',
              href: emailHref,
              icon: ICONS.mail,
              pendingMessage: 'Email is not linked yet. Add it in js/data/site.js.',
            })}
            ${contactRow({
              label: 'GitHub',
              meta: 'Code',
              href: site.github,
              icon: ICONS.github,
              pendingMessage: 'GitHub is not linked yet. Add it in js/data/site.js.',
            })}
            ${contactRow({
              label: 'LinkedIn',
              meta: 'Profile',
              href: site.linkedin,
              icon: ICONS.linkedin,
              pendingMessage: 'LinkedIn is not linked yet. Add it in js/data/site.js.',
            })}
          </div>
        </div>

        <aside class="availability-card">
          <div class="id-status">
            <span class="status-dot" aria-hidden="true"></span>
            Egypt
          </div>
          <h3>Education</h3>
          <p>
            BSc Business Informatics at the Egyptian University of Informatics.
          </p>
          <ul class="availability-list">
            <li>Expected graduation: June 2028</li>
            <li>CGPA: 3.43/4.00</li>
            <li>Languages: English, Arabic, Spanish</li>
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

  const projectList = projects.map(project => `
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
        <span class="eyebrow">Resume</span>
        <h2 class="panel-title">Resume</h2>
        <p class="panel-lead">
          The current CV as a PDF.
        </p>
      </div>

      <div class="panel-rule"></div>

      <div class="resume-file">
        <div class="resume-file-icon" aria-hidden="true">${ICONS.file}</div>
        <div class="resume-file-info">
          <h3>${escapeHTML(site.name)} — Resume</h3>
          <p class="resume-file-meta">PDF · Data Analyst Intern CV</p>
        </div>
        ${resumeAction}
      </div>

      <p class="resume-note">
        ${hasResume
          ? 'The PDF covers education, experience, projects, and skills.'
          : 'The PDF is not linked yet. The panels on this site cover the same education, experience, and projects.'}
      </p>

      <div class="panel-rule"></div>

      <section class="detail-section">
        <h2>Education</h2>
        <ul>
          <li>BSc Business Informatics, Egyptian University of Informatics, expected June 2028.</li>
          <li>CGPA: 3.43/4.00.</li>
          <li>Relevant coursework: Programming in Python I &amp; II; Statistics I &amp; II; Analysis &amp; Modeling of Business Processes &amp; Systems; Applied Analytics for Solving Business Problems; Agentic AI; Business Information Technology.</li>
        </ul>
      </section>

      <section class="detail-section">
        <h2>Experience</h2>
        <ul>
          <li>RevisionDojo (Remote), Backend Intern, April 2023 – May 2023: built Python data pipelines integrating the OpenAI API to curate an educational question bank used by 5,000+ active students.</li>
          <li>Restructured relational database schemas from one-to-many to many-to-many relationships, improving the tagging system and data preparation for the JojoAI training model.</li>
        </ul>
      </section>

      <section class="detail-section">
        <h2>Projects</h2>
        <ul>${projectList}</ul>
      </section>

      <section class="detail-section">
        <h2>Skills</h2>
        <ul>
          <li>Analysis and statistics: SQL, PostgreSQL, pgAdmin, Python, R, RStudio, Excel, exploratory data analysis, data cleaning, hypothesis testing, ANOVA, Welch’s t-tests, chi-square tests, confidence intervals.</li>
          <li>Data engineering and automation: ETL pipelines, relational database design, data modeling, JSONB, n8n, AI agents, OpenAI API, Git.</li>
          <li>Reporting and visualization: Excel PivotTables, PivotCharts, KPI dashboards, slicers, timelines, automated reporting, data visualization, LaTeX.</li>
          <li>Languages: English (native/bilingual), Arabic (native/bilingual), Spanish (limited working proficiency).</li>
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
    label: 'Page not found',
    crumb: 'Page not found',
    html: `
      <div class="panel-intro">
        <span class="eyebrow">404</span>
        <h2 class="panel-title">Page not found</h2>
        <p class="panel-lead">
          The requested route does not exist.
        </p>
      </div>

      <div class="panel-rule"></div>

      <div class="detail-placeholder">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">
          <path d="M4 5h6l2 3h8v11H4z" />
          <path d="M9 13h6" />
        </svg>
        <span>No page exists at this route.</span>
      </div>

      <div class="detail-links" style="margin-top: 1.4rem;">
        <a class="btn btn-signal" href="#/projects">Back to projects</a>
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
