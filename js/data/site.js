/**
 * Site-wide contact + resume configuration.
 *
 * Anything left as `null` renders in a "pending" state instead of a dead link.
 */

export const site = {
  name: 'Karim Abouelnour',
  role: 'Data Analytics & Science',
  shortRole: 'Data Analyst',

  // Contact links from the CV.
  email: 'karim.abouelnour2006@gmail.com',
  github: 'https://github.com/marvin5567',
  linkedin: 'https://www.linkedin.com/in/karim-abouelnour',
  kaggle: null,

  // Resume PDF (copied into public/resume.pdf).
  resumeUrl: './resume.pdf',
  resumeUpdated: '2026',

  availability: [
    'Data analytics and science internships',
    'ETL, reporting, and dashboard projects',
    'Statistical analysis and data cleaning',
  ],
};
