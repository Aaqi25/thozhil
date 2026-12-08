import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, LayoutGroup } from 'framer-motion';
import BrandLogo from '../components/BrandLogo';
import { ServicesDropdown } from '../components/navigation/ModelsDropdown';
import { AnimatedEmoji } from '../components/motion/AnimatedEmoji';
import { AuthFormCard } from '../components/auth/AuthFormCard';

export const Login = () => {
  const [hoveredNav, setHoveredNav] = useState(null);

  return (
    <div className="min-h-screen text-ink flex flex-col justify-between font-sans relative z-10 overflow-x-hidden">
      {/* Glass Topbar */}
      <LayoutGroup id="login-topbar">
        <header
          onMouseLeave={() => setHoveredNav(null)}
          className="glass-topbar sticky top-0 z-20 flex min-h-[72px] items-center justify-between gap-3 px-4 sm:px-8 md:px-12"
        >
          <div className="flex items-center gap-3 min-w-0">
            <Link to="/" className="flex items-center gap-3 shrink-0">
              <BrandLogo imageClassName="h-7 sm:h-8 w-auto max-w-[160px]" className="gap-2" />
            </Link>
            <ServicesDropdown
              compact
              navHovered={(hoveredNav || 'services') === 'services'}
              navLayoutId="login-topbar-pill"
              onNavHover={() => setHoveredNav('services')}
            />
          </div>

          <nav aria-label="Account navigation" className="flex items-center gap-2 text-xs font-semibold">
            <Link
              to="/job-portal"
              onMouseEnter={() => setHoveredNav('jobs')}
              className="relative inline-flex items-center rounded-control px-3 py-1.5 text-body hover:text-ink transition-colors"
            >
              {(hoveredNav || 'services') === 'jobs' && (
                <motion.span
                  layoutId="login-topbar-pill"
                  transition={{ type: 'spring', stiffness: 460, damping: 32, mass: 0.45 }}
                  className="glass-pill absolute inset-0 z-0 rounded-control pointer-events-none"
                />
              )}
              <span className="relative z-10 inline-flex items-center gap-1.5">
                <AnimatedEmoji name="jobs" size={14} className="text-brand" active={hoveredNav === 'jobs'} />
                <span>Browse roles</span>
              </span>
            </Link>
            <Link
              to="/"
              onMouseEnter={() => setHoveredNav('home')}
              className="relative inline-flex items-center rounded-control px-3 py-1.5 text-body hover:text-ink transition-colors"
            >
              {(hoveredNav || 'services') === 'home' && (
                <motion.span
                  layoutId="login-topbar-pill"
                  transition={{ type: 'spring', stiffness: 460, damping: 32, mass: 0.45 }}
                  className="glass-pill absolute inset-0 z-0 rounded-control pointer-events-none"
                />
              )}
              <span className="relative z-10">Home</span>
            </Link>
          </nav>
        </header>
      </LayoutGroup>

      {/* Main Form Centerpiece */}
      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-12 sm:px-6">
        <AuthFormCard layoutIdPrefix="login-page" />
      </main>

      <footer className="glass relative z-10 border-t border-white/75 py-5 text-center text-xs text-muted">
        &copy; {new Date().getFullYear()} THOZHIL Ecosystem · Jobs, recruitment and assessment.
      </footer>
    </div>
  );
};

export default Login;
