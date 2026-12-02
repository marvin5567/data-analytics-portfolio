/**
 * Project Data Store
 *
 * Three illustrative case studies for the data & AI portfolio. The metrics,
 * company details, and code are sample content — replace them with your own
 * project facts before publishing.
 *
 * Code sections are imported verbatim with Vite's `?raw` suffix so the site
 * always shows the source exactly as written.
 */

import signalExtract from './snippets/signal-extract.py.txt?raw';
import signalModel from './snippets/signal-model.sql.txt?raw';
import signalRetention from './snippets/signal-retention.py.txt?raw';
import ledgerExtract from './snippets/ledger-extract.py.txt?raw';
import ledgerValidate from './snippets/ledger-validate.py.txt?raw';
import ledgerWorkflow from './snippets/ledger-workflow.json.txt?raw';
import atlasFeatures from './snippets/atlas-features.py.txt?raw';
import atlasTrain from './snippets/atlas-train.py.txt?raw';
import atlasExplain from './snippets/atlas-explain.py.txt?raw';

export const projects = [
  {
    slug: 'signal-desk',
    title: 'Signal Desk',
    tagline: 'A retention and revenue command center for a subscription business.',
    description: 'An end-to-end analytics build: incremental ingestion, dbt models, cohort retention metrics, and a dashboard that shows where revenue is leaking.',
    status: 'Analytics platform',
    statusType: 'type',
    category: 'analytics',
    categoryLabel: 'Analytics engineering',
    role: 'Analytics Engineer',
    timeline: '6 weeks',
    tech: ['Python', 'SQL', 'dbt', 'BigQuery', 'Power BI'],
    accentClass: 'signal',
    tags: ['Data Modeling', 'Retention', 'Dashboarding'],
    metrics: [
      { value: '4.2M', label: 'events / day' },
      { value: '-38%', label: 'query cost' },
      { value: '11 min', label: 'data freshness' },
    ],
    demoUrl: null,
    githubUrl: null,
    gallery: [
      { type: 'image', url: null, label: 'Retention dashboard' },
      { type: 'image', url: null, label: 'Cohort heatmap' },
      { type: 'image', url: null, label: 'Lineage view' },
      { type: 'image', url: null, label: 'Metric definitions' },
    ],
    tabs: [
      {
        id: 'overview',
        label: 'Overview',
        sections: [
          {
            type: 'text',
            title: 'The problem',
            content: 'The billing team could see monthly revenue, but not why it moved. Subscription events lived in four places, definitions disagreed, and every retention question turned into a one-off spreadsheet. The goal was a single model layer that could answer revenue, retention, and expansion questions without another ad-hoc pull.',
          },
          {
            type: 'text',
            title: 'What I built',
            content: 'I designed an incremental ingestion job, a dbt project with staging and mart models, a metric layer for MRR, churn, and expansion, and a Power BI dashboard used in the weekly revenue review. The dashboard leads with decisions: which cohorts are slipping, which plans are expanding, and where failed payments are clustering.',
          },
          {
            type: 'list',
            title: 'Scope',
            items: [
              'Billing API extraction with a resumable watermark and retry policy.',
              'dbt models for subscription events, account dimensions, and monthly revenue.',
              'Cohort retention and lifetime value metrics with documented definitions.',
              'Power BI dashboard plus a data dictionary handed to the finance team.',
            ],
          },
          { type: 'image', title: 'Dashboard' },
        ],
      },
      {
        id: 'pipeline',
        label: 'Pipeline',
        sections: [
          {
            type: 'text',
            title: 'Incremental by default',
            content: 'The extractor keeps a watermark of the last updated timestamp and pages until the API says there is no more data. A failed run can resume from the same point, and every batch lands as its own Parquet file so replays stay isolated.',
          },
          {
            type: 'code',
            title: 'Billing extractor',
            filename: 'pipeline/extract_subscriptions.py',
            language: 'python',
            content: signalExtract,
          },
        ],
      },
      {
        id: 'modeling',
        label: 'Modeling',
        sections: [
          {
            type: 'text',
            title: 'A model that survives a handoff',
            content: 'The mart deduplicates events by ID, keeps the most recent ingestion, and calculates lifetime value with a window function. It is incremental, partitioned by event date, and re-reads a three-day buffer so late-arriving events are corrected automatically.',
          },
          {
            type: 'code',
            title: 'Subscription event mart',
            filename: 'models/marts/fct_subscription_events.sql',
            language: 'sql',
            content: signalModel,
          },
        ],
      },
      {
        id: 'retention',
        label: 'Retention',
        sections: [
          {
            type: 'text',
            title: 'Cohorts people actually use',
            content: 'Accounts are assigned to the month of their first paid event. Retention is measured at month offsets, not calendar months, so a cohort that starts mid-quarter is still comparable to one that starts in January. The output feeds both the heatmap and the weekly review.',
          },
          {
            type: 'code',
            title: 'Cohort builder',
            filename: 'metrics/retention.py',
            language: 'python',
            content: signalRetention,
          },
        ],
      },
      {
        id: 'outcomes',
        label: 'Outcomes',
        sections: [
          {
            type: 'text',
            title: 'What changed',
            content: 'The weekly revenue review moved from a spreadsheet reconstruction to a fifteen-minute readout. Query cost dropped because the dashboard reads pre-aggregated marts instead of raw events, and the finance team now owns the metric definitions rather than requesting them.',
          },
          {
            type: 'list',
            title: 'Signals of success',
            items: [
              'Data freshness settled at eleven minutes end to end.',
              'Warehouse spend on the dashboard fell by 38%.',
              'Three recurring reports were retired into one model layer.',
              'Retention definitions were signed off by finance and success.',
            ],
          },
          { type: 'image', title: 'Cohort view' },
        ],
      },
    ],
  },
  {
    slug: 'ledger-loop',
    title: 'Ledger Loop',
    tagline: 'Invoice intake that reads, checks, and routes itself.',
    description: 'An AI-assisted accounts payable workflow: documents are parsed into structured line items, validated against purchase orders, and routed to a human only when confidence or tolerances fail.',
    status: 'AI automation',
    statusType: 'type',
    category: 'automation',
    categoryLabel: 'AI automation',
    role: 'Automation Engineer',
    timeline: '8 weeks',
    tech: ['Python', 'FastAPI', 'OpenAI', 'PostgreSQL', 'n8n', 'Docker'],
    accentClass: 'ledger',
    tags: ['Document AI', 'Workflow Automation', 'Human-in-the-loop'],
    metrics: [
      { value: '94.6%', label: 'field accuracy' },
      { value: '71%', label: 'touchless invoices' },
      { value: '3.4 days', label: 'cycle time saved' },
    ],
    demoUrl: null,
    githubUrl: null,
    gallery: [
      { type: 'image', url: null, label: 'Intake queue' },
      { type: 'image', url: null, label: 'Extraction review' },
      { type: 'image', url: null, label: 'Validation trace' },
      { type: 'image', url: null, label: 'Workflow canvas' },
    ],
    tabs: [
      {
        id: 'overview',
        label: 'Overview',
        sections: [
          {
            type: 'text',
            title: 'The problem',
            content: 'Accounts payable was retyping invoices from PDFs into the ERP, then checking them against purchase orders by hand. Most invoices were clean; the team spent its time on the small set that was not. The brief was not "replace the team" — it was "let the team stop doing the boring seventy percent."',
          },
          {
            type: 'text',
            title: 'What I built',
            content: 'A document intake service that extracts structured invoice data, runs deterministic checks against purchase orders and vendor records, and routes the result. Clean invoices post automatically. Ambiguous ones land in a review queue with the exact reasons attached.',
          },
          {
            type: 'list',
            title: 'Scope',
            items: [
              'Structured extraction with a schema and confidence score.',
              'Purchase-order matching, tolerance checks, and total reconciliation.',
              'Review queue with side-by-side source and extracted fields.',
              'Audit log for every automated and human decision.',
            ],
          },
          { type: 'image', title: 'Review queue' },
        ],
      },
      {
        id: 'extraction',
        label: 'Extraction',
        sections: [
          {
            type: 'text',
            title: 'Structure first, model second',
            content: 'The model is constrained to a Pydantic schema, so a response either matches the contract or fails loudly. Every invoice carries a confidence score; anything below the floor is routed to review rather than guessed at.',
          },
          {
            type: 'code',
            title: 'Invoice extraction',
            filename: 'services/extract_invoice.py',
            language: 'python',
            content: ledgerExtract,
          },
        ],
      },
      {
        id: 'validation',
        label: 'Validation',
        sections: [
          {
            type: 'text',
            title: 'Deterministic checks, not vibes',
            content: 'Validation is plain Python: vendor match, purchase-order match, line-item price tolerance, and a total that reconciles. The model never decides whether an invoice is payable. It only turns a document into fields the rules can evaluate.',
          },
          {
            type: 'code',
            title: 'Validation rules',
            filename: 'services/validate_invoice.py',
            language: 'python',
            content: ledgerValidate,
          },
        ],
      },
      {
        id: 'orchestration',
        label: 'Orchestration',
        sections: [
          {
            type: 'text',
            title: 'One workflow, explicit branches',
            content: 'The workflow is deliberately boring. Download, extract, validate, branch, post or queue. Every failure path lands in the same review queue, and every step writes an audit record so a disputed invoice can be traced end to end.',
          },
          {
            type: 'code',
            title: 'Workflow definition',
            filename: 'workflows/ledger-loop.json',
            language: 'json',
            content: ledgerWorkflow,
          },
        ],
      },
      {
        id: 'guardrails',
        label: 'Guardrails',
        sections: [
          {
            type: 'text',
            title: 'Automation with a brake pedal',
            content: 'The system is designed to stop rather than improvise. Low confidence, missing purchase orders, price variance, and unreconciled totals all route to a human. The review queue shows the source document next to the extracted fields, so a reviewer can accept or correct in one pass.',
          },
          {
            type: 'list',
            title: 'What keeps it honest',
            items: [
              'Confidence floor plus deterministic validation before posting.',
              'Human review for every exception, with reasons attached.',
              'Full audit log of model output, rule result, and reviewer action.',
              'Weekly accuracy sample to catch drift in vendor formats.',
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'churn-atlas',
    title: 'Churn Atlas',
    tagline: 'A churn model that explains itself and points to the next action.',
    description: 'A churn scoring pipeline with a point-in-time feature builder, a calibrated classifier, SHAP explanations, and an intervention queue so success teams know who to call and why.',
    status: 'Machine learning',
    statusType: 'type',
    category: 'ml',
    categoryLabel: 'Applied ML',
    role: 'Data Scientist',
    timeline: '5 weeks',
    tech: ['Python', 'scikit-learn', 'XGBoost', 'SHAP', 'Streamlit', 'MLflow'],
    accentClass: 'atlas',
    tags: ['Classification', 'Explainability', 'Experimentation'],
    metrics: [
      { value: '0.81', label: 'ROC AUC' },
      { value: '2.3×', label: 'campaign lift' },
      { value: '18', label: 'drivers tracked' },
    ],
    demoUrl: null,
    githubUrl: null,
    gallery: [
      { type: 'image', url: null, label: 'Risk queue' },
      { type: 'image', url: null, label: 'Driver breakdown' },
      { type: 'image', url: null, label: 'Calibration curve' },
      { type: 'image', url: null, label: 'Cohort lift' },
    ],
    tabs: [
      {
        id: 'overview',
        label: 'Overview',
        sections: [
          {
            type: 'text',
            title: 'The problem',
            content: 'The success team had a churn dashboard and no idea what to do with it. Risk scores arrived without reasons, so outreach defaulted to the loudest accounts. The project needed to rank accounts, explain the ranking, and connect it to an action the team could actually take.',
          },
          {
            type: 'text',
            title: 'What I built',
            content: 'A point-in-time feature builder, a calibrated XGBoost classifier, a SHAP explanation layer, and a Streamlit queue that gives each account a risk score, its top three drivers, and a suggested play. The model is retrained on a schedule and monitored for drift.',
          },
          {
            type: 'list',
            title: 'Scope',
            items: [
              'Point-in-time features from usage, support, and billing events.',
              'Time-series cross-validation with probability calibration.',
              'Per-account explanations translated into plain-language drivers.',
              'Intervention queue with holdout measurement for campaign lift.',
            ],
          },
          { type: 'image', title: 'Risk queue' },
        ],
      },
      {
        id: 'features',
        label: 'Features',
        sections: [
          {
            type: 'text',
            title: 'No future leakage',
            content: 'Every feature is calculated as of the scoring date. Usage windows, support tickets, and failed payments are all bounded by that timestamp, which keeps offline metrics honest and makes the online job reproducible.',
          },
          {
            type: 'code',
            title: 'Feature builder',
            filename: 'features/build.py',
            language: 'python',
            content: atlasFeatures,
          },
        ],
      },
      {
        id: 'model',
        label: 'Model',
        sections: [
          {
            type: 'text',
            title: 'Calibrated, not just ranked',
            content: 'A ranking model is not enough when the output drives how many accounts the team calls. The classifier is wrapped in isotonic calibration and validated with a time-series split, so a score of 0.7 means roughly a seventy percent chance of churn in the window.',
          },
          {
            type: 'code',
            title: 'Training pipeline',
            filename: 'models/train.py',
            language: 'python',
            content: atlasTrain,
          },
        ],
      },
      {
        id: 'explainability',
        label: 'Explainability',
        sections: [
          {
            type: 'text',
            title: 'A reason the team can repeat',
            content: 'SHAP values are converted into a short driver list per account: "usage is down", "two failed payments", "an open escalation". The queue shows the drivers next to the recommended play, so the conversation starts with context instead of a score.',
          },
          {
            type: 'code',
            title: 'Driver extraction',
            filename: 'explain/drivers.py',
            language: 'python',
            content: atlasExplain,
          },
        ],
      },
      {
        id: 'measurement',
        label: 'Measurement',
        sections: [
          {
            type: 'text',
            title: 'Did the calls work?',
            content: 'The queue was rolled out to two pods with a held-out comparison group. The first six weeks showed a 2.3× lift in retained revenue per contacted account versus the existing prioritization. The model is now retrained monthly with a drift check on feature distributions.',
          },
          {
            type: 'list',
            title: 'What is monitored',
            items: [
              'ROC AUC and calibration error on the latest labelled window.',
              'Feature drift across usage, support, and billing inputs.',
              'Contact rate and retention lift by play and by pod.',
              'Explanation stability for the top accounts each week.',
            ],
          },
          { type: 'image', title: 'Campaign lift' },
        ],
      },
    ],
  },
];
