import React from 'react';

export const Spinner = ({ size = 'md', color = 'primary', className = '' }) => {
  const sizes = {
    xs: 'h-3.5 w-3.5 border',
    sm: 'h-4 w-4 border-2',
    md: 'h-8 w-8 border-2',
    lg: 'h-12 w-12 border-[3px]',
  };

  const colors = {
    primary: 'border-brand/25 border-t-brand',
    white: 'border-white/25 border-t-white',
    gray: 'border-line border-t-muted',
  };

  return (
    <div
      className={`animate-spin rounded-full ${sizes[size] || sizes.md} ${colors[color] || colors.primary} ${className}`}
      style={{ borderStyle: 'solid' }}
      role="status"
      aria-label="Loading"
    />
  );
};

export default Spinner;
