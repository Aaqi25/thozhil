import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';

export const VltButton = ({
  children,
  to,
  href,
  onClick,
  variant = 'solid',
  size = 'md',
  icon = null,
  showArrow = false,
  className = '',
  disabled = false,
  type = 'button',
  target,
  rel,
  ...props
}) => {
  const reducedMotion = useReducedMotion();

  const variantClass = variant === 'solid'
    ? 'vlt-btn--solid'
    : variant === 'text'
    ? 'vlt-btn--text'
    : '';

  const sizeClass = size === 'sm'
    ? 'vlt-btn--sm'
    : size === 'lg'
    ? 'vlt-btn--lg'
    : '';

  const baseClasses = `group vlt-btn ${variantClass} ${sizeClass} ${className}`;

  const content = (
    <>
      <span className="vlt-btn__label inline-flex items-center gap-2">
        {children}
        {showArrow && (
          <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        )}
      </span>
      {icon && (
        <span className="vlt-btn__icon ml-1.5 inline-flex transition-transform duration-200 group-hover:scale-110">
          {icon}
        </span>
      )}
    </>
  );

  const motionProps = reducedMotion || disabled
    ? {}
    : {
        whileHover: { y: -1.5, scale: 1.01 },
        whileTap: { y: 0.5, scale: 0.975 },
        transition: { type: 'spring', stiffness: 420, damping: 26 },
      };

  if (to) {
    return (
      <motion.div {...motionProps} className="inline-flex">
        <Link to={to} className={baseClasses} {...props}>
          {content}
        </Link>
      </motion.div>
    );
  }

  if (href) {
    return (
      <motion.div {...motionProps} className="inline-flex">
        <a href={href} target={target} rel={rel} className={baseClasses} {...props}>
          {content}
        </a>
      </motion.div>
    );
  }

  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={baseClasses}
      {...motionProps}
      {...props}
    >
      {content}
    </motion.button>
  );
};

export default VltButton;
