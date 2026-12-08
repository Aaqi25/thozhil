import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ChevronDown, Check } from 'lucide-react';
import { AnimatedEmoji, type AnimatedEmojiName } from '../motion/AnimatedEmoji';

export interface GlassSelectOption {
  value: string;
  label: string;
  meta?: string;
}

interface GlassSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: GlassSelectOption[];
  placeholder: string;
  iconName: AnimatedEmojiName;
  ariaLabel: string;
  searchable?: boolean;
  className?: string;
  menuClassName?: string;
}

export const INDIA_JOB_LOCATIONS: GlassSelectOption[] = [
  { value: '', label: 'All India' },
  { value: 'Bengaluru', label: 'Bengaluru', meta: 'Karnataka' },
  { value: 'Chennai', label: 'Chennai', meta: 'Tamil Nadu' },
  { value: 'Hyderabad', label: 'Hyderabad', meta: 'Telangana' },
  { value: 'Mumbai', label: 'Mumbai', meta: 'Maharashtra' },
  { value: 'Pune', label: 'Pune', meta: 'Maharashtra' },
  { value: 'Delhi NCR', label: 'Delhi NCR', meta: 'NCR' },
  { value: 'Gurugram', label: 'Gurugram', meta: 'Haryana' },
  { value: 'Noida', label: 'Noida', meta: 'Uttar Pradesh' },
  { value: 'Kolkata', label: 'Kolkata', meta: 'West Bengal' },
  { value: 'Ahmedabad', label: 'Ahmedabad', meta: 'Gujarat' },
  { value: 'Kochi', label: 'Kochi', meta: 'Kerala' },
  { value: 'Coimbatore', label: 'Coimbatore', meta: 'Tamil Nadu' },
  { value: 'Jaipur', label: 'Jaipur', meta: 'Rajasthan' },
  { value: 'Chandigarh', label: 'Chandigarh', meta: 'Punjab' },
  { value: 'Remote (India)', label: 'Remote (India)', meta: 'Work from home' },
];

export const EXPERIENCE_OPTIONS: GlassSelectOption[] = [
  { value: '', label: 'Any experience' },
  { value: 'fresher', label: 'Fresher', meta: '0 - 1 yr' },
  { value: '1-3', label: '1 - 3 years', meta: 'Junior' },
  { value: '3-5', label: '3 - 5 years', meta: 'Mid-level' },
  { value: '5+', label: '5+ years', meta: 'Senior' },
];

/**
 * Custom iOS Liquid Glass dropdown replacing flat native <select> popups.
 */
export const GlassSelect: React.FC<GlassSelectProps> = ({
  value,
  onChange,
  options,
  placeholder,
  iconName,
  ariaLabel,
  searchable = false,
  className = '',
  menuClassName = '',
}) => {
  const [open, setOpen] = useState(false);
  const [filterText, setFilterText] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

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
    };
  }, []);

  const selectedOption = options.find((opt) => opt.value === value);
  const visibleOptions = filterText.trim()
    ? options.filter(
        (opt) =>
          opt.label.toLowerCase().includes(filterText.toLowerCase()) ||
          (opt.meta && opt.meta.toLowerCase().includes(filterText.toLowerCase())),
      )
    : options;

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => {
          setFilterText('');
          setOpen((prev) => !prev);
        }}
        className={`flex h-10 w-full items-center justify-between gap-2 rounded-control px-3 text-sm transition-colors cursor-pointer ${
          open ? 'bg-white/75 text-ink' : 'hover:bg-white/50 text-body'
        }`}
      >
        <span className="flex items-center gap-2 min-w-0">
          <AnimatedEmoji name={iconName} size={15} className="text-brand shrink-0" active={open} />
          <span className={`truncate ${selectedOption && selectedOption.value ? 'font-medium text-ink' : 'text-body'}`}>
            {selectedOption && selectedOption.value ? selectedOption.label : placeholder}
          </span>
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-muted transition-transform duration-150 ${
            open ? 'rotate-180 text-brand' : ''
          }`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="listbox"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.97 }}
            animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 480, damping: 30 }}
            className={`glass-overlay absolute left-0 top-full mt-2 w-60 rounded-panel p-1.5 z-50 ${menuClassName}`}
          >
            {searchable && (
              <div className="mb-1.5 px-1 pt-0.5">
                <input
                  type="text"
                  value={filterText}
                  onChange={(e) => setFilterText(e.target.value)}
                  placeholder="Filter cities..."
                  className="w-full rounded-control border border-white/80 bg-white/70 px-2.5 py-1.5 text-xs text-ink placeholder:text-muted focus:outline-none focus:border-brand"
                />
              </div>
            )}
            <div className="max-h-56 overflow-y-auto space-y-0.5 pr-0.5" data-lenis-prevent>
              {visibleOptions.length === 0 ? (
                <p className="px-3 py-2 text-xs text-muted">No matching locations</p>
              ) : (
                visibleOptions.map((opt) => {
                  const selected = opt.value === value;
                  return (
                    <button
                      key={opt.value || '__all__'}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onClick={() => {
                        onChange(opt.value);
                        setOpen(false);
                      }}
                      className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors cursor-pointer ${
                        selected
                          ? 'bg-white/85 font-semibold text-brand-deep border border-white shadow-xs'
                          : 'text-body hover:bg-white/60 hover:text-ink border border-transparent'
                      }`}
                    >
                      <span className="truncate">
                        {opt.label}
                        {opt.meta && (
                          <span className="ml-1.5 text-[11px] font-normal text-muted">
                            {opt.meta}
                          </span>
                        )}
                      </span>
                      {selected && <Check className="h-3.5 w-3.5 shrink-0 text-brand" />}
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default GlassSelect;
