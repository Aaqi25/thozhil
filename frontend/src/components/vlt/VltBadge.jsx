/**
 * VltBadge — inline status or tag chip.
 */
import React from 'react';

const VARIANTS = {
  default: 'border-line bg-tint text-body',
  light: 'border-line bg-white/75 text-body',
  success: 'border-success/25 bg-success/10 text-success',
  warning: 'border-warning/25 bg-warning/10 text-warning',
  danger: 'border-danger/25 bg-danger/10 text-danger',
  outline: 'border-current bg-transparent text-current',
};

const DOTS = {
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
};

export const VltBadge = ({ children, variant = 'default', dot = false, className = '', ...props }) => (
  <span
    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-[10px] font-medium ${
      VARIANTS[variant] || VARIANTS.default
    } ${className}`}
    {...props}
  >
    {dot && <span className={`h-1.5 w-1.5 flex-shrink-0 rounded-full ${DOTS[variant] || 'bg-current'}`} />}
    {children}
  </span>
);

export default VltBadge;
