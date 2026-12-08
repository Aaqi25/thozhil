import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { VltNavbar, VltFooter } from '../components/vlt';
import { MODULE_ART } from '../components/illustrations/ModuleArt';
import {
  Interactive3DSurface,
  Icon3D,
  Button3D,
} from '../components/motion/Interactive3D';
import { AnimatedEmoji } from '../components/motion/AnimatedEmoji';
import {
  GlassSelect,
  INDIA_JOB_LOCATIONS,
  EXPERIENCE_OPTIONS,
} from '../components/ui/GlassSelect';
import { WelcomeLoginModal } from '../components/auth/WelcomeLoginModal';
import { useAuth } from '../context/AuthContext';
import { THOZHIL_SERVICES } from '../config/models';

// Resets on full page load / browser reload so the prompt shows once per load.
let hasShownWelcomeLogin = false;

const FEATURED_JOBS = [
  {
    id: 'zoho-fs-01',
    company: 'Zoho Corporation',
    role: 'Senior Full Stack Engineer',
    location: 'Chennai, India',
    type: 'Full-time',
    experience: '3 - 6 years',
    salary: '₹18 - 28 LPA',
    department: 'Core SaaS',
  },
  {
    id: 'freshworks-ai-02',
    company: 'Freshworks',
    role: 'AI / ML Platform Engineer',
    location: 'Chennai / Bengaluru',
    type: 'Full-time',
    experience: '2 - 5 years',
    salary: '₹22 - 35 LPA',
    department: 'AI Platform',
  },
  {
    id: 'juspay-sys-03',
    company: 'Juspay',
    role: 'Systems Architect',
    location: 'Bengaluru, India',
    type: 'Full-time',
    experience: '4 - 8 years',
    salary: '₹28 - 45 LPA',
    department: 'Payments',
  },
  {
    id: 'swiggy-fe-04',
    company: 'Swiggy',
    role: 'Frontend Infrastructure Engineer',
    location: 'Bengaluru / Remote',
    type: 'Full-time',
    experience: '3 - 6 years',
    salary: '₹20 - 32 LPA',
    department: 'Consumer Apps',
  },
  {
    id: 'razorpay-sec-05',
    company: 'Razorpay',
    role: 'Cloud Security Engineer',
    location: 'Bengaluru, India',
    type: 'Full-time',
    experience: '3 - 7 years',
    salary: '₹25 - 38 LPA',
    department: 'Security',
  },
  {
    id: 'cred-data-06',
    company: 'Cred',
    role: 'Data Platform Engineer',
    location: 'Bengaluru, India',
    type: 'Full-time',
    experience: '2 - 5 years',
    salary: '₹24 - 36 LPA',
    department: 'Data Systems',
  },
];

const AUDIENCES = [
  {
    emoji: 'target',
    title: 'For Candidates',
    copy: 'Complete verified evaluations once and share results across openings.',
    to: '/job-portal',
    action: 'Browse openings',
  },
  {
    emoji: 'briefcase',
    title: 'For Recruiters',
    copy: 'Screen resumes, run interviews, and rank applicants with code evidence.',
    to: '/login',
    state: { defaultTab: 'admin' },
    action: 'Open recruiter portal',
  },
  {
    emoji: 'shield',
    title: 'For Authorities',
    copy: 'Inspect sprint logs, read automated code reviews, and record decisions.',
    to: '/login',
    state: { defaultTab: 'admin' },
    action: 'Open authority room',
  },
];

