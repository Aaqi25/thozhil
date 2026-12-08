import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, LayoutGroup } from 'framer-motion';
import { Button } from '../ui/Button';
import BrandLogo from '../BrandLogo';
import { ServicesDropdown } from '../navigation/ModelsDropdown';
import { AnimatedEmoji } from '../motion/AnimatedEmoji';

const LANDING_NAV = [
  { id: 'jobs', label: 'Job portal', to: '/job-portal', emoji: 'jobs' },
  { id: 'candidate', label: 'Candidate', to: '/candidate', emoji: 'wave' },
  { id: 'employer', label: 'Employer', to: '/recruiter', emoji: 'briefcase' },
  { id: 'analytics', label: 'Analytics', to: '/recruiter/analytics', emoji: 'target' },
];

export const LandingLayout = ({ children }) => {
  const navigate = useNavigate();
  const [hoveredNav, setHoveredNav] = useState(null);

  return (
    <div className="flex min-h-screen flex-col font-sans text-ink relative z-10">
      <LayoutGroup id="landing-topbar">
        <header
          onMouseLeave={() => setHoveredNav(null)}
          className="glass-topbar sticky top-0 z-50 flex min-h-16 flex-wrap items-center justify-between gap-2 px-4 py-2.5 sm:px-6 md:px-8"
        >
          <div className="flex items-center gap-2 sm:gap-4">
            <Link to="/" className="flex items-center gap-2.5 shrink-0">
              <BrandLogo imageClassName="h-8 w-auto max-w-[160px]" className="gap-2" />
            </Link>
            <ServicesDropdown
              compact
              navHovered={(hoveredNav || 'services') === 'services'}
              navLayoutId="landing-topbar-pill"
              onNavHover={() => setHoveredNav('services')}
            />
          </div>

          <nav className="hidden items-center gap-1 lg:flex">
            {LANDING_NAV.map((item) => {
              const activePill = hoveredNav || 'services';
              const isHovered = activePill === item.id;
              return (
                <Link
                  key={item.id}
                  to={item.to}
                  onMouseEnter={() => setHoveredNav(item.id)}
                  className="relative inline-flex items-center rounded-control px-3 py-1.5 text-sm font-medium text-body transition-colors duration-120 hover:text-ink"
                >
                  {isHovered && (
                    <motion.span
                      layoutId="landing-topbar-pill"
                      transition={{ type: 'spring', stiffness: 460, damping: 32, mass: 0.45 }}
                      className="glass-pill absolute inset-0 z-0 rounded-control pointer-events-none"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1.5">
                    <AnimatedEmoji name={item.emoji} size={15} className="text-brand" active={isHovered} />
                    <span>{item.label}</span>
                  </span>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              to="/login"
              onMouseEnter={() => setHoveredNav('signin')}
              className="hidden relative rounded-control px-2.5 py-1.5 text-sm font-medium text-body transition-colors hover:text-ink sm:inline-block"
            >
              {(hoveredNav || 'services') === 'signin' && (
                <motion.span
                  layoutId="landing-topbar-pill"
                  transition={{ type: 'spring', stiffness: 460, damping: 32, mass: 0.45 }}
                  className="glass-pill absolute inset-0 z-0 rounded-control pointer-events-none"
                />
              )}
              <span className="relative z-10">Sign in</span>
            </Link>
            <Button onClick={() => navigate('/candidate')} variant="outline" size="sm">
              Candidate
            </Button>
            <Button onClick={() => navigate('/recruiter')} variant="primary" size="sm">
              Employer
            </Button>
          </div>
        </header>
      </LayoutGroup>

      <main className="flex-grow">{children}</main>

      <footer className="glass border-t border-white/75 px-6 py-8 text-center text-xs text-muted select-none md:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 md:flex-row">
          <div className="flex flex-col items-center gap-2 sm:flex-row sm:gap-3">
            <BrandLogo imageClassName="h-7 w-auto max-w-[160px]" caption="Jobs, recruitment and assessment" className="gap-3" />
            <span className="hidden text-line sm:inline">|</span>
            <span>One platform for opportunity and assessment</span>
          </div>
          <div className="flex gap-5 font-medium">
            <Link to="/job-portal" className="text-body transition-colors hover:text-brand-deep">Job portal</Link>
            <Link to="/candidate" className="text-body transition-colors hover:text-brand-deep">Candidate hub</Link>
            <Link to="/recruiter" className="text-body transition-colors hover:text-brand-deep">Employer hub</Link>
            <Link to="/login" className="text-body transition-colors hover:text-brand-deep">Sign in</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingLayout;
