import React from 'react';

const VARIANTS = {
  primary: 'bg-tint-strong text-brand-deep border-brand/20',
  secondary: 'bg-tint text-body border-line',
  success: 'bg-success/10 text-success border-success/25',
  warning: 'bg-warning/10 text-warning border-warning/25',
  danger: 'bg-danger/10 text-danger border-danger/25',
  info: 'bg-tint text-brand-deep border-brand/20',
  live: 'bg-tint-strong text-brand-deep border-brand/20',
  neutral: 'bg-white/75 text-muted border-line',
};

const DOTS = {
  primary: 'bg-brand',
  secondary: 'bg-muted',
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
  info: 'bg-brand',
  live: 'bg-brand',
  neutral: 'bg-muted',
};

const SIZES = {
  xs: 'gap-1 px-2 py-0.5 text-[10px]',
  sm: 'gap-1.5 px-2.5 py-0.5 text-xs',
  md: 'gap-1.5 px-3 py-1 text-xs font-medium',
};

export const Badge = ({
  children,
  variant = 'primary',
  size = 'sm',
  dot = false,
  icon: Icon = null,
  className = '',
}) => {
  return (
    <span
      className={`inline-flex select-none items-center rounded-md border font-medium ${
        VARIANTS[variant] || VARIANTS.primary
      } ${SIZES[size] || SIZES.sm} ${className}`}
    >
      {dot && <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${DOTS[variant] || DOTS.primary}`} />}
      {Icon && <Icon className="h-3 w-3 shrink-0" />}
      <span>{children}</span>
    </span>
  );
};

export default Badge;
