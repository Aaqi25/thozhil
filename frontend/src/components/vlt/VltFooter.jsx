import React from 'react';
import { Link } from 'react-router-dom';
import BrandLogo from '../BrandLogo';

const COLUMNS = [
  {
    title: 'Modules',
    links: [
      { label: 'Job portal', to: '/job-portal' },
      { label: 'Resume screening', to: '/recruiter/resume-screener' },
      { label: 'Project analysis', to: '/recruiter/intern-logs' },
      { label: 'Video interview', to: '/recruiter/interviews' },
      { label: 'Coding assessment', to: '/recruiter/coding-assessments' },
    ],
  },
  {
    title: 'Candidates',
    links: [
      { label: 'Open roles', to: '/job-portal' },
      { label: 'Practice room', to: '/candidate/practice' },
      { label: 'Code workspace', to: '/candidate/coding-workspace' },
      { label: 'Sprint logs', to: '/intern' },
      { label: 'Candidate sign in', to: '/login', state: { defaultTab: 'candidate' } },
    ],
  },
  {
    title: 'Recruiters',
    links: [
      { label: 'Command center', to: '/recruiter' },
      { label: 'Applicant pipeline', to: '/recruiter/candidates' },
      { label: 'Governance', to: '/authority' },
      { label: 'Scorecards', to: '/recruiter/analytics' },
      { label: 'Employer sign in', to: '/login', state: { defaultTab: 'admin' } },
    ],
  },
];

export const VltFooter = () => {
  return (
    <footer className="glass relative z-10 border-t border-white/75 pt-16 pb-10">
      <div className="mx-auto max-w-[1600px] px-6 md:px-8">
        <div className="grid grid-cols-1 gap-10 pb-12 md:grid-cols-2 lg:grid-cols-5 lg:gap-8">
          <div className="lg:col-span-2 lg:pr-8">
            <Link to="/" className="mb-4 inline-flex items-center">
              <BrandLogo imageClassName="h-8 w-auto max-w-[180px]" caption="Talent platform" className="gap-3" />
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-body">
              THOZHIL scores resumes, interviews, code and project work, then hands
              employers one ranked decision with the evidence attached.
            </p>
          </div>

          {COLUMNS.map((column) => (
            <div key={column.title}>
              <h3 className="mb-4 text-xs font-semibold text-muted">{column.title}</h3>
              <ul className="space-y-2.5 text-sm">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      state={link.state}
                      className="text-body transition-colors hover:text-brand-deep"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="overflow-hidden border-t border-line py-10 select-none" aria-hidden="true">
          <svg viewBox="0 0 1400 220" className="h-auto w-full" xmlns="http://www.w3.org/2000/svg">
            <text
              x="50%"
              y="58%"
              textAnchor="middle"
              dominantBaseline="middle"
              fill="var(--tint-deep)"
              style={{ fontSize: 'clamp(90px, 17vw, 220px)', letterSpacing: '-0.05em', fontWeight: 600 }}
            >
              THOZHIL
            </text>
          </svg>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 pt-8 text-xs text-muted sm:flex-row">
          <p>© {new Date().getFullYear()} THOZHIL. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default VltFooter;
