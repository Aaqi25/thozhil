import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Briefcase,
  GraduationCap,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { MODULE_ART } from '../components/illustrations/ModuleArt';

const MODULES = [
  {
    art: 'project-analysis',
    title: 'Project analysis',
    desc: 'Line-level review of sprint submissions, with a written verdict on what shipped and what did not.',
    meta: 'Sprint audit',
  },
  {
    art: 'video-interview',
    title: 'Video interviews',
    desc: 'Scheduled conversational interviews with speech, transcript and proctoring signals in one record.',
    meta: 'Voice and video',
  },
  {
    art: 'resume-screening',
    title: 'Resume screening',
    desc: 'Parsed resumes ranked against the role, with gaps named instead of hidden behind a score.',
    meta: 'Shortlisting',
  },
  {
    art: 'coding-assessment',
    title: 'Coding assessments',
    desc: 'Timed problems in a sandboxed editor. Tests run against the submission, not the candidate.',
    meta: 'Sandboxed',
  },
  {
    art: 'job-portal',
    title: 'Job portal',
    desc: 'Open roles published once, applied to once, and tracked from first review to final decision.',
    meta: 'Hiring',
  },
];

const PORTALS = [
  {
    icon: Briefcase,
    tag: 'Employer',
    title: 'Employer and recruiter',
    desc: 'Screen the pool, schedule interviews, run coding rounds and close the loop with a written record.',
    points: ['All four assessment modules', 'Proctoring and evaluation records'],
  },
  {
    icon: GraduationCap,
    tag: 'Candidate',
    title: 'Candidate and intern',
    desc: 'Attend scheduled interviews, take assessments in a clean workspace, and submit daily work logs.',
    points: ['Live interview room', 'Sandboxed coding workspace'],
  },
];

export const ThozhilLandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen flex-col font-sans text-ink relative z-10">
      <header className="glass-topbar sticky top-0 z-20">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand font-mono text-[11px] font-semibold text-white">
              TZ
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-sm font-semibold text-ink">THOZHIL</span>
              <span className="mt-1 text-[10px] text-muted">Talent platform</span>
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => navigate('/job-portal')}>
              Browse roles
            </Button>
            <Button variant="secondary" size="sm" onClick={() => navigate('/login')}>
              Sign in
            </Button>
            <Button variant="primary" size="sm" icon={ArrowRight} iconPosition="right" onClick={() => navigate('/login')}>
              Open console
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-16 md:py-20">
        <section className="max-w-3xl">
          <h1 className="font-display font-normal text-4xl leading-[1.06] tracking-[-0.01em] text-ink sm:text-5xl">
            Hiring That Reads Like an <span className="text-brand">Assessment Record</span>, Not a Pitch.
          </h1>

          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-body sm:text-base">
            Resume screening, interviews, coding rounds and project review in one place, with the
            verdict and the evidence kept together.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button size="lg" onClick={() => navigate('/login')} icon={ArrowRight} iconPosition="right">
              Open the console
            </Button>
            <Button variant="outline" size="lg" onClick={() => navigate('/job-portal')}>
              Browse open roles
            </Button>
          </div>
        </section>

        <section className="mt-16 grid gap-4 md:grid-cols-2">
          {PORTALS.map(({ icon: Icon, title, desc, points }) => (
            <button
              key={title}
              type="button"
              onClick={() => navigate('/login')}
              className="glass-card group flex flex-col rounded-panel p-6 text-left transition-colors hover:border-brand/30"
            >
              <div>
                <span className="flex h-10 w-10 items-center justify-center rounded-control border border-line bg-tint-strong text-brand">
                  <Icon className="h-5 w-5" />
                </span>
              </div>

              <h2 className="mt-4 text-lg font-semibold text-ink">{title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-body">{desc}</p>

              <ul className="mt-5 space-y-2 border-t border-line pt-4">
                {points.map((point) => (
                  <li key={point} className="flex items-center gap-2 text-xs text-body">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-brand" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-brand-link">
                Continue
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </button>
          ))}
        </section>

        <section className="mt-20">
          <div className="section-rule">
            <h2 className="text-xl font-semibold text-ink">The five modules</h2>
            <p className="mt-1 text-sm text-muted">Each one writes into the same candidate record.</p>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {MODULES.map(({ art, title, desc }) => {
              const Art = MODULE_ART[art];
              return (
                <article
                  key={title}
                  className="glass-card flex flex-col overflow-hidden rounded-card transition-colors hover:border-brand/30"
                >
                  <div className="flex items-center justify-center border-b border-line bg-tint/60 px-4 py-5">
                    {Art ? <Art className="h-20 w-full" /> : null}
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <h3 className="text-sm font-semibold text-ink">{title}</h3>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-muted">{desc}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-rail/60">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 px-6 py-6 text-xs text-muted sm:flex-row sm:items-center">
          <span>THOZHIL talent platform</span>
        </div>
      </footer>
    </div>
  );
};

export default ThozhilLandingPage;