export default function UnifiedLandingPage() {
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const { isAuthenticated } = useAuth();
  const [intent, setIntent] = useState('candidate'); // 'candidate' | 'employer'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedExperience, setSelectedExperience] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');
  const [loginModalOpen, setLoginModalOpen] = useState(false);

  useEffect(() => {
    if (!hasShownWelcomeLogin && !isAuthenticated) {
      hasShownWelcomeLogin = true;
      const timer = setTimeout(() => setLoginModalOpen(true), 220);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [isAuthenticated]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (intent === 'employer') {
      navigate('/login', { state: { defaultTab: 'admin' } });
      return;
    }
    const params = new URLSearchParams();
    if (searchQuery) params.append('q', searchQuery);
    if (selectedLocation) params.append('location', selectedLocation);
    if (selectedExperience) params.append('experience', selectedExperience);
    navigate(`/job-portal?${params.toString()}`);
  };

  return (
    <div className="min-h-screen text-body font-sans relative z-10 overflow-x-clip">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[9999] focus:px-4 focus:py-2 focus:bg-brand focus:text-white focus:text-sm focus:font-semibold focus:rounded-control"
      >
        Skip to content
      </a>

      <VltNavbar />

      <WelcomeLoginModal
        open={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
      />

      <main id="main" tabIndex="-1" className="relative z-10 outline-none">
        {/* Hero Search + Open Roles First */}
        <section className="relative max-w-[1600px] mx-auto px-4 sm:px-6 md:px-8 pt-[calc(var(--nav-h,72px)+26px)] pb-12 md:pb-16">
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-4xl"
          >
            <h1 className="title-hero">
              Find Roles That Match
              <br />
              <span className="text-brand">Your Actual Skills</span>
            </h1>
            <p className="mt-3 text-sm sm:text-base text-body max-w-xl">
              Screening, live interviews, coding rounds, and open roles in one glass workspace.
            </p>

            {/* Animated iOS Glass Role Toggle */}
            <div className="mt-5 inline-flex flex-wrap items-center gap-1.5 rounded-panel glass-pill p-1.5">
              {[
                { id: 'candidate', label: "I'm looking for work", emoji: 'wave' },
                { id: 'employer', label: "I'm hiring talent", emoji: 'briefcase' },
              ].map((tab) => {
                const active = intent === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setIntent(tab.id)}
                    className={`relative inline-flex items-center rounded-control px-3.5 py-2 text-xs font-semibold transition-colors duration-150 cursor-pointer ${
                      active ? 'text-brand-deep' : 'text-body hover:text-ink'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="hero-intent-pill"
                        transition={{ type: 'spring', stiffness: 480, damping: 32, mass: 0.45 }}
                        className="glass-pill absolute inset-0 z-0 rounded-control pointer-events-none"
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-2">
                      <AnimatedEmoji
                        name={tab.emoji}
                        size={15}
                        className={active ? 'text-brand' : 'text-muted'}
                        active={active}
                      />
                      <span>{tab.label}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            {/* iOS Glass Search Bar with Custom Glass Experience & Indian Locations Dropdowns */}
            <form
              onSubmit={handleSearchSubmit}
              className="glass-card relative z-20 mt-3.5 max-w-4xl rounded-panel p-1.5 flex flex-col md:flex-row md:items-center gap-1.5"
            >
              <label className="flex-1 relative flex items-center">
                <span className="sr-only">Role or skill</span>
                <span className="absolute left-3 text-brand">
                  <AnimatedEmoji name="search" size={16} />
                </span>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Role, skill or company"
                  className="w-full h-10 pl-9 pr-3 text-sm bg-transparent rounded-control text-ink placeholder:text-muted focus-visible:outline-none"
                />
              </label>

              <span className="hidden md:block w-px h-7 bg-white/75" aria-hidden="true" />

              <GlassSelect
                value={selectedExperience}
                onChange={setSelectedExperience}
                options={EXPERIENCE_OPTIONS}
                placeholder="Experience"
                iconName="briefcase"
                ariaLabel="Filter by experience"
                className="md:w-44"
              />

              <span className="hidden md:block w-px h-7 bg-white/75" aria-hidden="true" />

              <GlassSelect
                value={selectedLocation}
                onChange={setSelectedLocation}
                options={INDIA_JOB_LOCATIONS}
                placeholder="Location (India)"
                iconName="map"
                ariaLabel="Filter by job location in India"
                searchable
                className="md:w-52"
                menuClassName="md:right-0 md:left-auto w-64"
              />

              <Button3D
                type="submit"
                className="h-10 px-4 inline-flex items-center justify-center gap-2 rounded-control bg-brand text-white text-sm font-semibold hover:bg-brand-deep transition-colors shrink-0 cursor-pointer shadow-xs"
              >
                <AnimatedEmoji name="rocket" size={15} className="text-white" />
                <span>{intent === 'employer' ? 'Open Portal' : 'Search'}</span>
                <AnimatedEmoji name="arrow" size={15} className="text-white" />
              </Button3D>
            </form>
          </motion.div>

          {/* 1. Open Roles — First Section Immediately Below Hero Search */}
          <div id="open-roles" className="mt-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 pb-3 border-b border-white/65">
              <div>
                <h2 className="title-section flex items-center gap-3">
                  <span className="section-rule !h-7" aria-hidden="true" />
                  <span>Open Roles</span>
                </h2>
                <p className="mt-1 pl-4 text-xs sm:text-sm text-muted">
                  Active engineering openings across Bengaluru, Chennai, and remote teams.
                </p>
              </div>
              <Link
                to="/job-portal"
                className="glass-pill group inline-flex items-center gap-1.5 rounded-control px-3.5 py-2 text-xs sm:text-sm font-semibold text-brand-deep hover:bg-white/90 transition-colors shrink-0"
              >
                <AnimatedEmoji name="jobs" size={15} className="text-brand" />
                <span>View all openings</span>
                <AnimatedEmoji name="arrow" size={15} className="text-brand transition-transform duration-150 group-hover:translate-x-0.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {FEATURED_JOBS.map((job) => (
                <Interactive3DSurface key={job.id} tiltStrength={5} liftZ={6} className="h-full rounded-card">
                  <article className="glass-card rounded-card p-5 h-full flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-control bg-white/80 border border-white flex items-center justify-center text-sm font-semibold text-brand-deep shadow-xs">
                            {job.company.substring(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-ink">{job.company}</p>
                            <p className="text-xs text-muted">{job.department}</p>
                          </div>
                        </div>
                        <span className="text-xs font-medium text-muted">{job.type}</span>
                      </div>

                      <h3 className="text-base font-semibold text-ink mb-2">
                        {job.role}
                      </h3>

                      <dl className="space-y-1 text-xs text-body mb-4">
                        <div className="flex items-center gap-2">
                          <AnimatedEmoji name="map" size={14} className="text-brand" />
                          <span>{job.location}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <AnimatedEmoji name="briefcase" size={14} className="text-brand" />
                          <span>
                            {job.experience} · <strong className="font-medium text-ink">{job.salary}</strong>
                          </span>
                        </div>
                      </dl>
                    </div>

                    <div className="pt-3 border-t border-white/60 flex justify-end">
                      <Button3D
                        type="button"
                        onClick={() => navigate(`/job-portal?role=${encodeURIComponent(job.role)}`)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-control bg-brand text-white text-xs font-semibold hover:bg-brand-deep transition-colors cursor-pointer"
                      >
                        <span>Apply</span>
                        <AnimatedEmoji name="arrow" size={14} className="text-white" />
                      </Button3D>
                    </div>
                  </article>
                </Interactive3DSurface>
              ))}
            </div>
          </div>
        </section>

        {/* 2. Our Services */}
        <section id="services" className="py-12 md:py-16 px-4 sm:px-6 md:px-8 border-y border-white/65 bg-white/25">
          <div className="max-w-[1600px] mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6 pb-3 border-b border-white/65">
              <div>
                <h2 className="title-section flex items-center gap-3">
                  <span className="section-rule !h-7" aria-hidden="true" />
                  <span>Our Services</span>
                </h2>
                <p className="mt-1 pl-4 text-xs sm:text-sm text-muted">
                  Five evaluation and hiring tools connected to one candidate record.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {THOZHIL_SERVICES.map((service) => {
                const Art = MODULE_ART[service.artKey];
                return (
                  <Interactive3DSurface
                    key={service.id}
                    tiltStrength={6}
                    liftZ={8}
                    className="h-full rounded-panel"
                  >
                    <Link
                      to={service.to}
                      className="glass-card group h-full rounded-panel p-4 flex flex-col justify-between"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="h-7 w-7 shrink-0 rounded-lg bg-white/80 border border-white flex items-center justify-center text-brand shadow-xs">
                            <AnimatedEmoji name={service.emojiName} size={15} />
                          </span>
                          <h3 className="text-sm font-semibold text-ink truncate group-hover:text-brand-deep transition-colors">
                            {service.name}
                          </h3>
                        </div>
                        <AnimatedEmoji
                          name="arrow"
                          size={15}
                          className="text-brand transition-transform duration-150 group-hover:translate-x-1"
                        />
                      </div>

                      <div className="my-3 flex h-24 items-center justify-center rounded-card bg-white/50 border border-white/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] overflow-hidden">
                        {Art ? (
                          <Art className="h-24 w-24 transition-transform duration-200 group-hover:scale-105" />
                        ) : null}
                      </div>

                      <p className="text-xs text-body leading-snug">{service.summary}</p>
                    </Link>
                  </Interactive3DSurface>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3. Workspaces */}
        <section className="py-12 md:py-16 px-4 sm:px-6 md:px-8">
          <div className="max-w-[1600px] mx-auto">
            <div className="mb-8 pb-3 border-b border-white/65">
              <h2 className="title-section flex items-center gap-3">
                <span className="section-rule !h-7" aria-hidden="true" />
                <span>Workspaces</span>
              </h2>
              <p className="mt-1 pl-4 text-xs sm:text-sm text-muted">
                Role-tailored entry points for applicants, recruiters, and authority reviewers.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {AUDIENCES.map((audience) => (
                <Interactive3DSurface key={audience.title} tiltStrength={5} liftZ={6} className="h-full rounded-card">
                  <div className="glass-card rounded-card p-6 h-full flex flex-col justify-between">
                    <div>
                      <Icon3D
                        depth={14}
                        className="w-11 h-11 rounded-control bg-white/80 mb-4 border border-white text-brand shadow-xs"
                      >
                        <AnimatedEmoji name={audience.emoji} size={20} />
                      </Icon3D>
                      <h3 className="text-base font-semibold text-ink mb-2">
                        {audience.title}
                      </h3>
                      <p className="text-sm text-body leading-relaxed mb-5">
                        {audience.copy}
                      </p>
                    </div>
                    <Link
                      to={audience.to}
                      state={audience.state}
                      className="group inline-flex items-center gap-2 text-sm font-semibold text-brand-link hover:text-brand-deep transition-colors"
                    >
                      <span>{audience.action}</span>
                      <AnimatedEmoji name="arrow" size={15} className="text-brand" />
                    </Link>
                  </div>
                </Interactive3DSurface>
              ))}
            </div>
          </div>
        </section>

        {/* Final Call to Action */}
        <section className="py-12 md:py-16 px-4 sm:px-6 md:px-8">
          <div className="max-w-[1600px] mx-auto">
            <Interactive3DSurface tiltStrength={3} liftZ={4} className="rounded-panel">
              <div className="glass-overlay rounded-panel p-6 sm:p-8 md:p-10">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="max-w-xl flex items-center gap-3.5">
                    <span className="h-11 w-11 shrink-0 rounded-control bg-white/80 border border-white flex items-center justify-center text-brand shadow-xs">
                      <AnimatedEmoji name="sparkles" size={20} />
                    </span>
                    <h2 className="title-section !text-2xl md:!text-3xl">
                      Start With One Candidate or One Role
                    </h2>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <Button3D
                      type="button"
                      onClick={() => navigate('/job-portal')}
                      className="inline-flex items-center gap-2 h-11 px-5 rounded-control bg-brand text-white text-sm font-semibold hover:bg-brand-deep transition-colors cursor-pointer shadow-xs"
                    >
                      <span>Browse openings</span>
                      <AnimatedEmoji name="arrow" size={16} className="text-white" />
                    </Button3D>
                    <Button3D
                      type="button"
                      onClick={() => setLoginModalOpen(true)}
                      className="glass-pill inline-flex items-center gap-2 h-11 px-5 rounded-control text-ink text-sm font-semibold hover:bg-white/90 transition-colors cursor-pointer"
                    >
                      <span>Sign in</span>
                    </Button3D>
                  </div>
                </div>
              </div>
            </Interactive3DSurface>
          </div>
        </section>
      </main>

      <VltFooter />
    </div>
  );
}
