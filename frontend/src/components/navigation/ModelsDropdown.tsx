import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ChevronDown, ArrowUpRight } from 'lucide-react';
import { THOZHIL_SERVICES } from '../../config/models';
import { Icon3D } from '../motion/Interactive3D';
import { AnimatedEmoji } from '../motion/AnimatedEmoji';

interface ServicesDropdownProps {
  compact?: boolean;
  align?: 'left' | 'right';
  navHovered?: boolean;
  navLayoutId?: string;
  onNavHover?: () => void;
}

export const ServicesDropdown: React.FC<ServicesDropdownProps> = ({
  compact = false,
  align = 'left',
  navHovered = false,
  navLayoutId,
  onNavHover,
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const location = useLocation();
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  const handleMouseEnter = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    onNavHover?.();
    setOpen(true);
  };

  const handleMouseLeave = () => {
    closeTimerRef.current = setTimeout(() => setOpen(false), 140);
  };

  return (
    <div
      ref={containerRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="relative"
    >
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        className={`relative inline-flex items-center gap-2 rounded-control border transition-colors duration-150 cursor-pointer ${
          open || navHovered
            ? 'border-transparent text-brand-deep'
            : 'border-white/70 bg-white/35 text-brand-deep hover:border-white'
        } ${compact ? 'h-8 px-3 text-xs font-semibold' : 'h-9 px-3.5 text-sm font-semibold'}`}
      >
        {navLayoutId && navHovered && (
          <motion.span
            layoutId={navLayoutId}
            transition={{ type: 'spring', stiffness: 460, damping: 32, mass: 0.45 }}
            className="glass-pill absolute inset-0 z-0 rounded-control pointer-events-none"
          />
        )}
        <span className="relative z-10 inline-flex items-center gap-1.5">
          <AnimatedEmoji name="sparkles" size={15} className="text-brand" active={open || navHovered} />
          <span>{compact ? 'Services' : 'Our Services'}</span>
          <ChevronDown
            className={`h-3.5 w-3.5 text-brand transition-transform duration-150 ${
              open ? 'rotate-180' : ''
            }`}
          />
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.97 }}
            animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 480, damping: 30 }}
            style={{ transformOrigin: 'top center' }}
            className={`glass-overlay absolute top-full mt-2.5 w-[310px] sm:w-[410px] rounded-panel p-2 z-50 ${
              align === 'right' ? 'right-0' : 'left-0'
            }`}
          >
            <div className="px-3 py-2 border-b border-white/60 mb-1">
              <span className="text-xs font-semibold text-ink">Our Services</span>
            </div>

            <div className="space-y-1">
              {THOZHIL_SERVICES.map((service) => {
                const isActive = location.pathname.startsWith(service.to);
                return (
                  <Link
                    key={service.id}
                    to={service.to}
                    role="menuitem"
                    onClick={() => setOpen(false)}
                    className={`group flex items-center justify-between gap-3 rounded-card p-2.5 transition-colors duration-120 ${
                      isActive
                        ? 'bg-white/80 border border-white shadow-xs'
                        : 'hover:bg-white/65 border border-transparent hover:border-white/80'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Icon3D
                        depth={12}
                        className="h-9 w-9 shrink-0 rounded-control bg-white/75 border border-white text-brand shadow-xs transition-transform group-hover:scale-105"
                      >
                        <AnimatedEmoji name={service.emojiName} size={18} />
                      </Icon3D>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-ink truncate group-hover:text-brand-deep">
                          {service.name}
                        </p>
                        <p className="text-[11px] text-muted truncate">
                          {service.summary}
                        </p>
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-muted group-hover:text-brand transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </Link>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const ModelsDropdown = ServicesDropdown;

export default ServicesDropdown;
