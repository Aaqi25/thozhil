import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

const BASE =
  'group inline-flex select-none items-center justify-center rounded-control font-medium transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-canvas disabled:cursor-not-allowed disabled:opacity-50';

const VARIANTS = {
  primary: 'border border-brand bg-brand text-white shadow-sm hover:border-brand-deep hover:bg-brand-deep',
  secondary:
    'border border-line bg-white/75 text-ink shadow-xs hover:border-brand/30 hover:bg-tint',
  outline:
    'border border-line bg-transparent text-body hover:border-brand/30 hover:bg-tint hover:text-ink',
  accent: 'border border-ink bg-ink text-white hover:bg-[#1c2b45]',
  success: 'border border-success bg-success text-white hover:brightness-95',
  danger: 'border border-danger bg-danger text-white hover:brightness-95',
  ghost: 'bg-transparent text-body hover:bg-tint hover:text-ink',
  link: 'h-auto bg-transparent p-0 font-medium text-brand-link hover:text-brand-deep hover:underline focus-visible:ring-0',
};

const SIZES = {
  xs: 'h-7 gap-1.5 px-2.5 text-xs',
  sm: 'h-8 gap-1.5 px-3 text-xs',
  md: 'h-9 gap-2 px-3.5 text-xs md:text-sm',
  lg: 'h-10 gap-2.5 px-4 text-sm',
  xl: 'h-11 gap-3 px-5 text-base',
};

export const Button = ({
  children,
  onClick,
  type = 'button',
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  icon: Icon = null,
  iconPosition = 'left',
  className = '',
  ...props
}) => {
  const reducedMotion = useReducedMotion();
  const isDisabled = disabled || loading;

  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={isDisabled}
      whileHover={reducedMotion || isDisabled ? undefined : { y: -1.5, rotateX: 4, scale: 1.01 }}
      whileTap={reducedMotion || isDisabled ? undefined : { y: 0.5, scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 420, damping: 26 }}
      style={{ transformPerspective: 700, transformStyle: 'preserve-3d' }}
      className={`${BASE} ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-current" />}

      {!loading && Icon && iconPosition === 'left' && (
        <Icon className="h-4 w-4 shrink-0 text-current transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-6" />
      )}

      <span>{children}</span>

      {!loading && Icon && iconPosition === 'right' && (
        <Icon className="h-4 w-4 shrink-0 text-current transition-transform duration-200 group-hover:translate-x-0.5 group-hover:scale-110" />
      )}
    </motion.button>
  );
};

export default Button;
