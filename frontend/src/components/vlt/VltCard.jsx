/**
 * VltCard — standard content card for public pages.
 */
import React from 'react';

export const VltCard = ({ children, dark = false, hover = false, className = '', as: Tag = 'div', ...props }) => {
  const base = [
    'relative p-6',
    dark ? 'rounded-card bg-ink text-white' : 'glass-card rounded-card text-ink',
    hover ? 'transition-colors duration-200 hover:border-brand/30' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Tag className={base} {...props}>
      {children}
    </Tag>
  );
};

export default VltCard;
