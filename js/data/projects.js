/**
 * Project Data Store
 *
 * Three projects from Karim's CV: an Excel loan dashboard, an n8n/PostgreSQL
 * player analytics pipeline, and an R statistical analysis. The facts and
 * figures below come from the CV; replace or extend them with repository
 * links and screenshots when those are available.
 */

export const projects = [
  {
    slug: 'retail-loan-dashboard',
    title: 'Retail Bank Loan Applications Dashboard',
    tagline: 'Cleaned 1,215 raw loan records and built a one-screen Excel dashboard for approval analysis.',
    description: 'A BBA341 Applied Analytics project covering data cleaning, auditing, PivotTables, PivotCharts, KPI cards, slicers, and a timeline.',
    status: 'Excel dashboard',
    statusType: 'type',
    category: 'analytics',
    categoryLabel: 'Excel analytics',
    role: 'Data cleaning & dashboard',
    timeline: 'Oct 2024 – Sep 2026',
    tech: ['Excel', 'PivotTables', 'PivotCharts', 'Slicers'],
    accentClass: 'signal',
    tags: ['Excel', 'Data cleaning', 'Dashboard'],
    metrics: [
      { value: '1,196', label: 'clean loan records' },
      { value: '19', label: 'duplicates removed' },
      { value: '16% → 98%', label: 'approval by credit score' },
    ],
    demoUrl: null,
    githubUrl: null,
    gallery: [],
    tabs: [
      {
        id: 'overview',
        label: 'Overview',
        sections: [
          {
            type: 'text',
            title: 'Project',
            content: 'BBA341 Applied Analytics course project. The dataset started as 1,215 raw loan records in Excel and became a one-screen dashboard for comparing approval rates across customer and loan segments.',
          },
          {
            type: 'list',
            title: 'Scope',
            items: [
              'Clean and audit 1,215 raw loan records.',
              'Standardize categorical fields and correct stored data types.',
              'Build six PivotTables, five PivotCharts, KPI cards, two slicers, and a timeline.',
              'Summarize approval patterns by credit score and other segments.',
            ],
          },
        ],
      },
      {
        id: 'cleaning',
        label: 'Data cleaning',
        sections: [
          {
            type: 'text',
            title: 'Cleaning and audit',
            content: 'The raw file had duplicate rows, inconsistent labels, amounts stored as text, and terms or rates that could not exist. Cleaning steps were documented so the final count could be reconciled.',
          },
          {
            type: 'list',
            title: 'Changes made',
            items: [
              'Removed 19 duplicate records, leaving 1,196 applications.',
              'Standardized 10 loan-status spellings.',
              'Standardized 19 employment spellings.',
              'Converted text-stored amounts to numeric values.',
              'Corrected impossible terms and interest rates.',
            ],
          },
        ],
      },
      {
        id: 'dashboard',
        label: 'Dashboard',
        sections: [
          {
            type: 'text',
            title: 'One-screen view',
            content: 'The dashboard fits on one screen and uses six PivotTables and five PivotCharts. Two slicers and a timeline let the viewer filter the same view by segment and date.',
          },
          {
            type: 'list',
            title: 'Components',
            items: [
              'KPI cards for application volume, approval rate, and funded amount.',
              'Approval rate by credit score band.',
              'Slicers for customer and loan attributes.',
              'Timeline for application dates.',
            ],
          },
        ],
      },
      {
        id: 'findings',
        label: 'Findings',
        sections: [
          {
            type: 'text',
            title: 'Approval patterns',
            content: 'Approval rates rise sharply with credit score: 16% for scores under 600 and 98% above 750. The dashboard makes that gap visible without rebuilding the analysis.',
          },
          {
            type: 'list',
            title: 'Key numbers',
            items: [
              'Approval rate: 16% for credit scores under 600.',
              'Approval rate: 98% for credit scores above 750.',
              'Final dataset: 1,196 applications after removing 19 duplicates.',
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'valorant-player-pipeline',
    title: 'Valorant Player Analytics Pipeline',
    tagline: 'An end-to-end ETL system collecting 1,200+ player profiles across nine rank tiers.',
    description: 'A data collection, storage, and reporting system built with n8n, PostgreSQL, SQL, and Python.',
    status: 'ETL pipeline',
    statusType: 'type',
    category: 'automation',
    categoryLabel: 'Data engineering',
    role: 'Pipeline build',
    timeline: 'End-to-end project',
    tech: ['n8n', 'PostgreSQL', 'SQL', 'Python'],
    accentClass: 'ledger',
    tags: ['ETL', 'n8n', 'PostgreSQL', 'Automation'],
    metrics: [
      { value: '1,200+', label: 'player profiles' },
      { value: '9', label: 'rank tiers' },
      { value: '300', label: 'players per tier' },
    ],
    demoUrl: null,
    githubUrl: null,
    gallery: [],
    tabs: [
      {
        id: 'overview',
        label: 'Overview',
        sections: [
          {
            type: 'text',
            title: 'Project',
            content: 'An end-to-end data collection, storage, and reporting system for Valorant player profiles, built with n8n, PostgreSQL, SQL, and Python.',
          },
          {
            type: 'list',
            title: 'Scope',
            items: [
              'Collect 1,200+ profiles across nine rank tiers.',
              'Use quota-driven claims and stratified sampling at 300 players per tier.',
              'Normalize profile data in PostgreSQL.',
              'Produce a Discord summary for progress and failures.',
            ],
          },
        ],
      },
      {
        id: 'pipeline',
        label: 'Pipeline',
        sections: [
          {
            type: 'text',
            title: 'Collection and claims',
            content: 'The pipeline runs in n8n and claims work in quotas so each rank tier receives the same sampling effort. Claims use SKIP LOCKED, stale claims are recovered, and daily snapshot upserts prevent duplicate records.',
          },
          {
            type: 'list',
            title: 'Pipeline features',
            items: [
              'Quota-driven claim workflow.',
              'Stratified sampling with 300 players per tier.',
              'SKIP LOCKED claim logic.',
              'Stale-claim recovery.',
              'Daily snapshot upserts.',
            ],
          },
        ],
      },
      {
        id: 'data-model',
        label: 'Data model',
        sections: [
          {
            type: 'text',
            title: 'PostgreSQL schema',
            content: 'The schema is normalized and uses JSONB columns for profile fields that vary by player. SQL functions and views keep parsing and reporting logic close to the data.',
          },
          {
            type: 'list',
            title: 'Storage design',
            items: [
              'Normalized tables for players, tiers, and snapshots.',
              'JSONB columns for variable profile attributes.',
              'SQL functions and views for parsing and reporting.',
              'Duplicate prevention through daily upserts.',
            ],
          },
        ],
      },
      {
        id: 'reporting',
        label: 'Reporting',
        sections: [
          {
            type: 'text',
            title: 'Monitoring',
            content: 'Profile parsing, cleaning, and failure logging are automated. A Discord summary reports per-tier progress and flags rate-limit anomalies.',
          },
          {
            type: 'list',
            title: 'Reporting output',
            items: [
              'Automated profile parsing and cleaning.',
              'Failure logging with reasons.',
              'Per-tier progress summary in Discord.',
              'Rate-limit anomaly flags.',
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'udemy-course-ratings',
    title: 'Udemy Business Course Ratings Analysis',
    tagline: 'Statistical analysis of 9,000+ course records in R.',
    description: 'An R and RStudio analysis using one-way ANOVA, Welch’s t-tests, and chi-square tests, with automated z-score and confidence interval reporting.',
    status: 'Statistical analysis',
    statusType: 'type',
    category: 'ml',
    categoryLabel: 'Applied statistics',
    role: 'Analysis & reporting',
    timeline: 'Course project',
    tech: ['R', 'RStudio', 'ANOVA', 'Welch’s t-test', 'Chi-square'],
    accentClass: 'atlas',
    tags: ['R', 'Statistics', 'Reporting'],
    metrics: [
      { value: '9,000+', label: 'course records' },
      { value: '95%', label: 'confidence intervals' },
      { value: 'z-scores', label: 'automated reporting' },
    ],
    demoUrl: null,
    githubUrl: null,
    gallery: [],
    tabs: [
      {
        id: 'overview',
        label: 'Overview',
        sections: [
          {
            type: 'text',
            title: 'Project',
            content: 'A statistical analysis of 9,000+ Udemy Business course records in R and RStudio, completed as coursework.',
          },
          {
            type: 'list',
            title: 'Scope',
            items: [
              'Analyze 9,000+ course records.',
              'Apply one-way ANOVA, Welch’s t-tests, and chi-square tests.',
              'Automate z-score and 95% confidence interval reporting.',
              'Present results in an R dashboard.',
            ],
          },
        ],
      },
      {
        id: 'method',
        label: 'Method',
        sections: [
          {
            type: 'text',
            title: 'Statistical tests',
            content: 'The analysis used one-way ANOVA for group differences, Welch’s t-tests where variances differed, and chi-square tests for categorical relationships. Z-scores and 95% confidence intervals were calculated in R and written into the reporting output.',
          },
          {
            type: 'list',
            title: 'Methods used',
            items: [
              'One-way ANOVA for comparing group means.',
              'Welch’s t-tests for pairwise comparisons with unequal variances.',
              'Chi-square tests for categorical associations.',
              'Z-scores and 95% confidence intervals.',
            ],
          },
        ],
      },
      {
        id: 'findings',
        label: 'Findings',
        sections: [
          {
            type: 'text',
            title: 'Results',
            content: 'The tests identified patterns across course records. The R dashboard reports the test outputs and confidence intervals so the results can be reviewed without rerunning the analysis.',
          },
          {
            type: 'list',
            title: 'Output',
            items: [
              'Test results summarized in the dashboard.',
              'Automated z-score reporting.',
              '95% confidence intervals for the reported estimates.',
            ],
          },
        ],
      },
      {
        id: 'reporting',
        label: 'Reporting',
        sections: [
          {
            type: 'text',
            title: 'Reusable analysis',
            content: 'The final output is an R dashboard that combines the statistical results with automated reporting. The workflow can be rerun when the course dataset changes.',
          },
          {
            type: 'list',
            title: 'Deliverables',
            items: [
              'R analysis script for the course records.',
              'R dashboard for reviewing results.',
              'Automated z-score and confidence interval reporting.',
            ],
          },
        ],
      },
    ],
  },
];
