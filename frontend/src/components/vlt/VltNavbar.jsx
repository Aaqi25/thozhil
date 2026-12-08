import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence, LayoutGroup, useReducedMotion } from 'framer-motion';
import { Menu, X, ArrowRight } from 'lucide-react';
import { VltButton } from './VltButton';
import BrandLogo from '../BrandLogo';
import { ServicesDropdown } from '../navigation/ModelsDropdown';
import { THOZHIL_SERVICES } from '../../config/models';
import { AnimatedEmoji } from '../motion/AnimatedEmoji';

const SCROLL_AT = 14;

const NAV_LINKS = [
  { id: 'jobs', label: 'Job portal', to: '/job-portal', emoji: 'jobs', type: 'route' },
  { id: 'sandbox', label: 'Sandbox', to: '/candidate/practice', emoji: 'sandbox', type: 'route', hideCompact: true },
];

export const VltNavbar = () => {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hoveredNav, setHoveredNav] = useState(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > SCROLL_AT);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const activePill = hoveredNav || 'services';

  return (
    <motion.header
      initial={reducedMotion ? false : { y: -12, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-200 ${
        scrolled ? 'px-3 sm:px-6 pt-2.5' : 'px-0 pt-0'
      }`}
    >
      <LayoutGroup id="vlt-topbar-group">
        <div
          onMouseLeave={() => setHoveredNav(null)}
          className={`glass-topbar mx-auto flex items-center justify-between gap-2 px-4 sm:px-6 md:px-8 transition-all duration-200 ${
            scrolled
              ? 'max-w-[1540px] h-[60px] rounded-2xl border border-white/85 shadow-float'
              : 'max-w-full h-[var(--nav-h,72px)] rounded-none border-b border-white/80'
          }`}
        >
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <Link to="/" className="flex items-center gap-2.5 shrink-0" aria-label="THOZHIL home">
              <BrandLogo imageClassName="h-7 sm:h-8 w-auto max-w-[140px] sm:max-w-[170px]" className="gap-2" />
            </Link>

            <ServicesDropdown
              compact
              navHovered={activePill === 'services'}
              navLayoutId="vlt-navbar-hover-pill"
              onNavHover={() => setHoveredNav('services')}
            />

            <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
              {NAV_LINKS.map((item) => {
                const isHovered = activePill === item.id;
                const inner = (
                  <>
                    {isHovered && (
                      <motion.span
                        layoutId="vlt-navbar-hover-pill"
                        transition={{ type: 'spring', stiffness: 460, damping: 32, mass: 0.45 }}
                        className="glass-pill absolute inset-0 z-0 rounded-control pointer-events-none"
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-1.5">
                      <AnimatedEmoji
                        name={item.emoji}
                        size={15}
                        className="text-brand"
                        active={isHovered}
                      />
                      <span>{item.label}</span>
                    </span>
                  </>
                );

                const sharedClass = `${
                  item.hideCompact ? 'hidden lg:inline-flex' : 'inline-flex'
                } relative items-center rounded-control px-3 py-1.5 text-xs lg:text-sm font-medium ${
                  isHovered ? 'text-brand-deep' : 'text-body'
                } transition-colors duration-120 hover:text-ink whitespace-nowrap`;

                if (item.type === 'anchor') {
                  return (
                    <a
                      key={item.id}
                      href={item.to}
                      onMouseEnter={() => setHoveredNav(item.id)}
                      className={sharedClass}
                    >
                      {inner}
                    </a>
                  );
                }
                return (
                  <Link
                    key={item.id}
                    to={item.to}
                    onMouseEnter={() => setHoveredNav(item.id)}
                    className={sharedClass}
                  >
                    {inner}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <Link
              to="/login"
              state={{ defaultTab: 'candidate' }}
              onMouseEnter={() => setHoveredNav('candidate')}
              className={`hidden sm:inline-flex relative items-center rounded-control px-3 py-1.5 text-xs lg:text-sm font-medium ${
                activePill === 'candidate' ? 'text-brand-deep' : 'text-body'
              } transition-colors duration-120 hover:text-ink whitespace-nowrap`}
            >
              {activePill === 'candidate' && (
                <motion.span
                  layoutId="vlt-navbar-hover-pill"
                  transition={{ type: 'spring', stiffness: 460, damping: 32, mass: 0.45 }}
                  className="glass-pill absolute inset-0 z-0 rounded-control pointer-events-none"
                />
              )}
              <span className="relative z-10 inline-flex items-center gap-1.5">
                <AnimatedEmoji name="wave" size={15} className="text-brand" active={activePill === 'candidate'} />
                <span>Candidate</span>
              </span>
            </Link>

            <VltButton
              to="/login"
              state={{ defaultTab: 'admin' }}
              variant="solid"
              size="sm"
              className="hidden sm:inline-flex"
            >
              <AnimatedEmoji name="rocket" size={14} className="text-white" />
              <span>Employer</span>
            </VltButton>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="glass-pill rounded-control p-2 text-ink transition-colors hover:bg-white/80 md:hidden"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </LayoutGroup>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="glass-overlay fixed inset-x-3 top-[78px] flex max-h-[calc(100vh-92px)] flex-col justify-between overflow-y-auto rounded-panel p-5 md:hidden"
            data-lenis-prevent
          >
            <div className="space-y-4">
              <div>
                <p className="text-xs font-semibold text-muted mb-2">Our Services</p>
                <div className="grid grid-cols-1 gap-1.5">
                  {THOZHIL_SERVICES.map((service) => (
                    <Link
                      key={service.id}
                      to={service.to}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-between rounded-card border border-white/75 bg-white/60 px-3 py-2.5 text-sm font-medium text-ink hover:bg-white/85"
                    >
                      <span className="flex items-center gap-2.5">
                        <AnimatedEmoji name={service.emojiName} size={18} className="text-brand" />
                        <span>{service.name}</span>
                      </span>
                      <ArrowRight className="h-4 w-4 text-brand" />
                    </Link>
                  ))}
                </div>
              </div>

              <div className="flex flex-col border-t border-white/60 pt-2">
                <Link
                  to="/job-portal"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 py-2.5 text-sm font-medium text-ink"
                >
                  <AnimatedEmoji name="jobs" size={16} className="text-brand" />
                  <span>Job portal</span>
                </Link>
                <Link
                  to="/candidate/practice"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 py-2.5 text-sm font-medium text-ink"
                >
                  <AnimatedEmoji name="sandbox" size={16} className="text-brand" />
                  <span>Sandbox</span>
                </Link>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 pt-4 border-t border-white/60 mt-4">
              <VltButton to="/login" state={{ defaultTab: 'admin' }} variant="solid" className="w-full justify-center">
                Employer sign in
              </VltButton>
              <VltButton to="/login" state={{ defaultTab: 'candidate' }} variant="outline" className="w-full justify-center">
                Candidate sign in
              </VltButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
};

export default VltNavbar;
